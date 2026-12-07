import { nf } from './format.js';

export const SDEF = {
  pa: ['Passing', ['CMP', 'ATT', 'YDS', 'TD', 'INT', 'RTG']],
  ru: ['Rushing', ['CAR', 'YDS', 'AVG', 'TD', 'LNG']],
  re: ['Receiving', ['REC', 'YDS', 'AVG', 'TD', 'LNG']],
  k: ['Kicking', ['FGM', 'FGA', 'LNG', 'XPM', 'XPA', 'PTS']],
  d: ['Defense', ['TKL', 'SOLO', 'SACK', 'PD', 'INT', 'FF']],
};
const ORDER = (pos) => (pos === 'QB' ? ['pa', 'ru'] : pos === 'RB' || pos === 'KR' ? ['ru', 're'] : /^WR|^TE$|^PR$/.test(pos) ? ['re', 'ru'] : pos === 'PK' ? ['k'] : pos === 'PT' ? ['pa'] : ['d']);
const EPM = { QB: 'QB', RB: 'RB', WR: 'WR-X', TE: 'TE', PK: 'PK', P: 'PT' };

/** Stat categories the player has, most relevant to his position first. */
export function statKeys(p, pos) {
  const s = p.st || {};
  const f = ORDER(pos || EPM[p.ep] || '');
  return [...f.filter((k) => s[k]), ...Object.keys(SDEF).filter((k) => s[k] && !f.includes(k))];
}

export function statLine(p, pos) {
  const k = statKeys(p, pos)[0];
  if (!k) return '';
  const v = p.st[k].split(' ');
  return {
    pa: `${v[0]}/${v[1]}, ${nf(v[2])} yds, ${v[3]} TD`,
    ru: `${v[0]} car, ${nf(v[1])} yds, ${v[3]} TD`,
    re: `${v[0]} rec, ${nf(v[1])} yds, ${v[3]} TD`,
    k: `${v[0]}/${v[1]} FG, ${v[3]}/${v[4]} XP`,
    d: `${v[0]} tkl, ${v[2]} sacks, ${v[4]} INT`,
  }[k];
}

/** Team statistical leaders: [label, player|undefined, summary]. */
export function leaders(players) {
  const P = Object.values(players);
  const top = (k, i) => P.filter((p) => p.st && p.st[k]).sort((a, b) => +b.st[k].split(' ')[i] - +a.st[k].split(' ')[i])[0];
  const qb = top('pa', 2), rb = top('ru', 1), wr = top('re', 1), df = top('d', 0), sk = top('d', 2);
  const v = (p, k) => p.st[k].split(' ');
  return [
    ['Passing', qb, qb && `${v(qb, 'pa')[0]}/${v(qb, 'pa')[1]}, ${nf(v(qb, 'pa')[2])} yds, ${v(qb, 'pa')[3]} TD, ${v(qb, 'pa')[4]} INT`],
    ['Rushing', rb, rb && `${nf(v(rb, 'ru')[1])} yds, ${v(rb, 'ru')[3]} TD, ${v(rb, 'ru')[2]} avg`],
    ['Receiving', wr, wr && `${v(wr, 're')[0]} rec, ${nf(v(wr, 're')[1])} yds, ${v(wr, 're')[3]} TD`],
    ['Tackles', df, df && `${v(df, 'd')[0]} tackles, ${v(df, 'd')[2]} sacks`],
    ['Sacks', sk, sk && `${v(sk, 'd')[2]} sacks, ${v(sk, 'd')[0]} tackles`],
  ];
}

export const CMPROWS = [
  ['Offense'], ['Points per game', 'ppg', 1], ['Yards per game', 'ypg', 1], ['Pass yards / game', 'pass', 1], ['Rush yards / game', 'rush', 1], ['3rd-down conversion', 'third', 1, '%'],
  ['Defense'], ['Points allowed / game', 'papg', 0], ['Yards allowed / game', 'yapg', 0], ['Pass yards allowed', 'passA', 0], ['Rush yards allowed', 'rushA', 0], ['Sacks', 'sacks', 1], ['Interceptions', 'ints', 1], ['Turnover margin', 'to', 1],
];

/** Side-by-side team stat rows. Each stat row says which side ('a'|'b'|'') is better and bar widths in %. */
export function compareTeams(A, B) {
  return CMPROWS.map((r) => {
    if (r.length === 1) return { heading: r[0] };
    const [label, k, hi, suf = ''] = r;
    const va = parseFloat(A[k]?.[0]);
    const vb = parseFloat(B[k]?.[0]);
    const best = va === vb ? '' : hi ? (va > vb ? 'a' : 'b') : va < vb ? 'a' : 'b';
    const mx = Math.max(Math.abs(va), Math.abs(vb)) || 1;
    const showRank = k !== 'third' && k !== 'to';
    const side = (v, cell) => ({
      text: (k === 'to' && v > 0 ? '+' : '') + (isNaN(v) ? '–' : cell[0]) + suf,
      rank: showRank && cell?.[1] ? cell[1] : '',
      width: (Math.max(0, v) / mx) * 100,
    });
    return { label, key: k, best, a: side(va, A[k] || []), b: side(vb, B[k] || []) };
  });
}
