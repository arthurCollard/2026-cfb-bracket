import { buildBracket } from '../lib/bracket.js';
import { Mono } from './shared.jsx';

function TeamRow({ base, slug, g, picks, dispatch }) {
  if (!slug)
    return (
      <div className="tr tbd">
        <span className="sd"></span>
        <span className="nm">Winner advances</span>
      </div>
    );
  const m = base[slug];
  const w = picks[g];
  return (
    <div className={`tr ${w ? (w === slug ? 'win' : 'lose') : ''}`} data-testid={`row-${g}-${slug}`}>
      <span className="sd">{m.seed}</span>
      <button className="nm" data-pick={`${g}|${slug}`} title={`Pick ${m.n} to advance`} onClick={() => dispatch({ type: 'pick', g, slug })}>
        <Mono meta={m} cls="tb" />
        <span>
          {m.n}
          <small>{m.rec}</small>
        </span>
      </button>
      <span className="ppg" title="Points per game, national rank">
        {m.ts.ppg[0]} ppg
      </span>
    </div>
  );
}

export default function Bracket({ base, picks, dispatch }) {
  const rounds = buildBracket(picks);
  const champ = picks.c;
  return (
    <section className="brk" id="brk" data-testid="bracket">
      <div className="bhead">
        <h1>2026–27 College Football Playoff</h1>
        <button className="breset" id="bClearPicks" type="button" disabled={!Object.keys(picks).length} onClick={() => dispatch({ type: 'clearPicks' })}>
          Reset bracket
        </button>
      </div>
      <p className="lede">Click a team to pick it to advance. Click the top of a game to compare both teams and open their lineups. Seeds 1–4 have first-round byes; seeds 5–8 host on campus.</p>
      <div className="bwrap">
        <div className="bgrid" id="bgrid">
          {rounds.map((games, ri) => (
            <div className={`rnd ${ri === 0 ? 'fr' : ''}`} key={ri}>
              <div className="g">
                {games.map((gm) => (
                  <div className="mu" key={gm.id} data-game={gm.id}>
                    <button className="when" data-mu={`${gm.top}|${gm.bottom}`} title="Compare these teams" onClick={() => dispatch({ type: 'openCmp', a: gm.top, b: gm.bottom, title: gm.title })}>
                      {gm.title}
                    </button>
                    <TeamRow base={base} slug={gm.top} g={gm.id} picks={picks} dispatch={dispatch} />
                    <TeamRow base={base} slug={gm.bottom} g={gm.id} picks={picks} dispatch={dispatch} />
                  </div>
                ))}
                {ri === 3 && champ ? (
                  <div className="champ" data-testid="champion">
                    National champion<b>{base[champ].n}</b>
                  </div>
                ) : null}
              </div>
            </div>
          ))}
        </div>
      </div>
      <p className="bnote">Seeds and first-round schedule: NCAA.com, Dec. 6, 2026. Quarterfinals are Dec. 30 and Jan. 1; the title game is Jan. 25 in Las Vegas. Your picks save in this browser.</p>
    </section>
  );
}
