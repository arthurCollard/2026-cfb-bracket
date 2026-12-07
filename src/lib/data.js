// Depth charts: Ourlads.com. Rosters, 2026 stats and team stats with national ranks: ESPN.
// Star ratings: 247Sports. Pulled Dec 6, 2026.

export const SEEDS = ['georgia', 'utah', 'notre-dame', 'wake-forest', 'texas', 'tennessee', 'miami', 'brigham-young', 'indiana', 'texas-tech', 'iowa', 'boise-state'];
export const NUMC = { 'notre-dame': '#c99700', 'wake-forest': '#c8a24a', iowa: '#ffcd00', 'boise-state': '#ffffff' };
export const CLS = ['FR', 'RS FR', 'SO', 'RS SO', 'JR', 'RS JR', 'SR', 'RS SR', 'GR'];
export const OLS = ['LT', 'LG', 'C', 'RG', 'RT'];

const parseStats = (str) => {
  const S = {};
  (str || '').split(';').filter(Boolean).forEach((x) => {
    const [k, v] = x.split('=');
    S[k] = v;
  });
  return S;
};

/** Parse the per-team depth chart block (`#slug|Name|Mascot|AB|#color|record`, `T`, `S`, player lines). */
export function parseTeams(raw) {
  const T = {};
  raw.trim().split(/\n(?=#)/).forEach((b) => {
    const L = b.split('\n');
    const [slug, n, m, ab, c, rec] = L[0].slice(1).split('|');
    const ts = {};
    L[1].slice(1).split(' ').filter(Boolean).forEach((x) => {
      const [k, v] = x.split('=');
      const [val, rk] = v.split('/');
      ts[k] = [val, rk];
    });
    const P = {};
    const ids = [];
    L.slice(3).filter(Boolean).forEach((ln, i) => {
      const [num, name, cls, ht, wt, stars, r247, st] = ln.split('|');
      const id = `${slug}-${i}`;
      ids.push(id);
      P[id] = { id, num, name, cls, ht, wt, s: +stars || 0, r: r247 || '', st: parseStats(st), ovr: '' };
    });
    const S = {};
    const order = [];
    L[2].slice(1).split(' ').filter(Boolean).forEach((x) => {
      const [pos, list] = x.split(':');
      order.push(pos);
      S[pos] = list.split(',').map((i) => ids[+i]).filter(Boolean);
    });
    T[slug] = { slug, n, m, ab, c, rec, ts, P, S, order, seed: SEEDS.indexOf(slug) + 1 };
  });
  return T;
}

/** Add the rest of each roster (players not on the Ourlads depth chart). Mutates and returns T. */
export function addBench(T, raw) {
  raw.trim().split(/\n(?=@)/).forEach((blk) => {
    const L = blk.split('\n');
    const slug = L[0].slice(1);
    const team = T[slug];
    if (!team) return;
    L.slice(1).filter(Boolean).forEach((ln, i) => {
      const [num, name, ep, cls, ht, wt, stars, r247, stt] = ln.split('|');
      const id = `${slug}-b${i}`;
      team.P[id] = { id, num, name, cls, ht, wt, s: +stars || 0, r: r247 || '', st: parseStats(stt), ovr: '', ep };
    });
  });
  return T;
}

/** Position group of a depth-chart slot. */
export function slotGroup(pos) {
  if (OLS.includes(pos)) return 'OL';
  if (/^(QB|RB|FB|TE)$|^WR/.test(pos)) return 'OFF';
  if (pos === 'PK' || pos === 'PT') return 'K';
  if (pos === 'LS') return 'LS';
  if (pos === 'KR' || pos === 'PR') return 'RET';
  return 'DEF';
}

export const EPG = { OL: 'OL', C: 'OL', OT: 'OL', OG: 'OL', G: 'OL', T: 'OL', QB: 'OFF', RB: 'OFF', FB: 'OFF', WR: 'OFF', TE: 'OFF', ATH: 'OFF', DL: 'DEF', DE: 'DEF', DT: 'DEF', NT: 'DEF', EDGE: 'DEF', LB: 'DEF', CB: 'DEF', DB: 'DEF', S: 'DEF', PK: 'K', P: 'K', LS: 'LS' };

/** Give every player a group `g` (from his first depth-chart slot, else his ESPN position). Mutates and returns T. */
export function assignGroups(T) {
  for (const team of Object.values(T)) {
    team.order.forEach((pos) => {
      if (pos === 'KR' || pos === 'PR') return;
      (team.S[pos] || []).forEach((id) => {
        const p = team.P[id];
        if (p && !p.g) p.g = slotGroup(pos);
      });
    });
    Object.values(team.P).forEach((p) => {
      if (!p.g) p.g = EPG[p.ep] || 'OFF';
    });
  }
  return T;
}

export function buildBase(teamRaw, benchRaw) {
  return assignGroups(addBench(parseTeams(teamRaw), benchRaw));
}
