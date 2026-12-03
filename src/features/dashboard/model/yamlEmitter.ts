// Executive Dashboard V2 (Auftrag 175 / P17a):
// Deterministischer, abhängigkeitsfreier YAML-Ausgeber für die Versionsvergleichs-Ansicht.
// Kein YAML-Parser, kein YAML-Import: JSON bleibt das einzige gespeicherte Format.

import { type DashboardConfigV2, validateDashboardConfigV2 } from './dashboardConfigV2';

// prettier-ignore
const YAML_KEYWORDS = new Set(['y', 'n', 'yes', 'no', 'on', 'off', 'true', 'false', 'null', '~', '.inf', '+.inf', '-.inf', '.nan']);

const NUMBER_OR_DATE_RE =
  /^(?:[+-]?[0-9][0-9_]*(?:\.[0-9_]*)?(?:[eE][+-]?[0-9_]+)?|[+-]?\.[0-9_]+(?:[eE][+-]?[0-9_]+)?|[+-]?0[xXoObB][0-9a-fA-F_]+|\d{4}-\d{1,2}-\d{1,2}(?:[Tt ]\d{1,2}:\d{2}.*)?)$/;

const SAFE_KEY_RE = /^[A-Za-z_][A-Za-z0-9_-]*$/;

// prettier-ignore
const TOP_LEVEL_KEY_ORDER = ['version', 'title', 'globalTimeframe', 'globalPipeline', 'tiles', 'sections', 'variables'] as const;

function isNonPrintableYamlCode(code: number): boolean {
  return (
    code < 32 ||
    code === 127 ||
    (code >= 0x80 && code <= 0x9f) ||
    code === 0x2028 ||
    code === 0x2029 ||
    code === 0xfffe ||
    code === 0xffff
  );
}

function hasControlChar(str: string, allowNewline: boolean): boolean {
  for (let i = 0; i < str.length; i++) {
    const code = str.charCodeAt(i);
    if (allowNewline && code === 10) continue;
    if (isNonPrintableYamlCode(code)) return true;
  }
  return false;
}

function formatQuotedString(str: string): string {
  const json = JSON.stringify(str);
  let out = '';
  for (let i = 0; i < json.length; i++) {
    const code = json.charCodeAt(i);
    if (code >= 0x7f && isNonPrintableYamlCode(code)) {
      out += `\\u${code.toString(16).padStart(4, '0')}`;
    } else {
      out += json[i] ?? '';
    }
  }
  return out;
}

