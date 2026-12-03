import { describe, expect, it } from 'vitest';
// @ts-expect-error -- js-yaml ist als transitive Dev-Abhängigkeit in node_modules vorhanden (ohne @types/js-yaml)
import yaml from 'js-yaml';
import referenceCases from '../model/yamlEmitterReferenceCases.json';
import { emitDashboardConfigYaml, emitYaml } from '../model/yamlEmitter';
import type { DashboardConfigV2 } from '../model/dashboardConfigV2';

describe('yamlEmitter (Auftrag 175)', () => {
  it('Rot-Nachweis T1: Sonderwort "no" wird im YAML-Output in Anführungszeichen gesetzt', () => {
    const out = emitYaml({ aktiv: 'no' });
    expect(out).toContain('aktiv: "no"');
    expect(yaml.load(out)).toEqual({ aktiv: 'no' });
  });

  it('quotet auch YAML-Zeitstempel mit kleinem t und einstellige Datumsformen', () => {
    const out = emitYaml({
      ts: '2001-12-14t21:59:43.10-05:00',
      kurz: '2001-1-1',
    });
    expect(out).toContain('ts: "2001-12-14t21:59:43.10-05:00"');
    expect(out).toContain('kurz: "2001-1-1"');
  });

  it('quotet auch vorzeichenbehaftete Basispräfix-Zahlenformen wie +0x10', () => {
    const out = emitYaml({ a: '+0x10', b: '-0x10', c: '+0o7', d: '+0b10' });
    expect(out).toContain('a: "+0x10"');
    expect(yaml.load(out)).toEqual({ a: '+0x10', b: '-0x10', c: '+0o7', d: '+0b10' });
  });

  it('escaped nicht druckbare Unicode-Zeichen wie U+0080 explizit als \\uXXXX', () => {
    const input = {
      title: 'Umsatz\u0080bericht',
      c1: '\u009f',
      del: '\u007f',
      sep: 'a\u2028b',
    };
    const out = emitYaml(input);
    expect(out).toContain('title: "Umsatz\\u0080bericht"');
    expect(yaml.load(out)).toEqual(input);
  });

  it('ist deterministisch: zweimaliger Aufruf liefert exakt identisches YAML', () => {
    const sample: DashboardConfigV2 = {
      version: 2,
      id: 'dash_1',
      title: 'Determinismus-Test',
      scope: 'personal',
      ownerUserId: 'usr_1',
      organizationId: 'org_1',
      globalTimeframe: 'letzte_30_tage',
      tiles: [
        {
          id: 't_1',
          catalogId: 'baseline.arr',
          title: 'ARR',
          presentation: 'zahl',
          layouts: { desktop: { x: 0, y: 0, w: 3, h: 3 } },
        },
      ],
    };

    const first = emitDashboardConfigYaml(sample);
    const second = emitDashboardConfigYaml(sample);
    expect(first).toBe(second);
    expect(first).not.toContain('usr_1');
    expect(first).not.toContain('org_1');
    expect(first).not.toContain('dash_1');
  });

  it('deckt mindestens 30 Referenzfälle ab und bleibt unter js-yaml strukturgleich', () => {
    expect(referenceCases.length).toBeGreaterThanOrEqual(30);
    for (const testCase of referenceCases) {
      const emitted = emitYaml(testCase.value);
      const reparsed = yaml.load(emitted);
      expect(reparsed, `Referenzfall "${testCase.name}" fehlgeschlagen`).toEqual(testCase.value);
    }
  });
});
