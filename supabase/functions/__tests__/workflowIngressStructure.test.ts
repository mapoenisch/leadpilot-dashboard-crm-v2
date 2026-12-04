// G46-Nacharbeit (Review) / Auftrag 153: Struktur-Gegenfälle für den n8n-Ingress.
// Beweist auf Workflow-Ebene: Original-Request-Bytes bleiben erhalten
// (Webhook Raw Body), der Pass-Through reserialisiert Strings nicht, die
// Verify-Logik akzeptiert Whitespace-/Key-Order-Varianten mit jeweils
// passender Signatur über sender.timestamp.nonce.rawBody, der Verify-Node
// prüft den X-LeadPilot-Sender Header und weist Body-Organisationsfelder ab,
// und die Guard-Kette zum DB-Node ist geschlossen.
// Lesen des Workflow-JSON braucht --allow-read.
import { assert, assertEquals } from '@std/assert';
import * as crypto from 'node:crypto';
import { hmacSha256Hex, verifySignedRequest } from '../_shared/verifyLeadPilotSignature.ts';

const WORKFLOW_URL = new URL('../../../tools/n8n/live-kpi-ingest.workflow.json', import.meta.url);

interface WorkflowNode {
  name?: string;
  type?: string;
  parameters?: Record<string, unknown>;
}

interface WorkflowGraph {
  nodes?: WorkflowNode[];
  connections?: Record<string, { main?: Array<Array<{ node?: string }>> }>;
}

async function readWorkflow(): Promise<WorkflowGraph> {
  const raw = await Deno.readTextFile(WORKFLOW_URL);
  return JSON.parse(raw) as WorkflowGraph;
}

Deno.test('Webhook erhält Original-Request-Bytes (Raw Body)', async () => {
  const workflow = await readWorkflow();
  const webhook = (workflow.nodes ?? []).find((node) => node.type === 'n8n-nodes-base.webhook');
  assert(webhook, 'Webhook-Node vorhanden');
  const options = (webhook?.parameters?.options ?? {}) as Record<string, unknown>;
  assertEquals(options['rawBody'], true);
});

Deno.test('Pass-Through misst Größe und reicht Base64 weiter (Harness, 3 Varianten)', async () => {
  const workflow = await readWorkflow();
  const pass = (workflow.nodes ?? []).find((node) => (node.name ?? '').includes('Pass-Through'));
  assert(pass, 'Pass-Through-Node vorhanden');
  const jsCode = String((pass?.parameters as Record<string, unknown>)?.['jsCode'] ?? '');
  const variants = [
    '{"kpiId":"arr","unit":"EUR","sourceSystem":"n8n-harness","value":411840}',
    '{ "kpiId" : "arr" , "unit" : "EUR" , "sourceSystem" : "n8n-harness" , "value" : 411840 }',
    '{"value":411840,"kpiId":"arr","unit":"EUR","sourceSystem":"n8n-harness"}',
  ];
  for (const original of variants) {
    const base64 = Buffer.from(original, 'utf-8').toString('base64');
    const $input = {
      first: () => ({ json: {}, binary: { data: { data: base64 } } }),
    };
    // Der Workflow-Code nutzt nur $input und Buffer (n8n stellt Buffer im
    // Code-Node bereit; hier läuft der identische Code gegen Deno-Buffer).
    const run = new Function('$input', 'Buffer', `${jsCode}\n`) as (
      $input: unknown,
      buffer: unknown,
    ) => Array<{ json: { rawBase64?: string; byteLength?: number } }>;
    const out = run($input, Buffer);
    assertEquals(out[0]?.json?.byteLength, new TextEncoder().encode(original).length);
    assertEquals(
      Buffer.from(out[0]?.json?.rawBase64 ?? '', 'base64').toString('utf-8'),
      original,
    );
  }
});

Deno.test('Pass-Through ohne Binary-Bytes bricht laut ab (kein Fallback)', async () => {
  const workflow = await readWorkflow();
  const pass = (workflow.nodes ?? []).find((node) => (node.name ?? '').includes('Pass-Through'));
  assert(pass, 'Pass-Through-Node vorhanden');
  const jsCode = String((pass?.parameters as Record<string, unknown>)?.['jsCode'] ?? '');
  assert(!jsCode.includes('first.json.body'), 'kein json.body-Fallback im Code');
  const $input = { first: () => ({ json: { body: '{"kpiId":"arr"}' } }) };
  const run = new Function('$input', 'Buffer', `${jsCode}\n`) as (
    $input: unknown,
    buffer: unknown,
  ) => Array<{ json: Record<string, unknown> }>;
  let thrown: string | null = null;
  try {
    run($input, Buffer);
  } catch (error) {
    thrown = error instanceof Error ? error.message : String(error);
  }
  assert(thrown?.includes('INGEST_NO_RAW_BODY') ?? false, 'Throw mit INGEST_NO_RAW_BODY');
});

