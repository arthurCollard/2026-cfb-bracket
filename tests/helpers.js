import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { buildBase } from '../src/lib/data.js';
import { buildPercentiles } from '../src/lib/rating.js';

const read = (f) => readFileSync(fileURLToPath(new URL('../src/data/' + f, import.meta.url)), 'utf8');
export const TEAM_RAW = read('teamdata.txt');
export const BENCH_RAW = read('benchdata.txt');
export const BASE = buildBase(TEAM_RAW, BENCH_RAW);
export const PCT = buildPercentiles(BASE);

export const ctxFor = (slug, S = BASE[slug].S) => ({ slug, order: BASE[slug].order, S, pct: PCT, baseP: BASE[slug].P, P: BASE[slug].P, meta: BASE[slug] });
export const byName = (slug, name) => Object.values(BASE[slug].P).find((p) => p.name === name);

/** In-memory Storage for tests. */
export function memStorage(init = {}) {
  const m = new Map(Object.entries(init));
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k), _m: m };
}
