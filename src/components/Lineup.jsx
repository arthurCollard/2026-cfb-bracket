import { useEffect, useState } from 'react';
import { SEEDS } from '../lib/data.js';
import { NAMES, lab, first, last, starStr, clsShort, rc } from '../lib/format.js';
import { units } from '../lib/lineup.js';
import { ovrOf, honorOf } from '../lib/rating.js';
import { Jersey, OvrBadge, HonorBadge } from './shared.jsx';

function StatRow({ label, ts, k, suf = '', noRank }) {
  const [v, r] = ts[k] || ['', ''];
  return (
    <div className="sr">
      <span>{label}</span>
      <b>
        {v}
        {suf}
      </b>
      {noRank || !r ? (
        <span></span>
      ) : (
        <span className={`rnk ${rc(+r)}`} title="National rank">
          #{r}
        </span>
      )}
    </div>
  );
}

export function TeamStats({ meta }) {
  const ts = meta.ts;
  const to = ts.to?.[0];
  return (
    <div className="box" id="unit" data-testid="team-stats">
      <h3>Team stats</h3>
      <h4>Offense</h4>
      <StatRow label="Points/g" ts={ts} k="ppg" />
      <StatRow label="Yards/g" ts={ts} k="ypg" />
      <StatRow label="Pass yds/g" ts={ts} k="pass" />
      <StatRow label="Rush yds/g" ts={ts} k="rush" />
      <StatRow label="3rd down" ts={ts} k="third" suf="%" noRank />
      <h4>Defense</h4>
      <StatRow label="Points allowed/g" ts={ts} k="papg" />
      <StatRow label="Yards allowed/g" ts={ts} k="yapg" />
      <StatRow label="Pass allowed/g" ts={ts} k="passA" />
      <StatRow label="Rush allowed/g" ts={ts} k="rushA" />
      <StatRow label="Sacks" ts={ts} k="sacks" />
      <StatRow label="Interceptions" ts={ts} k="ints" />
      <div className="sr">
        <span>Turnover margin</span>
        <b>
          {+to > 0 ? '+' : ''}
          {to}
        </b>
        <span></span>
      </div>
      <p className="fn">Badges show national rank among FBS teams (ESPN). Gold: top 10 · pale gold: top 25 · white: top 60 · red: outside the top 60.</p>
    </div>
  );
}

function ResetButton({ dispatch }) {
  const [armed, setArmed] = useState(false);
  useEffect(() => {
    if (!armed) return;
    const t = setTimeout(() => setArmed(false), 4000);
    return () => clearTimeout(t);
  }, [armed]);
  return (
    <button
      className="btn"
      id="bReset"
      type="button"
      onClick={() => {
        if (!armed) return setArmed(true);
        setArmed(false);
        dispatch({ type: 'resetLineup' });
      }}
    >
      {armed ? 'Tap again to reset' : 'Reset Lineup'}
    </button>
  );
}

export function Rail({ base, meta, dispatch }) {
  return (
    <aside className="rail">
      <label className="pick">
        College Football Playoff team
        <select id="teamSel" value={meta.slug} onChange={(e) => dispatch({ type: 'setTeam', slug: e.target.value })}>
          {SEEDS.map((k) => (
            <option value={k} key={k}>
              #{base[k].seed} {base[k].n} ({base[k].rec})
            </option>
          ))}
        </select>
      </label>
      <h1 id="tName">
        {meta.n}
        <small id="tMascot">{meta.m}</small>
      </h1>
      <button className="btn" data-open="roster" onClick={() => dispatch({ type: 'openRoster' })}>
        Full Roster
      </button>
      <ResetButton dispatch={dispatch} key={meta.slug} />
      <TeamStats meta={meta} />
    </aside>
  );
}

export function Tabs({ view, dispatch }) {
  return (
    <nav className="tabs" id="tabs" role="tablist">
      {[
        ['off', 'Offense'],
        ['def', 'Defense'],
        ['st', 'Special Teams'],
      ].map(([v, l]) => (
        <button role="tab" data-view={v} key={v} aria-selected={String(view === v)} onClick={() => dispatch({ type: 'setView', view: v })}>
          {l}
        </button>
      ))}
    </nav>
  );
}