Deno.test('Oversize stoppt vor Dekodierung mit 413-Code ohne DB-Pfad (Harness)', async () => {
  const workflow = await readWorkflow();
  const pass = (workflow.nodes ?? []).find((node) => (node.name ?? '').includes('Pass-Through'));
  const verify = (workflow.nodes ?? []).find((node) => node.name === 'Verify Ingress Signature');
  assert(pass && verify, 'Pass-Through- und Verify-Node vorhanden');
  const passCode = String((pass?.parameters as Record<string, unknown>)?.['jsCode'] ?? '');
  const verifyCode = String((verify?.parameters as Record<string, unknown>)?.['jsCode'] ?? '');
  const bigBody = `{"kpiId":"arr","unit":"EUR","sourceSystem":"n8n-harness","value":1,"pad":"${
    'x'.repeat(300 * 1024)
  }"}`;
  const bigBase64 = Buffer.from(bigBody, 'utf-8').toString('base64');
  const runPass = new Function('$input', 'Buffer', `${passCode}\n`) as (
    $input: unknown,
    buffer: unknown,
  ) => Array<{ json: Record<string, unknown> }>;
  const passOut = runPass(
    { first: () => ({ json: {}, binary: { data: { data: bigBase64 } } }) },
    Buffer,
  )[0]?.json;
  assertEquals(passOut?.['valid'], false);
  assertEquals(passOut?.['code'], 'INGEST_BODY_TOO_LARGE');
  // Verify reicht den Oversize-Befund ohne Dekodierung/Prüfung weiter.
  const runVerify = new Function('$', '$input', `${verifyCode}\n`) as (
    $: unknown,
    $input: unknown,
  ) => Array<{ json: Record<string, unknown> }>;
  const verifyOut = runVerify(
    // eslint-disable-next-line @typescript-eslint/no-unused-vars -- Harness spiegelt n8n-$-Signatur; der Name ist Doku.
    (_name: string) => ({ first: () => ({ json: { headers: {} } }) }),
    { first: () => ({ json: passOut }) },
  )[0]?.json;
  assertEquals(verifyOut?.['valid'], false);
  assertEquals(verifyOut?.['code'], 'INGEST_BODY_TOO_LARGE');
});

