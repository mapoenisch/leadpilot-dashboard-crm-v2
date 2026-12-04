#!/usr/bin/env node
/**
 * Demo-Video: Live-Events für den Splitscreen-Dreh (n8n links, Dashboard rechts)
 *
 * Schickt eine feste Folge von live-kpi-event/v1-Events im Takt an den
 * n8n-Webhook "live-kpi-ingest". Jede Anfrage ist wie im Workflow verlangt
 * signiert: HMAC-SHA-256 über  sender.timestamp.nonce.rawBody  (Hex).
 *
 * Kein Secret im Code oder Repo: Webhook-URL, Absender und Secret kommen
 * ausschließlich aus Umgebungsvariablen der aktuellen Shell.
 *
 *   LP_DEMO_WEBHOOK_URL  z. B. http://localhost:5678/webhook/live-kpi-ingest
 *   LP_DEMO_SENDER       Absenderkennung aus dem Keyring LEADPILOT_INGEST_SENDERS
 *   LP_DEMO_SECRET       zugehöriges HMAC-Secret (nur per `read -s` setzen)
 *
 * Aufruf:
 *   node scripts/demoVideoLiveEvents.mjs --dry-run           Nur anzeigen, nichts senden
 *   node scripts/demoVideoLiveEvents.mjs --scene baseline    Ausgangswerte setzen (vor jedem Take)
 *   node scripts/demoVideoLiveEvents.mjs                     Splitscreen-Szene, startet nach Enter
 *
 * Optionen:
 *   --scene <name>     splitscreen (Standard) | baseline | alarm
 *   --interval <sek>   Abstand zwischen Events (Standard 2.5)
 *   --no-wait          Sofort starten statt auf Enter zu warten
 *   --countdown <sek>  Countdown nach Enter (Standard 3, 0 = aus)
 *   --dry-run          Nichts senden, nur Events und Header zeigen
 */
import { createHmac, randomBytes } from 'node:crypto';
import { createInterface } from 'node:readline/promises';
import { pathToFileURL } from 'node:url';

// ---------------------------------------------------------------------------
// Szenen – Werte aus dem LeadPilot-Faktenblatt v1.2 (ARR 411.840 €, 66 Kunden,
// MRR 34.320 €, Funnel 1.776 / 516 / 192 / 108 / 47, Neukunden-ACV 4.300 €).
// ---------------------------------------------------------------------------
const BASELINE_ARR = 411840;
const BASELINE_MRR = 34320;
const NEW_CUSTOMER_ACV = 4300;
const formatEuro = new Intl.NumberFormat('de-DE', { maximumFractionDigits: 2 });
const toCents = (amount) => Math.round(amount * 100) / 100;

function revenueSteps(dealsWon) {
  const arrIncrease = dealsWon * NEW_CUSTOMER_ACV;
  const mrr = toCents(BASELINE_MRR + arrIncrease / 12);
  const previousMrr = toCents(BASELINE_MRR + ((dealsWon - 1) * NEW_CUSTOMER_ACV) / 12);
  return [
    { kpiId: 'arr', value: BASELINE_ARR + arrIncrease, label: `ARR steigt (+${formatEuro.format(NEW_CUSTOMER_ACV)} €)` },
    { kpiId: 'mrr', value: mrr, label: `MRR steigt (+${formatEuro.format(mrr - previousMrr)} €)` },
  ];
}