/** Average OVR and star mix of a side's starters (special teams excluded). */
export function sideAvg(ctx, u) {
  const starters = units(ctx.order)[u]
    .flat()
    .map((pos) => ctx.P[(ctx.S[pos] || [])[0]])
    .filter(Boolean);
  const v = starters.map((p) => ovrOf(p, ctx));
  const s = starters.map((p) => p.s).filter((x) => x > 0);
  return {
    n: starters.length,
    avg: v.length ? (v.reduce((a, b) => a + b, 0) / v.length).toFixed(1) : '–',
    stars: s.length ? (s.reduce((a, b) => a + b, 0) / s.length).toFixed(1) : '–',
    five: starters.filter((p) => p.s === 5).length,
    four: starters.filter((p) => p.s === 4).length,
  };
}

export function OvrBar({ ctx, view }) {
  return (
    <div className="ovr" id="ovr">
      {[
        ['off', 'Offense'],
        ['def', 'Defense'],
      ].map(([u, l]) => {
        const a = sideAvg(ctx, u);
        return (
          <div className={view === u ? 'on' : ''} title={`Average OVR of the ${a.n} starters`} key={u} data-testid={`avg-${u}`}>
            <b>{a.avg}</b>
            <span>
              <strong>{l}</strong>
              {a.stars}★ avg · {a.five} five-star · {a.four} four-star
            </span>
          </div>
        );
      })}
    </div>
  );
}

export function Card({ p, pos, ctx, selected, onClick }) {
  return (
    <button className={`card ${selected ? 'sel' : ''}`} draggable data-drag={`${pos}|0`} data-pos={pos} data-tip={p.id} aria-label={`${NAMES[pos] || pos}: ${p.name}`} onClick={onClick}>
      <span className="rt">
        <b>{ovrOf(p, ctx)}</b>
        <small>{clsShort(p.cls) || 'OVR'}</small>
      </span>
      <Jersey num={p.num} />
      <HonorBadge h={honorOf(ctx.slug, p.name)} />
      <span className="plate">
        {p.s ? (
          <span className="stars" aria-label={`${p.s} stars`}>
            {starStr(p.s)}
          </span>
        ) : null}
        <small>{first(p.name)}</small>
        <b>{last(p.name)}</b>
        <i>
          {p.ht}
          {p.wt ? ' · ' + p.wt : ''}
        </i>
      </span>
    </button>
  );
}

export function Board({ ctx, view, sel, posOpen, dispatch }) {
  const rows = units(ctx.order)[view];
  const mx = Math.max(...rows.map((r) => r.length));
  return (
    <main className="board" id="board" aria-live="polite" style={{ '--max': mx }}>
      {rows
        .filter((r) => r.length)
        .map((row, ri) => (
          <div className="row" key={ri}>
            {row.map((pos) => {
              const d = (ctx.S[pos] || []).map((id) => ctx.P[id]).filter(Boolean);
              const p = d[0];
              const on = sel === pos && posOpen;
              return (
                <div className="slot" key={pos} data-slot={pos}>
                  <div className="slab" title={NAMES[pos] || pos}>
                    {lab(pos)}
                  </div>
                  {p ? (
                    <Card p={p} pos={pos} ctx={ctx} selected={on} onClick={() => dispatch({ type: 'selectPos', pos })} />
                  ) : (
                    <button className={`card open ${on ? 'sel' : ''}`} data-pos={pos} onClick={() => dispatch({ type: 'selectPos', pos })}>
                      <span>Add {lab(pos)}</span>
                    </button>
                  )}
                  <div className="bk">
                    {d.slice(1, 3).map((b, bi) => (
                      <button className="bkr" draggable data-drag={`${pos}|${bi + 1}`} data-act="edit" data-id={b.id} data-tip={b.id} key={b.id} onClick={() => dispatch({ type: 'edit', id: b.id })}>
                        <span>
                          <small>{first(b.name)}</small>
                          <b>{last(b.name)}</b>
                        </span>
                        <OvrBadge ovr={ovrOf(b, ctx)} cls={b.cls} />
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        ))}
      <p className="src">Depth chart from Ourlads, rosters and 2026 stats from ESPN, star ratings from 247Sports (December 6, 2026). Hover a player to see his stats.</p>
    </main>
  );
}
