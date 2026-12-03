export interface SystemContext {
  now(): string; // ISO-8601 Zeitstempel
  nextScenarioId(): string;
  nextRunId(seed: number, versionNumber: number): string;
  nextCorrelationId(): string;
  newRunSeed(): number; // 100000..999999
}

function cryptoInt(): number {
  if (typeof globalThis.crypto?.getRandomValues === 'function') {
    const first = globalThis.crypto.getRandomValues(new Uint32Array(1))[0];
    if (first === undefined) {
      // Unerreichbar: getRandomValues füllt den übergebenen Buffer garantiert.
      throw new Error('WebCrypto lieferte keinen Zufallswert.');
    }
    return first;
  }
  // Nur als Fallback in Nicht-Browser-Umgebungen ohne WebCrypto.
  return Math.floor(Math.random() * 0xffffffff);
}

function unbiasedCryptoRange(range: number): number {
  // Bitmasken-Rejection-Sampling: keine Modulo- oder Divisionsverzerrung.
  let mask = 1;
  while (mask < range - 1) {
    mask = (mask << 1) | 1;
  }
  let candidate = cryptoInt() & mask;
  while (candidate >= range) {
    candidate = cryptoInt() & mask;
  }
  return candidate;
}

const realImpl: SystemContext = {
  now: () => new Date().toISOString(),
  nextScenarioId: () => `scen-${cryptoInt()}`,
  nextRunId: (seed, v) => `run-s${seed}-v${v}-${cryptoInt()}`,
  nextCorrelationId: () => `corr-${cryptoInt()}`,
  newRunSeed: () => 100000 + unbiasedCryptoRange(900000),
};

let active: SystemContext = realImpl;

export const systemContext = {
  now: () => active.now(),
  nextScenarioId: () => active.nextScenarioId(),
  nextRunId: (seed: number, v: number) => active.nextRunId(seed, v),
  nextCorrelationId: () => active.nextCorrelationId(),
  newRunSeed: () => active.newRunSeed(),

  /** Nur für Tests: einzelne Felder deterministisch überschreiben. */
  __overrideForTest(partial: Partial<SystemContext>) {
    active = { ...active, ...partial };
  },
  __resetForTest() {
    active = realImpl;
  },
};
