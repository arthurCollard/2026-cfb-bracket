import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { lab, starStr, nf, signed } from '../lib/format.js';
import { posOf } from '../lib/lineup.js';
import { rate, ovrOf, honorText } from '../lib/rating.js';
import { SDEF, statKeys } from '../lib/stats.js';

export function TipContent({ p, ctx }) {
  const pos = posOf(ctx.order, ctx.S, p.id);
  const s = p.st || {};
  const ks = statKeys(p, pos);
  const R = rate(p, ctx);
  const o = ovrOf(p, ctx);
  const parts = [[Math.round(R.talent), 'Talent ' + Math.round(R.tw * 100) + '%']]
    .concat(R.prod != null ? [[Math.round(R.prod), 'Production ' + Math.round(R.pw * 100) + '%']] : [])
    .concat([
      [signed(R.role), 'Depth role'],
      [signed(R.exp), 'Experience'],
    ]);
  return (
    <>
      <h4>{p.name}</h4>
      <div className="meta">
        #{p.num} · {lab(pos) || p.ep || '—'} · {p.cls}
        {p.ht ? ' · ' + p.ht : ''}
        {p.wt ? ' · ' + p.wt + ' lb' : ''}
      </div>
      <div className="ovrline">
        <b>{o}</b>
        <span>OVR{p.ovr ? ' · set by you' : ''}</span>
      </div>
      {p.s ? (
        <div>
          <span className="stars">{starStr(p.s)}</span>
          <span className="rk">247 rating {p.r}</span>
        </div>
      ) : (
        <div className="meta">No 247 star rating listed</div>
      )}
      <div className="tg">
        {parts.map(([v, l]) => (
          <div key={l}>
            <b>{v}</b>
            <small>{l}</small>
          </div>
        ))}
      </div>
      {R.h ? <p className="hon">{honorText(R.h)}</p> : null}
      {ks.length ? (
        ks.map((k) => (
          <div key={k} style={{ display: 'contents' }}>
            <h5>2026 {SDEF[k][0]}</h5>
            <div className="tg">
              {s[k].split(' ').map((v, i) => (
                <div key={i}>
                  <b>{nf(v)}</b>
                  <small>{SDEF[k][1][i]}</small>
                </div>
              ))}
            </div>
          </div>
        ))
      ) : (
        <p className="none">No 2026 stats recorded yet.</p>
      )}
    </>
  );
}

/** Player hover card: follows any element with data-tip="<playerId>". */
export default function Tooltip({ ctx }) {
  const [tip, setTip] = useState(null); // { id, rect }
  const ref = useRef(null);
  const forEl = useRef(null);
  useEffect(() => {
    const canHover = window.matchMedia?.('(hover:hover)').matches ?? true;
    const show = (el) => {
      forEl.current = el;
      setTip({ id: el.dataset.tip, rect: el.getBoundingClientRect() });
    };
    const hide = () => {
      forEl.current = null;
      setTip(null);
    };
    const over = (e) => {
      if (!canHover) return;
      const el = e.target.closest?.('[data-tip]');
      if (el && el !== forEl.current) show(el);
      else if (!el && forEl.current) hide();
    };
    const focus = (e) => {
      const el = e.target.closest?.('[data-tip]');
      if (el) show(el);
      else hide();
    };
    document.addEventListener('mouseover', over);
    document.addEventListener('focusin', focus);
    document.addEventListener('scroll', hide, true);
    document.addEventListener('click', hide, true);
    document.addEventListener('dragstart', hide, true);
    return () => {
      document.removeEventListener('mouseover', over);
      document.removeEventListener('focusin', focus);
      document.removeEventListener('scroll', hide, true);
      document.removeEventListener('click', hide, true);
      document.removeEventListener('dragstart', hide, true);
    };
  }, []);
  const p = tip && ctx.P[tip.id];
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || !tip) return;
    const b = tip.rect;
    const w = el.offsetWidth, h = el.offsetHeight, vw = window.innerWidth, vh = window.innerHeight;
    let x = b.right + 10, y = b.top;
    if (x + w > vw - 8) x = b.left - w - 10;
    if (x < 8) {
      x = Math.max(8, Math.min(vw - w - 8, b.left));
      y = b.bottom + 8;
    }
    if (y + h > vh - 8) y = Math.max(8, vh - h - 8);
    el.style.left = x + 'px';
    el.style.top = y + 'px';
  });
  return (
    <div className="tip" id="tip" role="tooltip" hidden={!p} ref={ref} data-testid="tooltip">
      {p ? <TipContent p={p} ctx={ctx} /> : null}
    </div>
  );
}
