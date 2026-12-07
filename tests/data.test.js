import { describe, it, expect } from 'vitest';
import { parseTeams, addBench, slotGroup, SEEDS } from '../src/lib/data.js';
import { BASE, TEAM_RAW } from './helpers.js';

describe('data parsing', () => {
  it('parses all 12 playoff teams with seeds in order', () => {
    expect(Object.keys(BASE).sort()).toEqual([...SEEDS].sort());
    SEEDS.forEach((s, i) => expect(BASE[s].seed).toBe(i + 1));
    expect(BASE.georgia).toMatchObject({ n: 'Georgia', m: 'Bulldogs', ab: 'UGA' });
  });

  it('reads team stats as [value, national rank]', () => {
    const ppg = BASE.georgia.ts.ppg;
    expect(ppg).toHaveLength(2);
    expect(Number.isNaN(parseFloat(ppg[0]))).toBe(false);
    expect(+ppg[1]).toBeGreaterThan(0);
  });

  it('builds depth charts that point at real players', () => {
    for (const t of Object.values(BASE)) {
      expect(t.order).toContain('QB');
      expect(t.order).toContain('PT');
      for (const pos of t.order) for (const id of t.S[pos]) expect(t.P[id]).toBeDefined();
    }
  });

  it('parses player stat lines into keyed strings', () => {
    const qb = BASE.georgia.P[BASE.georgia.S.QB[0]];
    expect(qb.name).toBe('Gunner Stockton');
    expect(qb.st.pa.split(' ')).toHaveLength(6);
    expect(qb.s).toBeGreaterThanOrEqual(0);
  });

  it('adds bench players with ESPN position and b-ids', () => {
    const bench = Object.values(BASE.georgia.P).filter((p) => p.id.includes('-b'));
    expect(bench.length).toBeGreaterThan(20);
    bench.forEach((p) => expect(p.ep).toBeTruthy());
  });

  it('ignores bench blocks for unknown teams', () => {
    const T = parseTeams(TEAM_RAW);
    const before = Object.keys(T).length;
    addBench(T, '@not-a-team\n1|X|QB|FR|6\'0"|200|0||');
    expect(Object.keys(T)).toHaveLength(before);
  });

  it('assigns position groups so offense and defense never mix', () => {
    const t = BASE.georgia;
    t.S.LT.forEach((id) => expect(t.P[id].g).toBe('OL'));
    t.S.QB.forEach((id) => expect(t.P[id].g).toBe('OFF'));
    expect(t.P[t.S.SS[0]].g).toBe('DEF');
    Object.values(t.P).forEach((p) => expect(['OL', 'OFF', 'DEF', 'K', 'LS']).toContain(p.g));
  });

  it('maps slots to groups', () => {
    expect(slotGroup('LG')).toBe('OL');
    expect(slotGroup('WR-SL')).toBe('OFF');
    expect(slotGroup('PK')).toBe('K');
    expect(slotGroup('LS')).toBe('LS');
    expect(slotGroup('KR')).toBe('RET');
    expect(slotGroup('MONEY')).toBe('DEF');
  });
});