Deno.test('Verify-Node weist fachlich ungültige Payloads vor DB-Zugriff ab (Harness)', async () => {
  const workflow = await readWorkflow();
  const verify = (workflow.nodes ?? []).find((node) => node.name === 'Verify Ingress Signature');
  assert(verify, 'Verify-Node vorhanden');
  const jsCode = String((verify?.parameters as Record<string, unknown>)?.['jsCode'] ?? '');
  const now = Date.now();
  const timestamp = new Date(now).toISOString();
  const registeredSender = 'n8n-sender';
  const secret = crypto.randomBytes(32).toString('hex');
  const $env = { LEADPILOT_INGEST_SENDERS: JSON.stringify({ [registeredSender]: secret }) };
  const loadModule = (name: string) => {
    assertEquals(name, 'crypto');
    return crypto;
  };
  const run = new Function('$', '$input', '$env', 'Buffer', 'require', `${jsCode}\n`) as (
    $: unknown,
    $input: unknown,
    $env: unknown,
    buffer: typeof Buffer,
    require: typeof loadModule,
  ) => Array<{ json: Record<string, unknown> }>;

  async function runVerify(
    rawBody: string,
    nonce: string,
    sender: string | null = registeredSender,
  ): Promise<Record<string, unknown>> {
    const signature = await hmacSha256Hex(
      secret,
      `${sender ?? ''}.${timestamp}.${nonce}.${rawBody}`,
    );
    // eslint-disable-next-line @typescript-eslint/no-unused-vars -- Harness-Signatur spiegelt n8n-Globale ($-Funktion mit Node-Namen); der Name ist Doku.
    const $ = (_name: string) => ({
      first: () => ({
        json: {
          headers: {
            ...(sender !== null ? { 'x-leadpilot-sender': sender } : {}),
            'x-leadpilot-timestamp': timestamp,
            'x-leadpilot-nonce': nonce,
            'x-leadpilot-signature': signature,
          },
          body: rawBody,
        },
      }),
    });
    const $input = {
      first: () => ({ json: { rawBase64: Buffer.from(rawBody, 'utf-8').toString('base64') } }),
    };
    return run($, $input, $env, Buffer, loadModule)[0]?.json ?? {};
  }

  const goodBody = '{ "value":10, "kpiId":"arr", "unit":"EUR", "sourceSystem":"n8n-harness" }\n';
  const good = await runVerify(goodBody, 'vh-1');
  assertEquals(good, {
    valid: true,
    sender: registeredSender,
    nonce: 'vh-1',
    rawPayload: goodBody,
  });

  const missingSender = await runVerify(
    JSON.stringify({ kpiId: 'arr', unit: 'EUR', sourceSystem: 'n8n-harness', value: 10 }),
    'vh-1b',
    null,
  );
  assertEquals(missingSender['valid'], false);
  assertEquals(missingSender['code'], 'INGEST_SENDER_MISSING');

  const orgInBody = await runVerify(
    JSON.stringify({
      kpiId: 'arr',
      unit: 'EUR',
      sourceSystem: 'n8n-harness',
      value: 10,
      organizationId: 'org-1',
    }),
    'vh-1c',
  );
  assertEquals(orgInBody['valid'], false);
  assertEquals(orgInBody['code'], 'INGEST_ORGANIZATION_IN_BODY');

  const badUnit = await runVerify(
    JSON.stringify({ kpiId: 'arr', unit: 'count', sourceSystem: 'n8n-harness', value: 10 }),
    'vh-2',
  );
  assertEquals(badUnit['valid'], false);
  assertEquals(badUnit['code'], 'INGEST_KPI_UNIT_MISMATCH');

  const badValue = await runVerify(
    JSON.stringify({ kpiId: 'mrr', unit: 'EUR', sourceSystem: 'n8n-harness', value: -5 }),
    'vh-3',
  );
  assertEquals(badValue['valid'], false);
  assertEquals(badValue['code'], 'INGEST_KPI_VALUE_INVALID');

  const unknown = await runVerify(
    JSON.stringify({ kpiId: 'nix', unit: 'EUR', sourceSystem: 'n8n-harness', value: 1 }),
    'vh-4',
  );
  assertEquals(unknown['valid'], false);
  assertEquals(unknown['code'], 'INGEST_KPI_UNKNOWN');
});

Deno.test('Whitespace-/Key-Order-Varianten verifizieren je mit eigener Signatur', async () => {
  const secret = 'struktur-test-secret';
  const now = Date.parse('2026-09-17T12:00:00.000Z');
  const timestamp = new Date(now).toISOString();
  const sender = 'n8n-sender';
  const variants = [
    '{"kpiId":"arr","unit":"EUR","sourceSystem":"n8n-harness","value":411840}',
    '{ "kpiId" : "arr" , "unit" : "EUR" , "sourceSystem" : "n8n-harness" , "value" : 411840 }',
    '{"value":411840,"kpiId":"arr","unit":"EUR","sourceSystem":"n8n-harness"}',
  ];
  let n = 0;
  for (const rawBody of variants) {
    const nonce = `struktur-${n++}`;
    const signature = await hmacSha256Hex(secret, `${sender}.${timestamp}.${nonce}.${rawBody}`);
    const result = await verifySignedRequest(
      rawBody,
      { sender, timestamp, nonce, signature },
      secret,
      now,
    );
    assertEquals(result.ok, true, `Variante akzeptiert: ${rawBody}`);
  }
});

Deno.test('Oversize folgt ausschließlich der Abweisungsroute', async () => {
  const workflow = await readWorkflow();
  const branchTargets = (from: string, branch: number): string[] => {
    const groups = workflow.connections?.[from]?.main ?? [];
    return (groups[branch] ?? []).map((edge) => edge?.node ?? '').filter((name) => name.length > 0);
  };
  const reachableFrom = (starts: string[]): Set<string> => {
    const successors = (from: string): string[] => {
      const outputs = workflow.connections?.[from]?.main ?? [];
      return outputs.flat().map((edge) => edge?.node ?? '').filter((name) => name.length > 0);
    };
    const visited = new Set<string>();
    const queue = [...starts];
    while (queue.length > 0) {
      const current = queue.shift();
      if (!current || visited.has(current)) {
        continue;
      }
      visited.add(current);
      queue.push(...successors(current));
    }
    return visited;
  };
  // Der Verify-Node reicht den Größenfehler vor der eigentlichen HMAC-Prüfung an die Weiche.
  assertEquals(branchTargets('Verify Ingress Signature', 0), ['Ingress Valid?']);
  // Der False-Ast erreicht weder die Nonce- noch die Ingest-Operation.
  const fromFalse = reachableFrom(branchTargets('Ingress Valid?', 1));
  for (
    const forbidden of [
      'Claim Nonce (Postgres)',
      'Slot Status',
      'Execute Ingest RPC (Postgres)',
    ]
  ) {
    assert(!fromFalse.has(forbidden), `Valid-False erreicht nicht: ${forbidden}`);
  }
  assert(fromFalse.has('Respond Payload Too Large'), '413-Zweig erreichbar');
});

