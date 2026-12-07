export const NAMES = {
  LT: 'Left tackle', LG: 'Left guard', C: 'Center', RG: 'Right guard', RT: 'Right tackle', TE: 'Tight end', QB: 'Quarterback', RB: 'Running back',
  'WR-X': 'Wide receiver (X)', 'WR-Z': 'Wide receiver (Z)', 'WR-SL': 'Slot receiver', 'WR-H': 'Slot receiver (H)', 'WR-F': 'Slot receiver (F)',
  DE: 'Defensive end', LDE: 'Left defensive end', RDE: 'Right defensive end', DT: 'Defensive tackle', LDT: 'Left defensive tackle', RDT: 'Right defensive tackle', NT: 'Nose tackle', JACK: 'Jack edge', LEO: 'Leo edge', STUD: 'Stud edge',
  WLB: 'Weakside linebacker', MLB: 'Middle linebacker', MAC: 'Mac linebacker', MONEY: 'Money linebacker', ROVER: 'Rover', MACK: 'Mack linebacker', LOLB: 'Left outside linebacker', ROLB: 'Right outside linebacker',
  LCB: 'Left cornerback', RCB: 'Right cornerback', FCB: 'Field cornerback', BCB: 'Boundary cornerback', SS: 'Strong safety', FS: 'Free safety', BS: 'Boundary safety', NB: 'Nickelback', STAR: 'Star (nickel)', CASH: 'Cash (hybrid safety)',
  PK: 'Kicker', PT: 'Punter', LS: 'Long snapper', KR: 'Kick returner', PR: 'Punt returner',
};

/** Short label for a slot. */
export const lab = (p) => ({ 'WR-SL': 'SLOT', 'WR-X': 'WR X', 'WR-Z': 'WR Z', 'WR-H': 'WR H', 'WR-F': 'WR F', PK: 'K', PT: 'P' }[p] || p);

export const first = (n) => {
  const a = String(n).trim().split(/\s+/);
  return a.length > 1 ? a[0] : '';
};
export const last = (n) => {
  const a = String(n).trim().split(/\s+/);
  return a.slice(1).join(' ') || a[0];
};
export const starStr = (n) => (n ? '★'.repeat(n) + '☆'.repeat(5 - n) : '');
/** Number with thousands separators, leaving decimals alone. */
export const nf = (v) => {
  const n = +v;
  return isNaN(n) || String(v).includes('.') ? v : n.toLocaleString('en-US');
};
/** Class year shown under the OVR, e.g. "RS JR" -> "RJR". */
export const clsShort = (c) => String(c || '').replace('RS ', 'R');
/** National-rank badge color class. */
export const rc = (r) => (!r ? '' : r <= 10 ? 'a' : r <= 25 ? 'b' : r <= 60 ? 'c' : 'd');
/** OVR badge color class. */
export const ovrClass = (o) => (o >= 88 ? '' : o >= 78 ? 'y' : 'g');
export const signed = (v) => (v > 0 ? '+' + v : v < 0 ? '−' + -v : '±0');
