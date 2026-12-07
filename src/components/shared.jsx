import { NUMC } from '../lib/data.js';
import { clsShort, ovrClass } from '../lib/format.js';
import { HON_AB, honorText } from '../lib/rating.js';

/** Team abbreviation badge in team colors. */
export function Mono({ meta, cls }) {
  const ab = meta.ab.replace('BOIS', 'BSU');
  return (
    <b className={`mono ${cls}${ab.length > 3 ? ' l4' : ''}`} style={{ background: meta.c, color: NUMC[meta.slug] || '#fff' }} aria-hidden="true">
      {ab}
    </b>
  );
}

export function Jersey({ num }) {
  return (
    <svg className="jer" viewBox="0 0 120 112" aria-hidden="true">
      <path d="M38 6 L22 12 L4 30 L16 52 L28 44 L28 108 L92 108 L92 44 L104 52 L116 30 L98 12 L82 6 Q60 22 38 6Z" fill="var(--pri)" stroke="var(--sec)" strokeWidth="3" />
      <path d="M38 6 Q60 22 82 6" fill="none" stroke="var(--sec)" strokeWidth="5" />
      <path d="M8 34 L20 47 M112 34 L100 47" stroke="var(--sec)" strokeWidth="5" />
      <text x="60" y="88" textAnchor="middle" fontFamily="Saira Condensed,sans-serif" fontWeight="800" fontSize={String(num).length > 1 ? 46 : 52} fill="var(--sec)" stroke="rgba(0,0,0,.25)" strokeWidth="1">
        {num}
      </text>
    </svg>
  );
}

/** Small OVR badge with class year (bench rows, depth lists, roster). */
export function OvrBadge({ ovr, cls }) {
  return (
    <span className={`badge ${ovrClass(ovr)}`.trim()} data-testid="ovr-badge">
      {ovr}
      <small>{clsShort(cls) || 'OVR'}</small>
    </span>
  );
}

/** All-conference badge for the top-right corner of a card. */
export function HonorBadge({ h }) {
  if (!h) return null;
  const n = ['', '1st', '2nd', '3rd'][h.lvl];
  return (
    <span className={`hb h${h.lvl}`} title={honorText(h)}>
      <b>{n}</b>
      <small>ALL-{HON_AB[h.src]}</small>
    </span>
  );
}