const SCENES = {
  // Vor jedem Take: Dashboard auf den Ausgangsstand bringen.
  baseline: [
    { kpiId: 'pipeline_sql', value: 192, label: 'SQL – Ausgangsstand' },
    { kpiId: 'pipeline_won', value: 47, label: 'Neukunden – Ausgangsstand' },
    { kpiId: 'mrr', value: BASELINE_MRR, label: 'MRR – Ausgangsstand' },
    { kpiId: 'pipeline_coverage', value: 2.4, label: 'Pipeline-Deckung – Ausgangsstand' },
    { kpiId: 'arr', value: BASELINE_ARR, label: 'ARR – Ausgangsstand' },
  ],
  // Hauptszene: Lead wird SQL → Deal gewonnen → ARR/MRR steigen. Serie statt Einzelereignis.
  splitscreen: [
    { kpiId: 'pipeline_sql', value: 193, label: 'Neuer SQL aus Inbound-Lead' },
    { kpiId: 'pipeline_won', value: 48, label: 'Deal gewonnen' },
    ...revenueSteps(1),
    { kpiId: 'pipeline_won', value: 49, label: 'Zweiter Deal gewonnen' },
    ...revenueSteps(2),
  ],
  // Optionaler Anschluss: Pipeline-Deckung fällt unter den Schwellenwert → Alarm.
  // Schwelle in der App vorher auf z. B. 2,0x setzen.
  alarm: [
    { kpiId: 'pipeline_coverage', value: 2.1, label: 'Pipeline-Deckung sinkt' },
    { kpiId: 'pipeline_coverage', value: 1.7, label: 'Pipeline-Deckung unter Schwelle → Alarm' },
  ],
};

const UNITS = {
  arr: 'EUR', mrr: 'EUR', pipeline_coverage: 'x',
  arr_direct: 'EUR', arr_partner: 'EUR', arr_outbound: 'EUR', arr_other: 'EUR',
  pipeline_leads: 'count', pipeline_mql: 'count', pipeline_sql: 'count',
  pipeline_offers: 'count', pipeline_won: 'count',
};
const ID_PATTERN = /^[a-zA-Z0-9._-]{1,128}$/;

// ---------------------------------------------------------------------------
function parseArgs(argv) {
  const opts = { scene: 'splitscreen', interval: 2.5, wait: true, countdown: 3, dryRun: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--scene') opts.scene = argv[++i];
    else if (a === '--interval') opts.interval = Number(argv[++i]);
    else if (a === '--countdown') opts.countdown = Number(argv[++i]);
    else if (a === '--no-wait') opts.wait = false;
    else if (a === '--dry-run') opts.dryRun = true;
    else if (a === '--help' || a === '-h') opts.help = true;
    else throw new Error(`Unbekannte Option: ${a}`);
  }
  if (!SCENES[opts.scene]) throw new Error(`Unbekannte Szene "${opts.scene}". Möglich: ${Object.keys(SCENES).join(', ')}`);
  if (!Number.isFinite(opts.interval) || opts.interval < 0.5) throw new Error('--interval muss mindestens 0.5 sein');
  if (!Number.isFinite(opts.countdown) || opts.countdown < 0) throw new Error('--countdown muss 0 oder größer sein');
  return opts;
}

function buildEvent(step, runId, index) {
  const unit = UNITS[step.kpiId];
  if (!unit) throw new Error(`KPI "${step.kpiId}" ist im Ingest-Workflow nicht erlaubt`);
  const seq = String(index + 1).padStart(2, '0');
  return {
    contractVersion: '1.0',
    eventId: `demo-${runId}-${seq}`,
    kpiId: step.kpiId,
    value: step.value,
    unit,
    occurredAt: new Date().toISOString(),
    sourceSystem: 'leadpilot-demo',
    sourceReference: `demo-video-${seq}`,
    qualityStatus: 'valid',
    correlationId: `demo-${runId}`,
    context: { demoVideo: true, step: step.label },
    provenance: 'live',
  };
}

export function signRequest({ sender, secret, rawBody, timestamp = new Date().toISOString(), nonce = randomBytes(16).toString('hex') }) {
  const signature = createHmac('sha256', secret)
    .update(`${sender}.${timestamp}.${nonce}.${rawBody}`)
    .digest('hex');
  return {
    'Content-Type': 'application/json',
    'X-LeadPilot-Sender': sender,
    'X-LeadPilot-Timestamp': timestamp,
    'X-LeadPilot-Nonce': nonce,
    'X-LeadPilot-Signature': signature,
  };
}

