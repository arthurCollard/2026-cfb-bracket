import { describe, it, expect } from 'vitest';
import { statKeys, statLine, leaders, compareTeams } from '../src/lib/stats.js';
import { BASE, byName } from './helpers.js';

describe('player stats', () => {
  it('orders stat categories by position', () => {
    const qb = byName('georgia', 'Gunner Stockton');
    expect(statKeys(qb, 'QB')[0]).toBe('pa');
    expect(statLine(qb, 'QB')).toMatch(/^\d+\/\d+, [\d,]+ yds, \d+ TD$/);
  });
  it('summarizes defenders', () => {
    expect(statLine(byName('georgia', 'Chris Cole'), 'MONEY')).toBe('77 tkl, 6 sacks, 0 INT');
  });
  it('returns empty for players without stats', () => {
    expect(statLine({ st: {} }, 'QB')).toBe('');
    expect(statKeys({ st: {} }, 'QB')).toEqual([]);
  });
  it('finds team leaders', () => {
    const L = leaders(BASE.georgia.P);
    expect(L.map((x) => x[0])).toEqual(['Passing', 'Rushing', 'Receiving', 'Tackles', 'Sacks']);
    expect(L[0][1].name).toBe('Gunner Stockton');
    expect(L[3][1].name).toBe('Chris Cole');
  });
});

describe('compareTeams', () => {
  const A = { ppg: ['40', '3'], papg: ['12', '2'], to: ['5', ''], third: ['50', ''] };
  const B = { ppg: ['30', '40'], papg: ['20', '50'], to: ['-2', ''], third: ['40', ''] };
  const rows = compareTeams(A, B);
  const row = (k) => rows.find((r) => r.key === k);
  it('marks the better side (higher offense, lower allowed)', () => {
    expect(row('ppg').best).toBe('a');
    expect(row('papg').best).toBe('a');
  });
  it('shows ranks except for 3rd down and turnovers', () => {
    expect(row('ppg').a.rank).toBe('3');
    expect(row('third').a.rank).toBe('');
    expect(row('to').a.text).toBe('+5');
    expect(row('third').a.text).toBe('50%');
  });
  it('scales bars to the larger value', () => {
    expect(row('ppg').a.width).toBe(100);
    expect(row('ppg').b.width).toBeCloseTo(75);
  });
  it('shows a dash for missing values', () => {
    expect(row('ypg').a.text).toBe('–');
    expect(row('ypg').best).toBe('b');
  });
  it('includes headings', () => {
    expect(rows[0]).toEqual({ heading: 'Offense' });
  });
});
