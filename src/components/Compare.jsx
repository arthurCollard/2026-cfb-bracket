import { useEffect, useRef } from 'react';
import { compareTeams, leaders } from '../lib/stats.js';
import { rc } from '../lib/format.js';
import { mergeTeam } from '../lib/storage.js';
import { Mono } from './shared.jsx';

function Side({ base, slug, cls, dispatch }) {
  if (!slug)
    return (
      <div className={`side ${cls}`}>
        <i className="sw" style={{ background: '#333' }}></i>
        <div>
          <h2>TBD</h2>
          <small>Pick the earlier winner</small>
        </div>
      </div>
    );
  const m = base[slug];
  return (
    <div className={`side ${cls}`}>
      <Mono meta={m} cls="big" />
      <div>
        <h2>{m.n}</h2>
        <small>
          #{m.seed} seed · {m.rec} · {m.m}
        </small>
        <button className="open" data-team={slug} onClick={() => dispatch({ type: 'openLineup', slug })}>
          Open lineup ›
        </button>
      </div>
    </div>
  );
}

export default function Compare({ base, teams, cmp, dispatch }) {
  const closeRef = useRef(null);
  useEffect(() => {
    closeRef.current?.focus();
  }, [cmp]);
  const { a, b, title } = cmp;
  let body;
  if (a && b) {
    const rows = compareTeams(base[a].ts, base[b].ts);
    const la = leaders(mergeTeam(base[a], teams[a]).P);
    const lb = leaders(mergeTeam(base[b], teams[b]).P);
    const box = (z, key) =>
      z[1] ? (
        <div key={key}>
          <em>{z[0]}</em>
          <b>{z[1].name}</b>
          <small>{z[2]}</small>
        </div>
      ) : (
        <div key={key}>
          <em>{z[0]}</em>
          <small>No stats</small>
        </div>
      );
    body = (
      <div className="ct">
        {rows.map((r, i) =>
          r.heading ? (
            <h3 key={i}>{r.heading}</h3>
          ) : (
            <div className="cr" key={i} data-stat={r.key}>
              {['a', 'b'].map((s) => {
                const c = r[s];
                const cell = (
                  <div className={`${s} ${r.best === s ? 'best' : ''}`} key={s}>
                    <span className="bar">
                      <i style={{ width: c.width + '%' }}></i>
                    </span>
                    {c.text}
                    {c.rank ? <span className={`rnk ${rc(+c.rank)}`}>#{c.rank}</span> : null}
                  </div>
                );
                return s === 'a' ? [cell, <div className="l" key="l">{r.label}</div>] : cell;
              })}
            </div>
          ),
        )}
        <h3>Statistical leaders</h3>
        <div className="kp">
          {la.flatMap((x, i) => [box(x, 'a' + i), box(lb[i], 'b' + i)])}
        </div>
      </div>
    );
  } else {
    body = <p className="tbdn">This matchup isn't set yet. Pick winners in the earlier rounds and both teams will show up here side by side.</p>;
  }
  return (
    <section className="cmp" id="cmp" aria-modal="true" role="dialog" data-testid="compare">
      <button className="x2" data-x aria-label="Close comparison" ref={closeRef} onClick={() => dispatch({ type: 'closeCmp' })}>
        ✕
      </button>
      <p className="ttl">{title}</p>
      <div className="vs">
        <Side base={base} slug={a} cls="a" dispatch={dispatch} />
        <div className="v">VS</div>
        <Side base={base} slug={b} cls="b" dispatch={dispatch} />
      </div>
      {body}
      <p className="bnote" style={{ textAlign: 'center' }}>
        Team stats and national ranks from ESPN · gold value is the better of the two · leaders from 2026 player stats.
      </p>
    </section>
  );
}
