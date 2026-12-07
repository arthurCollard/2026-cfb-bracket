import { describe, it, expect } from 'vitest';
import { buildBracket, togglePick, clearDown, QFB, SFB, CHAMP } from '../src/lib/bracket.js';

describe('bracket', () => {
  it('seeds the first round 12v5, 9v8, 11v6, 10v7 with byes waiting', () => {
    const [fr, qf, sf, c] = buildBracket({});
    expect(fr.map((g) => [g.top, g.bottom])).toEqual([
      ['boise-state', 'texas'],
      ['indiana', 'brigham-young'],
      ['iowa', 'tennessee'],
      ['texas-tech', 'miami'],
    ]);
    expect(qf.map((g) => g.bottom)).toEqual(['wake-forest', 'georgia', 'notre-dame', 'utah']);
    expect(qf.every((g) => g.top === '')).toBe(true);
    expect(qf.map((g) => g.title)).toEqual(QFB);
    expect(sf.map((g) => g.title)).toEqual(SFB);
    expect(c[0].title).toBe(CHAMP);
  });
  it('advances picked winners', () => {
    let p = togglePick({}, 'f0', 'texas');
    p = togglePick(p, 'q0', 'texas');
    const [, qf, sf] = buildBracket(p);
    expect(qf[0].top).toBe('texas');
    expect(sf[0].top).toBe('texas');
  });
  it('un-picks on a second click and clears later rounds', () => {
    let p = { f0: 'texas', q0: 'texas', s0: 'texas', c: 'texas' };
    p = togglePick(p, 'f0', 'texas');
    expect(p).toEqual({});
  });
  it('switching a pick clears the old team from later rounds only', () => {
    const p = togglePick({ f0: 'texas', q0: 'texas', q1: 'georgia', s0: 'georgia' }, 'f0', 'boise-state');
    expect(p).toEqual({ f0: 'boise-state', q1: 'georgia', s0: 'georgia' });
  });
  it('clearDown does not mutate', () => {
    const p = { q0: 'x', s0: 'x' };
    expect(clearDown(p, 'q0', 'x')).toEqual({ q0: 'x' });
    expect(p).toEqual({ q0: 'x', s0: 'x' });
  });
});
