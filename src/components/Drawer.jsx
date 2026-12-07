import { useEffect, useRef, useState } from 'react';
import { CLS } from '../lib/data.js';
import { NAMES, lab } from '../lib/format.js';
import { units, unitOf, posOf } from '../lib/lineup.js';
import { ovrOf } from '../lib/rating.js';
import { statLine } from '../lib/stats.js';
import { OvrBadge } from './shared.jsx';

/** Validate the edit form. Returns an error message or ''. */
export function validatePlayer({ name, num, ovr }) {
  if (!name.trim()) return 'Add a name first.';
  if (num !== '' && !(+num >= 0 && +num <= 99)) return 'Numbers run 0 to 99.';
  if (ovr !== '' && !(+ovr >= 40 && +ovr <= 99)) return 'OVR runs 40 to 99.';
  return '';
}

function EditForm({ player, dispatch }) {
  const init = () => ({
    name: player.name || '',
    num: player.num ?? '',
    cls: CLS.includes(player.cls) ? player.cls : 'FR',
    ht: player.ht || '',
    wt: player.wt || '',
    ovr: player.ovr || '',
  });
  const [f, setF] = useState(init);
  const [err, setErr] = useState('');
  const nameRef = useRef(null);
  const formRef = useRef(null);
  useEffect(() => {
    setF(init());
    setErr('');
    formRef.current?.scrollIntoView?.({ block: 'nearest' });
    nameRef.current?.focus({ preventScroll: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [player.id]);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const submit = (e) => {
    e.preventDefault();
    const v = { name: f.name.trim(), num: String(f.num).trim(), ovr: String(f.ovr).trim() };
    const msg = validatePlayer(v);
    if (msg) return setErr(msg);
    dispatch({
      type: 'savePlayer',
      id: player.id,
      data: { name: v.name, num: v.num || '0', cls: f.cls, ht: f.ht.trim(), wt: String(f.wt).trim(), ovr: v.ovr ? String(Math.round(+v.ovr)) : '' },
    });
  };
  return (
    <form className="form" id="pForm" noValidate onSubmit={submit} ref={formRef}>
      <h3 id="fTitle">Edit {player.name}</h3>
      <label className="c6">
        Name
        <input id="fName" autoComplete="off" placeholder="First Last" value={f.name} onChange={set('name')} ref={nameRef} />
      </label>
      <label className="c2">
        Number
        <input id="fNum" type="number" min="0" max="99" inputMode="numeric" value={f.num} onChange={set('num')} />
      </label>
      <label className="c2">
        Class
        <select id="fCls" value={f.cls} onChange={set('cls')}>
          {CLS.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
      </label>
      <label className="c2">
        Height
        <input id="fHt" placeholder={'6\'2"'} value={f.ht} onChange={set('ht')} />
      </label>
      <label className="c2">
        Weight
        <input id="fWt" type="number" min="120" max="420" inputMode="numeric" value={f.wt} onChange={set('wt')} />
      </label>
      <label className="c2">
        Your OVR
        <input id="fOvr" type="number" min="40" max="99" inputMode="numeric" value={f.ovr} onChange={set('ovr')} />
      </label>
      <p className="err" id="fErr">
        {err}
      </p>
      <div className="act">
        <button className="btn go" type="submit" id="fSave">
          Save changes
        </button>
        <button className="btn" type="button" id="fCancel" onClick={() => dispatch({ type: 'cancelEdit' })}>
          Cancel edit
        </button>
      </div>
    </form>
  );
}

function PositionPane({ ctx, sel, editId, dispatch }) {
  const list = (ctx.S[sel] || []).map((id) => ctx.P[id]).filter(Boolean);
  const u = unitOf(ctx.order, sel);
  const editing = editId && ctx.P[editId];
  return (
    <section data-pane="pos">
      <div className="dh">
        <div>
          <h2 id="pTitle">{NAMES[sel] || sel}</h2>
          <p id="pSub">
            {lab(sel)} · {list.length} on the depth chart · top player starts
          </p>
        </div>
        <button className="x" data-close aria-label="Close" onClick={() => dispatch({ type: 'closeDrawer' })}>
          ✕
        </button>
      </div>
      <div className="chips" id="chips">
        {units(ctx.order)[u]
          .flat()
          .map((x) => (
            <button type="button" data-sel={x} className={x === sel ? 'on' : ''} key={x} onClick={() => dispatch({ type: 'selectChip', pos: x })}>
              {lab(x)}
            </button>
          ))}
      </div>
      <div id="depth">
        {list.length ? (
          <ol className="depth">
            {list.map((x, k) => {
              const sl = statLine(x, posOf(ctx.order, ctx.S, x.id));
              return (
                <li className={k ? '' : 'st'} draggable data-drag={`${sel}|${k}`} key={x.id}>
                  <span className="rk">{k + 1}</span>
                  <span className="pn" data-tip={x.id}>
                    <b>{x.name}</b>
                    <small>
                      #{x.num} · {x.cls}
                      {x.ht ? ' · ' + x.ht : ''}
                      {x.wt ? ` · ${x.wt} lb` : ''}
                    </small>
                    {sl ? <small className="sl">2026: {sl}</small> : null}
                  </span>
                  <OvrBadge ovr={ovrOf(x, ctx)} cls={x.cls} />
                  <span className="acts">
                    <button type="button" data-act="up" data-id={x.id} aria-label="Move up" disabled={!k} onClick={() => dispatch({ type: 'moveUp', id: x.id })}>
                      ↑
                    </button>
                    <button type="button" data-act="down" data-id={x.id} aria-label="Move down" disabled={k >= list.length - 1} onClick={() => dispatch({ type: 'moveDown', id: x.id })}>
                      ↓
                    </button>
                    <button type="button" data-act="edit" data-id={x.id} aria-label="Edit" onClick={() => dispatch({ type: 'edit', id: x.id })}>
                      ✎
                    </button>
                  </span>
                </li>
              );
            })}
          </ol>
        ) : (
          <p className="note">Nobody listed here yet.</p>
        )}
      </div>
      <button className="btn rspot" id="rSpot" type="button" onClick={() => dispatch({ type: 'restoreSpot' })}>
        Restore this spot to the Ourlads depth chart
      </button>
      {editing ? <EditForm player={editing} dispatch={dispatch} /> : null}
    </section>
  );
}

const FILTERS = [
  ['all', 'All units'],
  ['off', 'Offense'],
  ['def', 'Defense'],
  ['st', 'Special teams'],
  ['bench', 'Not on depth chart'],
];

/** Roster rows after search + unit filter, sorted depth-chart players first, then by number. */
export function rosterRows(ctx, q, f) {
  const U = units(ctx.order);
  const where = {};
  ctx.order.forEach((pos) => (ctx.S[pos] || []).forEach((id, i) => (where[id] = where[id] || []).push(lab(pos) + (i + 1))));
  const inUnit = (id) => f === 'all' || (f === 'bench' ? !where[id] : U[f].flat().some((pos) => (ctx.S[pos] || []).includes(id)));
  const qq = q.trim().toLowerCase();
  const rows = Object.values(ctx.P).filter((p) => inUnit(p.id) && (!qq || p.name.toLowerCase().includes(qq) || String(p.num) === qq));
  rows.sort((a, b) => !!where[b.id] - !!where[a.id] || (+a.num || 0) - (+b.num || 0));
  return { rows, where };
}

function RosterPane({ ctx, dispatch }) {
  const [q, setQ] = useState('');
  const [f, setF] = useState('all');
  const { rows, where } = rosterRows(ctx, q, f);
  return (
    <section data-pane="roster">
      <div className="dh">
        <div>
          <h2>Full Roster</h2>
          <p id="rCount">
            {rows.length} of {Object.keys(ctx.P).length} players · {Object.keys(where).length} on the depth chart
          </p>
        </div>
        <button className="x" data-close aria-label="Close" onClick={() => dispatch({ type: 'closeDrawer' })}>
          ✕
        </button>
      </div>
      <div className="g2">
        <input id="rq" type="search" placeholder="Search name or #" aria-label="Search roster" value={q} onChange={(e) => setQ(e.target.value)} />
        <select id="rf" aria-label="Filter" value={f} onChange={(e) => setF(e.target.value)}>
          {FILTERS.map(([v, l]) => (
            <option value={v} key={v}>
              {l}
            </option>
          ))}
        </select>
      </div>
      <div className="rl" id="rl">
        {rows.length ? (
          rows.map((p) => {
            const w = where[p.id] || [];
            return (
              <button type="button" data-act="edit" data-id={p.id} data-tip={p.id} key={p.id} onClick={() => dispatch({ type: 'edit', id: p.id })}>
                <span className="n">{p.num}</span>
                <span className="p">{(w.length ? w : [p.ep || '—'])[0]}</span>
                <span>
                  <b>{p.name}</b>
                  <br />
                  <small>
                    {p.cls} · {p.ht}
                    {p.wt ? ' · ' + p.wt + ' lb' : ''}
                    {w.length > 1 ? ' · also ' + w.slice(1).join(', ') : ''}
                    {w.length ? '' : ' · not on depth chart'}
                  </small>
                </span>
                <OvrBadge ovr={ovrOf(p, ctx)} cls={p.cls} />
              </button>
            );
          })
        ) : (
          <p className="note">No players match.</p>
        )}
      </div>
    </section>
  );
}

export default function Drawer({ ctx, drawer, sel, editId, dispatch }) {
  return (
    <aside className={`drawer ${drawer ? 'on' : ''}`} id="drawer" aria-label="Editor" data-testid="drawer">
      {drawer === 'roster' ? <RosterPane ctx={ctx} dispatch={dispatch} key={ctx.slug} /> : <PositionPane ctx={ctx} sel={sel} editId={editId} dispatch={dispatch} />}
    </aside>
  );
}
