import { describe, it, expect } from 'vitest';
import { loadState, saveState, mergeTeam, KEY } from '../src/lib/storage.js';
import { BASE, memStorage } from './helpers.js';

describe('storage', () => {
  it('starts on the bracket with Georgia', () => {
    expect(loadState(BASE, memStorage())).toEqual({ cur: 'georgia', view: 'home', teams: {}, picks: {}, homeSet: 1 });
  });
  it('reads saved state from the original site', () => {
    const s = memStorage({ [KEY]: JSON.stringify({ cur: 'miami', view: 'def', teams: { miami: { S: { QB: [] } } }, picks: { f0: 'texas' }, homeSet: 1 }) });
    const st = loadState(BASE, s);
    expect(st.cur).toBe('miami');
    expect(st.view).toBe('def');
    expect(st.picks).toEqual({ f0: 'texas' });
  });
  it('falls back on bad data', () => {
    expect(loadState(BASE, memStorage({ [KEY]: '{oops' })).cur).toBe('georgia');
    expect(loadState(BASE, memStorage({ [KEY]: JSON.stringify({ cur: 'nowhere', teams: {}, homeSet: 1, view: 'off' }) })).cur).toBe('georgia');
  });
  it('shows the bracket first for older saves', () => {
    expect(loadState(BASE, memStorage({ [KEY]: JSON.stringify({ cur: 'utah', view: 'off', teams: {} }) })).view).toBe('home');
  });
  it('saves without UI-only fields', () => {
    const s = memStorage();
    saveState({ cur: 'utah', view: 'off', teams: {}, picks: {}, sel: 'QB', toast: { msg: 'x' } }, s);
    expect(JSON.parse(s.getItem(KEY))).toEqual({ cur: 'utah', view: 'off', teams: {}, picks: {}, homeSet: 1 });
  });
  it('layers saved edits over base data', () => {
    const base = BASE.georgia;
    expect(mergeTeam(base, undefined).P).toBe(base.P);
    const id = base.S.QB[0];
    const m = mergeTeam(base, { P: { [id]: { ...base.P[id], name: 'Changed' } }, S: { QB: [] } });
    expect(m.P[id].name).toBe('Changed');
    expect(m.S.QB).toEqual([]);
    expect(m.S.RB).toEqual(base.S.RB);
    expect(Object.keys(m.P)).toHaveLength(Object.keys(base.P).length);
  });
});