Deno.test('keine verwaisten Connections im Workflow', async () => {
  const workflow = await readWorkflow();
  const names = new Set((workflow.nodes ?? []).map((node) => node.name ?? ''));
  for (const [source, outputs] of Object.entries(workflow.connections ?? {})) {
    assert(names.has(source), `Connection-Quelle existiert: ${source}`);
    for (const group of outputs.main ?? []) {
      for (const edge of group) {
        assert(names.has(edge?.node ?? ''), `${source} zeigt auf existierenden Node`);
      }
    }
  }
});

Deno.test('Guard-Kette Webhook bis DB-Node ist geschlossen und übergibt sender', async () => {
  const workflow = await readWorkflow();
  const names = new Set((workflow.nodes ?? []).map((node) => node.name ?? ''));
  for (
    const required of [
      'Webhook Ingest Trigger',
      'Verify Ingress Signature',
      'Ingress Valid?',
      'KPI Reject?',
      'Respond Invalid Payload',
      'Respond Invalid Signature',
      'Claim Nonce (Postgres)',
      'Slot Status',
      'Respond Rate Limited',
      'Execute Ingest RPC (Postgres)',
    ]
  ) {
    assert(names.has(required), `Node vorhanden: ${required}`);
  }
  const claim = (workflow.nodes ?? []).find((node) => node.name === 'Claim Nonce (Postgres)');
  const claimQuery = String(
    ((claim?.parameters ?? {}) as Record<string, unknown>)['query'] ?? '',
  );
  assert(
    claimQuery.includes('claim_ingress_slot'),
    'Claim-Node nutzt atomaren Slot-RPC (Rate-Limit im n8n-Pfad)',
  );
  const claimOptions = claim?.parameters?.options as Record<string, unknown> | undefined;
  assertEquals(
    claimOptions?.['queryReplacement'],
    '={{ [ $json.nonce, $json.sender ] }}',
    'Claim-Node bindet zuerst Nonce, dann Absender',
  );

  const rpc = (workflow.nodes ?? []).find((node) => node.name === 'Execute Ingest RPC (Postgres)');
  const rpcQuery = String(((rpc?.parameters ?? {}) as Record<string, unknown>)['query'] ?? '');
  assert(
    rpcQuery.includes('ingest_live_kpi_event($1::text, $2::jsonb)'),
    'Execute Ingest RPC nutzt Signatur (text, jsonb) mit Absender',
  );
  const rpcOptions = rpc?.parameters?.options as Record<string, unknown> | undefined;
  assertEquals(
    rpcOptions?.['queryReplacement'],
    "={{ [ $('Verify Ingress Signature').first().json.sender, $('Verify Ingress Signature').first().json.rawPayload ] }}",
    'Ingest-Node bindet den geprüften Absender und Rohbody',
  );

  const slotSwitch = (workflow.nodes ?? []).find((node) => node.name === 'Slot Status');
  const switchText = JSON.stringify(slotSwitch?.parameters ?? {});
  for (const branch of ['ok', 'replay', 'rate_limited']) {
    assert(switchText.includes(`"${branch}"`), `Slot-Switch behandelt ${branch}`);
  }
  const guardPath: [string, number, string][] = [
    ['Webhook Ingest Trigger', 0, 'Pass-Through Raw Contract Payload'],
    ['Pass-Through Raw Contract Payload', 0, 'Verify Ingress Signature'],
    ['Verify Ingress Signature', 0, 'Ingress Valid?'],
    ['Ingress Valid?', 0, 'Claim Nonce (Postgres)'],
    ['Claim Nonce (Postgres)', 0, 'Slot Status'],
    ['Slot Status', 0, 'Execute Ingest RPC (Postgres)'],
  ];
  const connections = workflow.connections ?? {};
  for (const [source, branch, target] of guardPath) {
    const incoming = Object.entries(connections).flatMap(([node, { main }]) =>
      (main ?? []).flatMap((edges, output) =>
        edges.filter((edge) => edge.node === target).map(() => [node, output])
      )
    );
    assertEquals(incoming, [[source, branch]], `${target} hat genau den vorgesehenen Eingang`);
  }
});