const STATUS_TEXT = {
  201: 'angenommen', 200: 'Duplikat (schon da)', 401: 'Signatur/Replay abgelehnt',
  413: 'zu groß', 422: 'Payload abgelehnt', 429: 'Rate-Limit',
};

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const fmt = (v, unit) => unit === 'EUR'
  ? `${v.toLocaleString('de-DE')} €`
  : unit === 'x' ? `${v.toLocaleString('de-DE')}x` : v.toLocaleString('de-DE');

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.help) {
    console.log(`Szenen: ${Object.keys(SCENES).join(', ')}\nSiehe Kopfkommentar in scripts/demoVideoLiveEvents.mjs`);
    return;
  }

  const url = process.env.LP_DEMO_WEBHOOK_URL;
  const sender = process.env.LP_DEMO_SENDER || (opts.dryRun ? 'demo-sender' : '');
  const secret = process.env.LP_DEMO_SECRET || (opts.dryRun ? 'nur-fuer-dry-run' : '');

  if (!opts.dryRun) {
    const missing = ['LP_DEMO_WEBHOOK_URL', 'LP_DEMO_SENDER', 'LP_DEMO_SECRET'].filter((k) => !process.env[k]);
    if (missing.length) {
      console.error(`Fehlt: ${missing.join(', ')}\nTipp: erst mit --dry-run testen.`);
      process.exit(2);
    }
    if (!ID_PATTERN.test(sender)) {
      console.error('LP_DEMO_SENDER hat ein ungültiges Format (erlaubt: a-z A-Z 0-9 . _ -)');
      process.exit(2);
    }
  }

  const steps = SCENES[opts.scene];
  const runId = new Date().toISOString().replace(/[-:T.Z]/g, '').slice(0, 14);

  console.log(`\nSzene: ${opts.scene} · ${steps.length} Events · alle ${opts.interval} s${opts.dryRun ? ' · DRY-RUN (es wird nichts gesendet)' : ''}`);
  if (!opts.dryRun) console.log(`Ziel: ${url}`);

  if (opts.wait && process.stdin.isTTY) {
    const rl = createInterface({ input: process.stdin, output: process.stdout });
    await rl.question('\nAufnahme starten, dann Enter drücken … ');
    rl.close();
  }
  for (let s = opts.countdown; s > 0; s--) {
    process.stdout.write(`${s} … `);
    await sleep(1000);
  }
  if (opts.countdown > 0) console.log('los\n');

  let failures = 0;
  for (let i = 0; i < steps.length; i++) {
    const event = buildEvent(steps[i], runId, i);
    const rawBody = JSON.stringify(event);
    const headers = signRequest({ sender, secret, rawBody });
    const head = `[${i + 1}/${steps.length}] ${steps[i].label.padEnd(42)} ${event.kpiId} = ${fmt(event.value, event.unit)}`;

    if (opts.dryRun) {
      console.log(`${head}\n      Signatur ${headers['X-LeadPilot-Signature'].slice(0, 16)}… · Body ${Buffer.byteLength(rawBody)} Bytes`);
    } else {
      try {
        const res = await fetch(url, { method: 'POST', headers, body: rawBody });
        const ok = res.status === 201 || res.status === 200;
        if (!ok) failures++;
        console.log(`${head}  → ${res.status} ${STATUS_TEXT[res.status] ?? ''}`);
        if (!ok) console.log(`      Antwort: ${(await res.text()).slice(0, 300)}`);
      } catch (err) {
        failures++;
        console.log(`${head}  → nicht erreichbar (${err.cause?.code ?? err.message})`);
      }
    }
    if (i < steps.length - 1) await sleep(opts.interval * 1000);
  }

  console.log(failures ? `\nFertig mit ${failures} Fehler(n).` : '\nFertig.');
  process.exit(failures ? 1 : 0);
}

const isDirectRun = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isDirectRun) {
  main().catch((err) => {
    console.error(err.message);
    process.exit(2);
  });
}
