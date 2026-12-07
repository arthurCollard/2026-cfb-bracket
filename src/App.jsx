import { useEffect, useMemo, useReducer, useRef } from 'react';
import { NUMC } from './lib/data.js';
import { canDrop } from './lib/lineup.js';
import { loadState, saveState } from './lib/storage.js';
import { initState, makeReducer, teamCtx } from './state.js';
import Bracket from './components/Bracket.jsx';
import Compare from './components/Compare.jsx';
import Drawer from './components/Drawer.jsx';
import Tooltip from './components/Tooltip.jsx';
import { Rail, Tabs, OvrBar, Board } from './components/Lineup.jsx';

/** Drag and drop within one position's depth chart (receivers may swap between WR spots). */
function useDragAndDrop(dispatch) {
  useEffect(() => {
    let drag = null;
    const clr = () => document.querySelectorAll('.dover').forEach((x) => x.classList.remove('dover'));
    const parse = (el) => {
      const [pos, i] = el.dataset.drag.split('|');
      return { pos, i: +i };
    };
    const start = (e) => {
      const el = e.target.closest?.('[data-drag]');
      if (!el) return;
      drag = { ...parse(el), el };
      el.classList.add('dragging');
      try {
        e.dataTransfer.effectAllowed = 'move';
        e.dataTransfer.setData('text/plain', drag.pos);
      } catch (_) {
        /* some browsers */
      }
    };
    const over = (e) => {
      if (!drag) return;
      const el = e.target.closest?.('[data-drag]');
      if (el && canDrop(drag.pos, parse(el).pos)) {
        e.preventDefault();
        if (!el.classList.contains('dover')) {
          clr();
          if (el !== drag.el) el.classList.add('dover');
        }
      } else clr();
    };
    const drop = (e) => {
      if (!drag) return;
      const el = e.target.closest?.('[data-drag]');
      clr();
      if (!el) return;
      const to = parse(el);
      if (!canDrop(drag.pos, to.pos)) return;
      e.preventDefault();
      dispatch({ type: 'drop', fromPos: drag.pos, from: drag.i, toPos: to.pos, to: to.i });
    };
    const end = () => {
      if (drag) drag.el.classList.remove('dragging');
      drag = null;
      clr();
    };
    document.addEventListener('dragstart', start);
    document.addEventListener('dragover', over);
    document.addEventListener('drop', drop);
    document.addEventListener('dragend', end);
    return () => {
      document.removeEventListener('dragstart', start);
      document.removeEventListener('dragover', over);
      document.removeEventListener('drop', drop);
      document.removeEventListener('dragend', end);
    };
  }, [dispatch]);
}

export default function App({ base, pct, storage = globalThis.localStorage }) {
  const reducer = useMemo(() => makeReducer(base), [base]);
  const [state, dispatch] = useReducer(reducer, null, () => initState(loadState(base, storage), base));
  const ctx = teamCtx(state, base, pct);
  const home = state.view === 'home';

  useEffect(() => saveState(state, storage), [state.cur, state.view, state.teams, state.picks]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const R = document.documentElement.style;
    R.setProperty('--pri', ctx.meta.c);
    R.setProperty('--sec', NUMC[ctx.slug] || '#ffffff');
  }, [ctx.meta.c, ctx.slug]);

  useEffect(() => {
    document.body.style.overflow = state.cmp ? 'hidden' : '';
  }, [state.cmp]);

  useEffect(() => {
    const key = (e) => {
      if (e.key !== 'Escape') return;
      if (state.cmp) dispatch({ type: 'closeCmp' });
      if (state.drawer) dispatch({ type: 'closeDrawer' });
    };
    document.addEventListener('keydown', key);
    return () => document.removeEventListener('keydown', key);
  }, [state.cmp, state.drawer]);

  const toastTimer = useRef(null);
  useEffect(() => {
    if (!state.toast) return;
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => dispatch({ type: 'hideToast' }), 6000);
    return () => clearTimeout(toastTimer.current);
  }, [state.toastN, state.toast]);

  useEffect(() => {
    window.scrollTo?.(0, 0);
  }, [home, state.cur]);

  useDragAndDrop(dispatch);

  return (
    <>
      <button className="homex" id="homeX" type="button" aria-label="Back to bracket" title="Back to bracket" hidden={home} onClick={() => dispatch({ type: 'home' })}>
        ✕
      </button>
      {home ? <Bracket base={base} picks={state.picks} dispatch={dispatch} /> : null}
      <div className="shell" hidden={home}>
        {!home ? (
          <>
            <Rail base={base} meta={ctx.meta} dispatch={dispatch} />
            <div className="col">
              <Tabs view={state.view} dispatch={dispatch} />
              <OvrBar ctx={ctx} view={state.view} />
              <Board ctx={ctx} view={state.view} sel={state.sel} posOpen={state.drawer === 'pos'} dispatch={dispatch} />
            </div>
          </>
        ) : null}
      </div>
      <div className="hint" style={{ visibility: home ? 'hidden' : undefined }}>
        <span>
          <kbd>Hover</kbd>Player for 2026 stats
        </span>
        <span>
          <kbd>Click</kbd>Card to see depth chart
        </span>
        <span>
          <kbd>Drag</kbd>Reorder a position
        </span>
        <span>
          <kbd>✎</kbd>Edit a player
        </span>
      </div>
      {!home ? <Drawer ctx={ctx} drawer={state.drawer} sel={state.sel} editId={state.editId} dispatch={dispatch} /> : null}
      {state.cmp ? <Compare base={base} teams={state.teams} cmp={state.cmp} dispatch={dispatch} /> : null}
      <Tooltip ctx={ctx} />
      <div className="toast" id="toast" hidden={!state.toast} role="status">
        <span id="tMsg">{state.toast?.msg}</span>
        <button id="tUndo" type="button" hidden={!state.toast?.undo} onClick={() => dispatch({ type: 'undo' })}>
          Undo
        </button>
      </div>
    </>
  );
}
