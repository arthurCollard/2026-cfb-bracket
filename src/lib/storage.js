// Saved state stays compatible with the original single-file site (same key and shape):
// { cur, view, teams: { slug: { P, S } }, picks, homeSet }
export const KEY = 'cfb-cfp-2026-v1';

export function loadState(base, storage = globalThis.localStorage) {
  let st;
  try {
    st = JSON.parse(storage.getItem(KEY));
  } catch (e) {
    st = null;
  }
  if (!st || !st.teams) st = { cur: 'georgia', view: 'home', teams: {} };
  if (!st.homeSet) {
    st.view = 'home';
    st.homeSet = 1;
  }
  if (!base[st.cur]) st.cur = 'georgia';
  if (!['home', 'off', 'def', 'st'].includes(st.view)) st.view = 'home';
  st.picks = st.picks || {};
  return { cur: st.cur, view: st.view, teams: st.teams, picks: st.picks, homeSet: 1 };
}

export function saveState(st, storage = globalThis.localStorage) {
  try {
    storage.setItem(KEY, JSON.stringify({ cur: st.cur, view: st.view, teams: st.teams, picks: st.picks, homeSet: 1 }));
  } catch (e) {
    /* storage full or blocked */
  }
}

/** A team's current roster and depth chart: saved edits layered over the base data. */
export function mergeTeam(base, saved) {
  if (!saved) return { P: base.P, S: base.S };
  return { P: { ...base.P, ...(saved.P || {}) }, S: { ...base.S, ...(saved.S || {}) } };
}
