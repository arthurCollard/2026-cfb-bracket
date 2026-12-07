import { describe, it, expect } from 'vitest';
import { units, unitOf, posOf, moveWithin, swapAcross, canDrop, dgrp, depthName } from '../src/lib/lineup.js';
import { BASE } from './helpers.js';

const order = BASE.georgia.order;

describe('board layout', () => {
  it('puts the line and TE on row 1, skill players on row 2', () => {
    const u = units(order);
    expect(u.off[0]).toEqual(['LT', 'LG', 'C', 'RG', 'RT', 'TE']);
    expect(u.off[1]).toEqual(['WR-X', 'WR-SL', 'QB', 'RB', 'WR-Z']);
  });
  it('groups defense as DL, linebackers, then DBs in order', () => {
    const [dl, lb, db] = units(order).def;
    expect(dl).toEqual(['DE', 'NT', 'DT', 'JACK']);
    expect(lb).toEqual(['MAC', 'MONEY']);
    expect(db[0]).toBe('LCB');
    expect(db).toContain('FS');
  });
  it('lays out special teams', () => {
    expect(units(order).st).toEqual([['LS'], ['PK', 'PT'], ['KR', 'PR']]);
  });
  it('handles a team whose slot receiver is WR-F', () => {
    expect(units(BASE['boise-state'].order).off[1]).toContain('WR-F');
  });
  it('finds a slot’s unit', () => {
    expect(unitOf(order, 'QB')).toBe('off');
    expect(unitOf(order, 'SS')).toBe('def');
    expect(unitOf(order, 'PK')).toBe('st');
    expect(unitOf(order, 'nope')).toBe('off');
  });
  it('finds a player’s slot', () => {
    const S = BASE.georgia.S;
    expect(posOf(order, S, S.QB[0])).toBe('QB');
    expect(posOf(order, S, 'missing')).toBe('');
  });
});

describe('depth chart edits', () => {
  const S = { QB: ['a', 'b', 'c'], 'WR-X': ['x1', 'x2'], 'WR-Z': ['z1', 'z2'] };
  it('moves within a slot without touching the input', () => {
    const out = moveWithin(S, 'QB', 0, 2);
    expect(out.QB).toEqual(['b', 'c', 'a']);
    expect(S.QB).toEqual(['a', 'b', 'c']);
    expect(moveWithin(S, 'QB', 1, 1)).toBe(S);
  });
  it('swaps receivers across WR spots', () => {
    const out = swapAcross(S, 'WR-X', 0, 'WR-Z', 1);
    expect(out['WR-X']).toEqual(['z2', 'x2']);
    expect(out['WR-Z']).toEqual(['z1', 'x1']);
  });
  it('drops empty spots and duplicates after a swap', () => {
    const out = swapAcross({ A: ['p'], B: ['p', 'q'] }, 'A', 0, 'B', 2);
    expect(out.A).toEqual([]);
    expect(out.B).toEqual(['p', 'q']);
  });
  it('only allows drops within a position, except receivers', () => {
    expect(canDrop('QB', 'QB')).toBe(true);
    expect(canDrop('QB', 'RB')).toBe(false);
    expect(canDrop('WR-X', 'WR-SL')).toBe(true);
    expect(canDrop('LT', 'LG')).toBe(false);
    expect(dgrp('WR-Z')).toBe('WR');
  });
  it('names depth spots', () => {
    expect(depthName(0)).toBe('starter');
    expect(depthName(2)).toBe('3rd string');
    expect(depthName(4)).toBe('#5');
  });
});
