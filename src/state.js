import { produce } from 'immer';
import { posOf, unitOf, units, moveWithin, swapAcross, canDrop, depthName } from './lib/lineup.js';
import { lab } from './lib/format.js';
import { togglePick } from './lib/bracket.js';
import { mergeTeam } from './lib/storage.js';
import { slotGroup } from './lib/data.js';

/** Build the app state from saved state. UI-only fields (selection, drawer, modal, toast) are never saved. */
export function initState(saved, base) {
  let sel = 'QB';
  if (saved.view !== 'home') {
    const u = units(base[saved.cur].order)[saved.view].flat();
    if (!u.includes(sel)) sel = u[0];
  }
  return { ...saved, sel, drawer: null, editId: '', cmp: null, toast: null, toastN: 0 };
}

/** Current team's merged roster/depth chart and the context needed to rate players. */
export function teamCtx(state, base, pct) {
  const meta = base[state.cur];
  const t = mergeTeam(meta, state.teams[state.cur]);
  return { slug: state.cur, meta, order: meta.order, P: t.P, S: t.S, pct, baseP: meta.P };
}

const clone = (x) => JSON.parse(JSON.stringify(x));

/** Make sure the current team has its own saved copy of the depth chart (drafts only). */
function ensureTeam(d, base) {
  const meta = base[d.cur];
  if (!d.teams[d.cur]) d.teams[d.cur] = { P: {}, S: clone(meta.S) };
  const t = d.teams[d.cur];
  if (!t.P) t.P = {};
  if (!t.S) t.S = clone(meta.S);
  for (const k of Object.keys(meta.S)) if (!t.S[k]) t.S[k] = meta.S[k].slice();
  return t;
}

function toast(d, msg, undoable, snapshot) {
  d.toast = { msg, undo: undoable ? snapshot : null };
  d.toastN = (d.toastN || 0) + 1;
}

const snap = (s) => ({ teams: s.teams, picks: s.picks });

export function makeReducer(base) {
  const firstOf = (slug, view) => units(base[slug].order)[view]?.flat()[0] || 'QB';
  const inView = (slug, view, pos) => (units(base[slug].order)[view] || []).flat().includes(pos);

  return (state, a) =>
    produce(state, (d) => {
      const meta = base[d.cur];
      switch (a.type) {
        case 'home':
          d.view = 'home';
          d.drawer = null;
          d.editId = '';
          break;
        case 'openLineup':
          d.cur = a.slug;
          d.view = 'off';
          d.sel = inView(a.slug, 'off', d.sel) ? d.sel : 'QB';
          d.editId = '';
          d.cmp = null;
          break;
        case 'setTeam': {
          d.cur = a.slug;
          if (d.view === 'home') d.view = 'off';
          if (!inView(a.slug, d.view, d.sel)) d.sel = firstOf(a.slug, d.view);
          d.editId = '';
          d.drawer = null;
          break;
        }
        case 'setView':
          d.view = a.view;
          if (unitOf(meta.order, d.sel) !== a.view) d.sel = firstOf(d.cur, a.view);
          d.editId = '';
          break;
        case 'selectPos':
          d.editId = '';
          d.sel = a.pos;
          d.view = unitOf(meta.order, a.pos);
          d.drawer = 'pos';
          break;
        case 'selectChip':
          d.editId = '';
          d.sel = a.pos;
          break;
        case 'openRoster':
          d.drawer = 'roster';
          break;
        case 'closeDrawer':
          d.drawer = null;
          break;
        case 'edit': {
          const t = mergeTeam(meta, d.teams[d.cur]);
          if (!t.P[a.id]) break;
          const pos = posOf(meta.order, t.S, a.id);
          if (pos) {
            d.sel = pos;
            d.view = unitOf(meta.order, pos);
          }
          d.editId = a.id;
          d.drawer = 'pos';
          break;
        }
        case 'cancelEdit':
          d.editId = '';
          break;
        case 'savePlayer': {
          const merged = mergeTeam(meta, d.teams[d.cur]);
          const t = ensureTeam(d, base);
          if (a.id && merged.P[a.id]) {
            t.P[a.id] = { ...clone(merged.P[a.id]), ...a.data };
          } else {
            const nid = d.cur + '-u' + Math.random().toString(36).slice(2, 10);
            t.P[nid] = { id: nid, s: 0, r: '', st: {}, g: slotGroup(d.sel), ...a.data };
            (t.S[d.sel] = t.S[d.sel] || []).push(nid);
          }
          d.editId = '';
          toast(d, 'Saved ' + a.data.name, false);
          break;
        }
        case 'moveUp':
        case 'moveDown': {
          const list = mergeTeam(meta, d.teams[d.cur]).S[d.sel] || [];
          const i = list.indexOf(a.id);
          const j = a.type === 'moveUp' ? i - 1 : i + 1;
          if (i < 0 || j < 0 || j >= list.length) break;
          const t = ensureTeam(d, base);
          t.S = moveWithin(t.S, d.sel, i, j);
          break;
        }
        case 'drop': {
          const { fromPos, from, toPos, to } = a;
          if (!canDrop(fromPos, toPos)) break;
          if (fromPos === toPos && from === to) break;
          const before = snap(state);
          const t = ensureTeam(d, base);
          const P = mergeTeam(meta, d.teams[d.cur]).P;
          const id = (t.S[fromPos] || [])[from];
          if (!id) break;
          t.S = fromPos === toPos ? moveWithin(t.S, fromPos, from, to) : swapAcross(t.S, fromPos, from, toPos, to);
          toast(d, `${P[id].name} moved to ${depthName(to)} at ${lab(toPos)}`, true, before);
          break;
        }
        case 'restoreSpot': {
          const before = snap(state);
          const t = ensureTeam(d, base);
          t.S[d.sel] = (meta.S[d.sel] || []).slice();
          toast(d, `${lab(d.sel)} restored`, true, before);
          break;
        }
        case 'resetLineup': {
          const before = snap(state);
          delete d.teams[d.cur];
          d.editId = '';
          toast(d, `${meta.n} lineup reset to Ourlads`, true, before);
          break;
        }
        case 'pick':
          d.picks = togglePick(state.picks || {}, a.g, a.slug);
          break;
        case 'clearPicks': {
          const before = snap(state);
          d.picks = {};
          toast(d, 'Bracket cleared', true, before);
          break;
        }
        case 'openCmp':
          d.cmp = { a: a.a, b: a.b, title: a.title };
          break;
        case 'closeCmp':
          d.cmp = null;
          break;
        case 'undo':
          if (state.toast?.undo) {
            d.teams = state.toast.undo.teams;
            d.picks = state.toast.undo.picks;
          }
          d.toast = null;
          break;
        case 'hideToast':
          d.toast = null;
          break;
        default:
          break;
      }
    });
}
