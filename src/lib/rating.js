// ===== Player overall (OVR) =====
// Blend of talent (247 rating) and 2026 production (percentile vs. same-position players on all 12 playoff teams),
// small depth-chart and experience adjustments, then a percentage boost for all-conference honors / awards.
// Honors (Dec 2026): official All-ACC and All-Big 12 teams; USA TODAY All-SEC and All-Big Ten teams
// (official SEC/Big Ten teams not yet released).

export const HON_SRC = { ACC: 'All-ACC', B12: 'All-Big 12', USEC: 'USA TODAY All-SEC', UB1G: 'USA TODAY All-Big Ten' };
export const HON_AB = { ACC: 'ACC', B12: 'BIG 12', USEC: 'SEC', UB1G: 'BIG TEN' };
export const HONORS = {
  miami: [['Darian Mensah', 1, 'ACC'], ['Malachi Toney', 1, 'ACC'], ['Ryan Rodriguez', 1, 'ACC'], ['Ahmad Moten Sr.', 1, 'ACC'], ['Cooper Barkate', 2, 'ACC'], ['Matthew McCoy', 2, 'ACC'], ['Marquise Lightfoot', 2, 'ACC'], ['Mohamed Toure', 2, 'ACC'], ['Bryce Fitzgerald', 2, 'ACC'], ['Jake Weinberg', 2, 'ACC'], ['Mark Fletcher Jr.', 3, 'ACC']],
  'wake-forest': [['Carlos Hernandez', 1, 'ACC'], ['Gio Lopez', 2, 'ACC'], ['Ryan Berger', 2, 'ACC'], ['Will Way', 2, 'ACC'], ['Langston Hardy', 2, 'ACC'], ['Zach Lohavichan', 2, 'ACC'], ['Vincent Firenze', 3, 'ACC'], ['Somad Eaddy', 3, 'ACC'], ['Ethan Hyams', 3, 'ACC'], ['Kam Shanks', 3, 'ACC']],
  utah: [['Devon Dampier', 1, 'B12', 'Big 12 Offensive Player of the Year'], ['Zereoue Williams', 1, 'B12'], ['Jackson Bennee', 1, 'B12'], ['Rabbit Evans', 2, 'B12'], ['Wayshawn Parker', 3, 'B12'], ['Noah Bennee', 3, 'B12'], ['Jireh Moe', 3, 'B12'], ['Johnathan Hall', 3, 'B12'], ['Trey Reynolds', 3, 'B12']],
  'texas-tech': [['Malcolm Simmons', 1, 'B12'], ['Jacob Ponton', 1, 'B12'], ['A.J. Holmes Jr.', 1, 'B12', 'Big 12 Defensive Player of the Year'], ['Ben Roberts', 1, 'B12'], ['Terrance Carter Jr.', 2, 'B12'], ['Howard Sampson', 2, 'B12'], ['Austin Romaine', 2, 'B12'], ['Brice Pollock', 2, 'B12'], ["J'Koby Williams", 3, 'B12'], ['Kenny Johnson', 3, 'B12'], ['Sheridan Wilson', 3, 'B12'], ['Mateen Ibirogba', 3, 'B12'], ['Trey White', 3, 'B12'], ['John Curry', 3, 'B12']],
  'brigham-young': [['Legend Glasker', 2, 'B12'], ['Walker Lyons', 2, 'B12'], ['Paki Finau', 2, 'B12'], ['Sonny Makasini', 2, 'B12'], ['Bruce Mitchell', 2, 'B12'], ['Cannon DeVries', 2, 'B12'], ['Cade Uluave', 2, 'B12'], ['Bodie Schoonover', 3, 'B12'], ['Keanu Tanuvasa', 3, 'B12'], ['Faletau Satuala', 3, 'B12'], ['Ty Smith', 3, 'B12']],
  georgia: [['Gunner Stockton', 1, 'USEC', 'USA TODAY SEC Player of the Year'], ['Earnest Greene III', 1, 'USEC'], ['Chris Cole', 1, 'USEC'], ['Ellis Robinson IV', 1, 'USEC'], ['KJ Bolden', 1, 'USEC']],
  tennessee: [['DeSean Bishop', 1, 'USEC'], ['Xavier Gilliam', 1, 'USEC'], ['Arion Carter', 1, 'USEC'], ['Dejuan Lane', 1, 'USEC'], ['Cooper Ranvier', 1, 'USEC']],
  texas: [['Colin Simmons', 1, 'USEC'], ['Trevor Goosby', 1, 'USEC'], ['Rasheem Biles', 1, 'USEC'], ['Jelani McDonald', 1, 'USEC']],
  iowa: [['Cam Buffington', 1, 'UB1G', 'USA TODAY Big Ten Co-Defensive Player of the Year'], ['Trevor Lauck', 1, 'UB1G'], ['Kade Pieper', 1, 'UB1G'], ['Bryce Hawthorne', 1, 'UB1G']],
  indiana: [['Tobi Osunsanmi', 1, 'UB1G', 'USA TODAY Big Ten Co-Defensive Player of the Year']],
};

