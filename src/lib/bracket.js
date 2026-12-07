import { SEEDS } from './data.js';

export const FR = [
  [5, 12, 'First round · Dec. 19 · 3:30 p.m. ET · TNT/TBS'],
  [8, 9, 'First round · Dec. 18 · 8 p.m. ET · ESPN'],
  [6, 11, 'First round · Dec. 19 · 12 p.m. ET · ABC/ESPN'],
  [7, 10, 'First round · Dec. 19 · 7:30 p.m. ET · TNT/TBS'],
];
export const QFB = ['Rose Bowl · Jan. 1 · 8 p.m. ET · ESPN', 'Peach Bowl · Jan. 1 · 4 p.m. ET · ABC/ESPN', 'Cotton Bowl · Jan. 1 · 12 p.m. ET · TNT/TBS', 'Fiesta Bowl · Dec. 30 · 7:30 p.m. ET · TNT/TBS'];
export const SFB = ['Orange Bowl · Jan. 14 · 7:30 p.m. ET · TNT/TBS', 'Sugar Bowl · Jan. 15 · 7:30 p.m. ET · ABC/ESPN'];
export const CHAMP = 'National Championship · Jan. 25 · 7:30 p.m. ET · ABC · Las Vegas';
/** Bye seed that meets each first-round winner in the quarterfinals. */
export const QF = [4, 1, 3, 2];
/** Which game a winner advances to. */
export const DOWN = { f0: 'q0', f1: 'q1', f2: 'q2', f3: 'q3', q0: 's0', q1: 's0', q2: 's1', q3: 's1', s0: 'c', s1: 'c' };

const T = (n) => SEEDS[n - 1];

/** Rounds of games: [{ id, title, top, bottom }], team slugs or '' when not decided yet. */
export function buildBracket(picks) {
  const W = (g) => picks[g] || '';
  return [
    FR.map(([x, y, when], i) => ({ id: 'f' + i, title: when, top: T(y), bottom: T(x) })),
    [0, 1, 2, 3].map((i) => ({ id: 'q' + i, title: QFB[i], top: W('f' + i), bottom: T(QF[i]) })),
    [0, 1].map((i) => ({ id: 's' + i, title: SFB[i], top: W('q' + 2 * i), bottom: W('q' + (2 * i + 1)) })),
    [{ id: 'c', title: CHAMP, top: W('s0'), bottom: W('s1') }],
  ];
}

/** Remove a team from every later round it was picked in. */
export function clearDown(picks, g, slug) {
  const out = { ...picks };
  let n = DOWN[g];
  while (n) {
    if (out[n] === slug) delete out[n];
    n = DOWN[n];
  }
  return out;
}

/** Click a team: pick it, or un-pick it if it was already picked. Later picks of the replaced team are cleared. */
export function togglePick(picks, g, slug) {
  const prev = picks[g];
  if (prev === slug) {
    const out = clearDown(picks, g, slug);
    delete out[g];
    return out;
  }
  const out = prev ? clearDown(picks, g, prev) : { ...picks };
  out[g] = slug;
  return out;
}
