// Board layout and depth-chart edits. All edit helpers are pure: they return a new S map.

const dbo = (p) => (/^(LCB|FCB)$/.test(p) ? 0 : /NB|STAR|CASH/.test(p) ? 1 : /^(SS|BS)$/.test(p) ? 2 : p === 'FS' ? 3 : 4);
const isDB = (p) => /CB|^SS$|^FS$|^BS$|^NB$|STAR|CASH/.test(p);
const isDL = (p) => /DE$|DT$|^NT$|JACK|LEO|STUD/.test(p);

/** Rows of slots for each side of the ball, from the team's Ourlads slot order. */
export function units(order) {
  const qi = order.indexOf('RB');
  const pi = order.indexOf('PT');
  const def = order.slice(qi + 1, pi);
  const off = order.slice(0, qi + 1);
  const has = (x) => off.includes(x);
  const slot = off.find((x) => /^WR-(SL|H|F)$/.test(x));
  return {
    off: [['LT', 'LG', 'C', 'RG', 'RT', 'TE'].filter(has), ['WR-X', slot, 'QB', 'RB', 'WR-Z'].filter((x) => x && has(x))],
    def: [def.filter(isDL), def.filter((x) => !isDL(x) && !isDB(x)), def.filter(isDB).sort((a, b) => dbo(a) - dbo(b))],
    st: [['LS'], ['PK', 'PT'], ['KR', 'PR']].map((r) => r.filter((x) => order.includes(x))),
  };
}

export const unitOf = (order, pos) => {
  const u = units(order);
  return ['off', 'def', 'st'].find((k) => u[k].flat().includes(pos)) || 'off';
};

/** First slot (in Ourlads order) that lists this player, or ''. */
export const posOf = (order, S, id) => order.find((k) => (S[k] || []).includes(id)) || '';

/** Drag group: receivers can move between WR spots, everyone else stays in his own slot. */
export const dgrp = (p) => (/^WR/.test(p) ? 'WR' : p);
export const canDrop = (fromPos, toPos) => dgrp(fromPos) === dgrp(toPos);

/** Move one player within a slot's depth list. */
export function moveWithin(S, pos, from, to) {
  const a = (S[pos] || []).slice();
  if (from === to || from < 0 || from >= a.length) return S;
  const [id] = a.splice(from, 1);
  a.splice(Math.min(to, a.length), 0, id);
  return { ...S, [pos]: a };
}

/** Swap two receivers across WR spots, dropping duplicates or empty spots. */
export function swapAcross(S, posA, from, posB, to) {
  const A = (S[posA] || []).slice();
  const B = (S[posB] || []).slice();
  const ida = A[from];
  const idb = B[to];
  A[from] = idb;
  B[to] = ida;
  const dd = (x) => x.filter((v, k) => v && x.indexOf(v) === k);
  return { ...S, [posA]: dd(A), [posB]: dd(B) };
}

export const DEPTH_NAMES = ['starter', '2nd string', '3rd string'];
export const depthName = (i) => DEPTH_NAMES[i] || '#' + (i + 1);