/** Normalized name for matching ("Ahmad Moten Sr." -> "ahmad moten"). */
export const nkey = (s) => String(s).toLowerCase().replace(/[.'’]/g, '').replace(/\b(jr|sr|ii|iii|iv|v)\b/g, '').replace(/[^a-z ]/g, ' ').replace(/\s+/g, ' ').trim();
const HMAP = {};
for (const [t, l] of Object.entries(HONORS)) l.forEach(([n, lvl, src, aw]) => (HMAP[t + '|' + nkey(n)] = { lvl, src, aw }));
export const honorOf = (slug, name) => HMAP[slug + '|' + nkey(name)];
export const honorText = (h) => `${h.aw ? h.aw + ' · ' : ''}${['', '1st', '2nd', '3rd'][h.lvl]}-team ${HON_SRC[h.src]}`;

// Production percentiles across all 12 teams.
const PRODK = { QB: 'pa', RB: 'ru', WR: 're', TE: 're', K: 'k', DEF: 'd' };
export const PSCORE = {
  pa: (v) => v[2] * 1 + v[3] * 20 - v[4] * 45,
  ru: (v) => v[1] * 1 + v[3] * 10,
  re: (v) => v[1] * 1 + v[3] * 12,
  d: (v) => v[0] + 5 * v[2] + 4 * v[3] + 8 * v[4] + 6 * v[5],
  k: (v) => (v[1] ? (v[0] / v[1]) * 100 : 0) + v[2] / 2 + v[4],
};
const PMIN = { pa: (v) => v[1] >= 60, ru: (v) => v[0] >= 20, re: (v) => v[0] >= 6, d: (v) => v[0] >= 8, k: (v) => v[1] >= 5 || v[4] >= 15 };

/** { playerId: { statKey: percentile 0..1 } } for players with enough volume. */
export function buildPercentiles(base) {
  const pools = {};
  for (const T of Object.values(base))
    for (const p of Object.values(T.P))
      for (const [k, raw] of Object.entries(p.st || {})) {
        if (!PMIN[k]) continue;
        const v = raw.split(' ').map(Number);
        if (PMIN[k](v)) (pools[k] = pools[k] || []).push([p.id, PSCORE[k](v)]);
      }
  const PCT = {};
  for (const [k, arr] of Object.entries(pools)) {
    arr.sort((a, b) => a[1] - b[1]);
    arr.forEach(([id], i) => {
      (PCT[id] = PCT[id] || {})[k] = arr.length > 1 ? i / (arr.length - 1) : 1;
    });
  }
  return PCT;
}

// Talent weight (rest is production) falls as players get older.
export const TW = (c) => ({ FR: 0.6, SO: 0.5, JR: 0.4, SR: 0.3, GR: 0.3 })[String(c).replace('RS ', '')] || 0.45;
// Experience never hurts juniors and up; only very young players take a small cut.
export const EXPADJ = (c) => {
  const y = String(c).replace('RS ', '');
  return y === 'FR' ? (/^RS/.test(c) ? -1 : -3) : y === 'SO' ? -1 : 0;
};
// Role never hurts starters; backups take a small cut. Starters with no stat line (OL etc.) get a small bump.
export const ROLEADJ = (i, hasProd) => (i === 0 ? (hasProd ? 0 : 2) : i === 1 ? -2 : i === 2 ? -4 : -6);
// Honors boost; doubled for players with no stat line (linemen etc.), where an honor is the only performance evidence.
export const HONOR_BOOST = { 1: 0.02, 2: 0.015, 3: 0.01 };
export const AWARD_BOOST = 0.01;

/**
 * Rate a player. ctx = { slug, order, S, pct, baseP } where S is the team's current depth chart.
 */
export function rate(p, { slug, order, S, pct, baseP }) {
  const pos = order.find((k) => (S[k] || []).includes(p.id)) || '';
  const g = p.g || baseP?.[p.id]?.g || 'OFF';
  const slotIdx = pos ? (S[pos] || []).indexOf(p.id) : -1;
  const posKey = /^WR/.test(pos) ? 'WR' : pos === 'TE' ? 'TE' : pos === 'QB' ? 'QB' : pos === 'RB' || pos === 'FB' ? 'RB' : pos === 'PK' ? 'K' : g === 'DEF' ? 'DEF' : p.ep || '';
  const pk = PRODK[posKey] || (g === 'DEF' ? 'd' : null);
  const pc = pk ? pct[p.id]?.[pk] : undefined;
  const talent = +p.r || 72;
  const prod = pc != null ? 70 + 30 * pc : null;
  const tw = prod != null ? TW(p.cls) : 1;
  const pw = 1 - tw;
  const role = ROLEADJ(slotIdx, prod != null);
  const exp = EXPADJ(p.cls);
  let ovr = tw * talent + (prod != null ? pw * prod : 0) + role + exp;
  ovr = Math.max(60, Math.min(99, Math.round(ovr)));
  const h = honorOf(slug, p.name);
  const boost = h ? (HONOR_BOOST[h.lvl] + (h.aw ? AWARD_BOOST : 0)) * (prod == null ? 2 : 1) : 0;
  const base = ovr;
  if (boost) ovr = Math.min(99, Math.round(ovr * (1 + boost)));
  return { ovr, base, talent, prod, role, exp, tw, pw, h, boost, slotIdx };
}

/** User-set OVR wins; otherwise the computed rating. */
export const ovrOf = (p, ctx) => (p.ovr ? +p.ovr : rate(p, ctx).ovr);
