import { describe, it, expect } from 'vitest';
import { rate, ovrOf, nkey, honorOf, honorText, TW, EXPADJ, ROLEADJ } from '../src/lib/rating.js';
import { moveWithin } from '../src/lib/lineup.js';
import { BASE, PCT, ctxFor, byName } from './helpers.js';

describe('honors', () => {
  it('normalizes names for matching', () => {
    expect(nkey('Ahmad Moten Sr.')).toBe('ahmad moten');
    expect(nkey("J'Koby Williams")).toBe('jkoby williams');
    expect(nkey('Ellis Robinson IV')).toBe('ellis robinson');
  });
  it('looks up all-conference honors per team', () => {
    expect(honorOf('georgia', 'Chris Cole')).toEqual({ lvl: 1, src: 'USEC', aw: undefined });
    expect(honorOf('wake-forest', 'Will Way').lvl).toBe(2);
    expect(honorOf('georgia', 'Will Way')).toBeUndefined();
    expect(honorText(honorOf('utah', 'Devon Dampier'))).toBe('Big 12 Offensive Player of the Year · 1st-team All-Big 12');
  });
});

describe('weights', () => {
  it('weights talent less as players get older', () => {
    expect(TW('FR')).toBe(0.6);
    expect(TW('RS SO')).toBe(0.5);
    expect(TW('JR')).toBe(0.4);
    expect(TW('GR')).toBe(0.3);
  });
  it('never penalizes juniors and up for experience', () => {
    expect(EXPADJ('FR')).toBe(-3);
    expect(EXPADJ('RS FR')).toBe(-1);
    expect(EXPADJ('SO')).toBe(-1);
    expect(EXPADJ('JR')).toBe(0);
    expect(EXPADJ('RS SR')).toBe(0);
  });
  it('never penalizes starters for depth role', () => {
    expect(ROLEADJ(0, true)).toBe(0);
    expect(ROLEADJ(0, false)).toBe(2);
    expect(ROLEADJ(1, true)).toBe(-2);
    expect(ROLEADJ(2, true)).toBe(-4);
    expect(ROLEADJ(-1, true)).toBe(-6);
  });
});

describe('percentiles', () => {
  it('stay between 0 and 1', () => {
    const vals = Object.values(PCT).flatMap((o) => Object.values(o));
    expect(vals.length).toBeGreaterThan(100);
    vals.forEach((v) => {
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThanOrEqual(1);
    });
  });
});

describe('rate()', () => {
  const ctx = ctxFor('georgia');
  it('matches the tuned Georgia examples', () => {
    expect(rate(byName('georgia', 'Chris Cole'), ctx).ovr).toBe(99);
    const bolden = rate(byName('georgia', 'KJ Bolden'), ctx);
    expect(bolden.base).toBe(96);
    expect(bolden.ovr).toBe(98);
    expect(bolden.boost).toBeCloseTo(0.02);
  });
  it('doubles the honors boost for linemen without stats', () => {
    const way = rate(byName('wake-forest', 'Will Way'), ctxFor('wake-forest'));
    expect(way.prod).toBeNull();
    expect(way.boost).toBeCloseTo(0.03);
    expect(way.ovr).toBe(Math.round(way.base * 1.03));
    expect(way.ovr).toBeGreaterThan(way.base);
  });
  it('blends talent and production by class', () => {
    const r = rate(byName('georgia', 'Chris Cole'), ctx);
    expect(r.tw).toBe(0.4);
    expect(r.pw).toBeCloseTo(0.6);
    expect(r.role).toBe(0);
    expect(r.exp).toBe(0);
  });
  it('drops a starter who is moved to 2nd string', () => {
    const qb = byName('georgia', 'Gunner Stockton');
    const before = rate(qb, ctx);
    const S = moveWithin(BASE.georgia.S, 'QB', 0, 1);
    const after = rate(qb, ctxFor('georgia', S));
    expect(after.role).toBe(-2);
    expect(after.base).toBeLessThan(before.base);
  });
  it('keeps every rating between 60 and 99', () => {
    for (const slug of Object.keys(BASE)) {
      const c = ctxFor(slug);
      for (const p of Object.values(BASE[slug].P)) {
        const o = rate(p, c).ovr;
        expect(o).toBeGreaterThanOrEqual(60);
        expect(o).toBeLessThanOrEqual(99);
      }
    }
  });
  it('lets a user-set OVR win', () => {
    const p = { ...byName('georgia', 'Chris Cole'), ovr: '71' };
    expect(ovrOf(p, ctx)).toBe(71);
  });
});
