import { describe, it, expect } from 'vitest';
import { makeReducer, initState, teamCtx } from '../src/state.js';
import { BASE, PCT } from './helpers.js';

const reduce = makeReducer(BASE);
const start = (over = {}) => initState({ cur: 'georgia', view: 'off', teams: {}, picks: {}, homeSet: 1, ...over }, BASE);
const run = (s, ...actions) => actions.reduce(reduce, s);
const S = (s) => teamCtx(s, BASE, PCT).S;
const P = (s) => teamCtx(s, BASE, PCT).P;

describe('reducer: navigation', () => {
  it('starts with QB selected and nothing open', () => {
    expect(start()).toMatchObject({ sel: 'QB', drawer: null, editId: '', cmp: null, toast: null });
    expect(start({ view: 'def' }).sel).toBe('DE');
  });
  it('opens a lineup from the comparison', () => {
    const s = run(start({ view: 'home' }), { type: 'openCmp', a: 'texas', b: 'boise-state', title: 't' }, { type: 'openLineup', slug: 'texas' });
    expect(s).toMatchObject({ cur: 'texas', view: 'off', cmp: null });
  });
  it('goes home and closes the drawer', () => {
    expect(run(start(), { type: 'openRoster' }, { type: 'home' })).toMatchObject({ view: 'home', drawer: null });
  });
  it('switching tabs picks the first slot of that side', () => {
    expect(run(start(), { type: 'setView', view: 'st' }).sel).toBe('LS');
    expect(run(start(), { type: 'selectPos', pos: 'RB' }, { type: 'setView', view: 'off' }).sel).toBe('RB');
  });
  it('switching teams keeps the slot if the new team has it', () => {
    const s = run(start(), { type: 'selectPos', pos: 'QB' }, { type: 'setTeam', slug: 'miami' });
    expect(s).toMatchObject({ cur: 'miami', sel: 'QB', drawer: null });
    const d = run(start({ view: 'def' }), { type: 'selectPos', pos: 'MONEY' }, { type: 'setTeam', slug: 'miami' });
    expect(d.sel).not.toBe('MONEY');
  });
  it('selecting a slot opens its side and the position drawer', () => {
    expect(run(start(), { type: 'selectPos', pos: 'SS' })).toMatchObject({ sel: 'SS', view: 'def', drawer: 'pos' });
  });
  it('editing a player jumps to his slot', () => {
    const id = BASE.georgia.S.FS[1];
    expect(run(start(), { type: 'edit', id })).toMatchObject({ sel: 'FS', view: 'def', drawer: 'pos', editId: id });
    expect(run(start(), { type: 'edit', id: 'nobody' }).editId).toBe('');
  });
});

describe('reducer: depth chart', () => {
  const qb = BASE.georgia.S.QB;
  it('moves players up and down within the selected slot', () => {
    const s = run(start(), { type: 'moveDown', id: qb[0] });
    expect(S(s).QB.slice(0, 2)).toEqual([qb[1], qb[0]]);
    expect(run(s, { type: 'moveUp', id: qb[0] }).teams.georgia.S.QB).toEqual(qb);
    expect(run(start(), { type: 'moveUp', id: qb[0] }).teams).toEqual({});
  });
  it('drags within a slot with an undoable toast', () => {
    const s = run(start(), { type: 'drop', fromPos: 'QB', from: 1, toPos: 'QB', to: 0 });
    expect(S(s).QB[0]).toBe(qb[1]);
    expect(s.toast.msg).toBe(`${BASE.georgia.P[qb[1]].name} moved to starter at QB`);
    expect(S(run(s, { type: 'undo' })).QB).toEqual(qb);
  });
  it('refuses drags across positions', () => {
    expect(run(start(), { type: 'drop', fromPos: 'QB', from: 0, toPos: 'RB', to: 0 }).teams).toEqual({});
  });
  it('swaps receivers across WR spots', () => {
    const { 'WR-X': x, 'WR-Z': z } = BASE.georgia.S;
    const s = run(start(), { type: 'drop', fromPos: 'WR-X', from: 0, toPos: 'WR-Z', to: 0 });
    expect(S(s)['WR-X'][0]).toBe(z[0]);
    expect(S(s)['WR-Z'][0]).toBe(x[0]);
    expect(s.toast.msg).toMatch(/moved to starter at WR Z$/);
  });
  it('restores one slot to Ourlads', () => {
    const s = run(start(), { type: 'moveDown', id: qb[0] }, { type: 'selectPos', pos: 'QB' }, { type: 'restoreSpot' });
    expect(S(s).QB).toEqual(qb);
    expect(s.toast.msg).toBe('QB restored');
  });
  it('resets the whole lineup and can undo it', () => {
    const moved = run(start(), { type: 'moveDown', id: qb[0] });
    const reset = run(moved, { type: 'resetLineup' });
    expect(reset.teams.georgia).toBeUndefined();
    expect(reset.toast.msg).toBe('Georgia lineup reset to Ourlads');
    expect(S(run(reset, { type: 'undo' })).QB[0]).toBe(qb[1]);
  });
  it('saves player edits without undo', () => {
    const id = qb[0];
    const s = run(start(), { type: 'edit', id }, { type: 'savePlayer', id, data: { name: 'New Name', num: '1', cls: 'SR', ht: '', wt: '', ovr: '90' } });
    expect(P(s)[id]).toMatchObject({ name: 'New Name', num: '1', ovr: '90', st: BASE.georgia.P[id].st });
    expect(s.toast).toEqual({ msg: 'Saved New Name', undo: null });
    expect(s.editId).toBe('');
    expect(BASE.georgia.P[id].name).toBe('Gunner Stockton');
  });
});

describe('reducer: bracket', () => {
  it('picks, clears with undo', () => {
    const s = run(start({ view: 'home' }), { type: 'pick', g: 'f0', slug: 'texas' }, { type: 'pick', g: 'q0', slug: 'texas' });
    expect(s.picks).toEqual({ f0: 'texas', q0: 'texas' });
    const c = run(s, { type: 'clearPicks' });
    expect(c.picks).toEqual({});
    expect(c.toast.msg).toBe('Bracket cleared');
    expect(run(c, { type: 'undo' }).picks).toEqual({ f0: 'texas', q0: 'texas' });
  });
  it('hides the toast', () => {
    const c = run(start(), { type: 'clearPicks' }, { type: 'hideToast' });
    expect(c.toast).toBeNull();
  });
});