function needsQuotes(str: string): boolean {
  if (str.length === 0) return true;
  if (/^\s|\s$/.test(str)) return true;
  if (YAML_KEYWORDS.has(str.toLowerCase())) return true;
  if (NUMBER_OR_DATE_RE.test(str)) return true;
  if (/^[-?:,[\]{}#&*!|>'"%@`.]/.test(str)) return true;
  if (str.includes(': ') || str.endsWith(':') || str.includes(' #')) return true;
  if (hasControlChar(str, false)) return true;
  return false;
}

function formatKey(key: string): string {
  if (SAFE_KEY_RE.test(key) && !YAML_KEYWORDS.has(key.toLowerCase())) {
    return key;
  }
  return formatQuotedString(key);
}

function formatScalar(value: unknown): string {
  if (value === null || value === undefined) return 'null';
  if (typeof value === 'boolean') return value ? 'true' : 'false';
  if (typeof value === 'number') {
    if (!Number.isFinite(value)) return 'null';
    return Object.is(value, -0) ? '0' : String(value);
  }
  if (typeof value === 'string') {
    return needsQuotes(value) ? formatQuotedString(value) : value;
  }
  return JSON.stringify(value);
}

function canUseBlockScalar(str: string): boolean {
  if (!str.includes('\n')) return false;
  if (str.startsWith(' ') || str.startsWith('\n')) return false;
  if (str.endsWith('\n\n')) return false;
  if (hasControlChar(str, true)) return false;
  return true;
}

function sortedEntries(obj: Record<string, unknown>): Array<[string, unknown]> {
  return Object.keys(obj)
    .filter((k) => obj[k] !== undefined)
    .sort((a, b) => (a < b ? -1 : a > b ? 1 : 0))
    .map((k) => [k, obj[k]]);
}

function isSimpleScalar(value: unknown): boolean {
  return (
    value === null ||
    value === undefined ||
    typeof value === 'boolean' ||
    typeof value === 'number' ||
    (typeof value === 'string' && !canUseBlockScalar(value))
  );
}

function isEmptyCollection(value: unknown): boolean {
  if (Array.isArray(value)) return value.length === 0;
  if (value && typeof value === 'object') {
    return Object.values(value as Record<string, unknown>).every((v) => v === undefined);
  }
  return false;
}

function emitLines(value: unknown, indent: number, out: string[]): void {
  const pad = '  '.repeat(indent);

  if (Array.isArray(value)) {
    if (value.length === 0) {
      out.push(`${pad}[]`);
      return;
    }
    for (const item of value) {
      if (isSimpleScalar(item)) {
        out.push(`${pad}- ${formatScalar(item)}`);
      } else if (isEmptyCollection(item)) {
        out.push(`${pad}- ${Array.isArray(item) ? '[]' : '{}'}`);
      } else if (typeof item === 'string' && canUseBlockScalar(item)) {
        emitBlockString(`${pad}- `, item, indent + 1, out);
      } else if (Array.isArray(item)) {
        out.push(`${pad}-`);
        emitLines(item, indent + 1, out);
      } else {
        const entries = sortedEntries(item as Record<string, unknown>);
        const firstEntry = entries[0];
        if (firstEntry) {
          emitKeyValue(`${pad}- `, firstEntry[0], firstEntry[1], indent + 1, out);
          for (let i = 1; i < entries.length; i++) {
            const entry = entries[i];
            if (entry) {
              emitKeyValue('  '.repeat(indent + 1), entry[0], entry[1], indent + 1, out);
            }
          }
        }
      }
    }
    return;
  }

  if (value && typeof value === 'object') {
    const entries = sortedEntries(value as Record<string, unknown>);
    if (entries.length === 0) {
      out.push(`${pad}{}`);
      return;
    }
    for (const [k, v] of entries) {
      emitKeyValue(pad, k, v, indent, out);
    }
    return;
  }

  out.push(`${pad}${formatScalar(value)}`);
}

function emitBlockString(prefix: string, str: string, contentIndent: number, out: string[]): void {
  const hasTrailingNewline = str.endsWith('\n');
  const trimmed = hasTrailingNewline ? str.slice(0, -1) : str;
  const header = hasTrailingNewline ? '|' : '|-';
  out.push(`${prefix}${header}`);
  const contentPad = '  '.repeat(contentIndent);
  for (const line of trimmed.split('\n')) {
    out.push(line.length === 0 ? '' : `${contentPad}${line}`);
  }
}

function emitKeyValue(
  linePrefix: string,
  key: string,
  value: unknown,
  indent: number,
  out: string[],
): void {
  const formattedKey = formatKey(key);
  if (isSimpleScalar(value)) {
    out.push(`${linePrefix}${formattedKey}: ${formatScalar(value)}`);
    return;
  }
  if (isEmptyCollection(value)) {
    out.push(`${linePrefix}${formattedKey}: ${Array.isArray(value) ? '[]' : '{}'}`);
    return;
  }
  if (typeof value === 'string' && canUseBlockScalar(value)) {
    emitBlockString(`${linePrefix}${formattedKey}: `, value, indent + 1, out);
    return;
  }
  out.push(`${linePrefix}${formattedKey}:`);
  emitLines(value, indent + 1, out);
}

/** Gibt einen beliebigen JSON-kompatiblen Wert deterministisch als YAML aus. */
export function emitYaml(value: unknown): string {
  const lines: string[] = [];
  emitLines(value, 0, lines);
  return `${lines.join('\n')}\n`;
}

/**
 * Erzeugt aus einer DashboardConfigV2 die deterministische Export-Projektion
 * (ohne flüchtige/mandantenspezifische Bezugsfelder, in fester Schlüsselreihenfolge).
 */
export function projectDashboardForDiff(config: DashboardConfigV2): Record<string, unknown> {
  const validation = validateDashboardConfigV2(config);
  const source = validation.ok ? validation.config : config;
  const projected: Record<string, unknown> = {
    version: source.version ?? 2,
    title: source.title,
    globalTimeframe: source.globalTimeframe,
    ...(source.globalPipeline !== undefined ? { globalPipeline: source.globalPipeline } : {}),
    tiles: JSON.parse(JSON.stringify(source.tiles ?? [])),
    ...(source.sections !== undefined
      ? { sections: JSON.parse(JSON.stringify(source.sections)) }
      : {}),
    ...('variables' in source && source.variables !== undefined
      ? { variables: JSON.parse(JSON.stringify(source.variables)) }
      : {}),
  };
  return projected;
}

/** Gibt eine validierte Dashboard-Konfiguration deterministisch mit fester Schlüsselreihenfolge als YAML aus. */
export function emitDashboardConfigYaml(config: DashboardConfigV2): string {
  const projected = projectDashboardForDiff(config);
  const lines: string[] = [];
  for (const key of TOP_LEVEL_KEY_ORDER) {
    if (key in projected && projected[key] !== undefined) {
      emitKeyValue('', key, projected[key], 0, lines);
    }
  }
  return `${lines.join('\n')}\n`;
}
