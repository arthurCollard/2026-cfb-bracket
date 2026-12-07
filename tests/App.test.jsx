import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, within, act } from '@testing-library/react';
import App from '../src/App.jsx';
import { KEY } from '../src/lib/storage.js';
import { BASE, PCT, memStorage } from './helpers.js';

const setup = (saved) => {
  const storage = memStorage(saved ? { [KEY]: JSON.stringify({ homeSet: 1, teams: {}, picks: {}, cur: 'georgia', view: 'home', ...saved }) } : {});
  const utils = render(<App base={BASE} pct={PCT} storage={storage} />);
  return { ...utils, storage, saved: () => JSON.parse(storage.getItem(KEY)) };
};
const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => [...document.querySelectorAll(sel)];
const card = (pos) => $(`.card[data-pos="${pos}"]`);

describe('bracket screen', () => {
  it('opens on the bracket with all first-round games', () => {
    setup();
    expect(screen.getByRole('heading', { name: /2026–27 College Football Playoff/ })).toBeInTheDocument();
    expect($$('.mu')).toHaveLength(4 + 4 + 2 + 1);
    expect(screen.getByText('First round · Dec. 18 · 8 p.m. ET · ESPN')).toBeInTheDocument();
    expect(screen.getByText('Rose Bowl · Jan. 1 · 8 p.m. ET · ESPN')).toBeInTheDocument();
    expect($('#homeX')).not.toBeVisible();
    expect($('#bClearPicks')).toBeDisabled();
  });

  it('picks winners through to a champion and resets with undo', () => {
    const { saved } = setup();
    const pick = (g, slug) => fireEvent.click($(`[data-pick="${g}|${slug}"]`));
    pick('f0', 'texas');
    expect($('[data-testid="row-f0-texas"]')).toHaveClass('win');
    expect($('[data-testid="row-f0-boise-state"]')).toHaveClass('lose');
    pick('q0', 'texas');
    pick('q1', 'georgia');
    pick('s0', 'georgia');
    pick('f2', 'tennessee');
    pick('q2', 'notre-dame');
    pick('q3', 'utah');
    pick('s1', 'utah');
    pick('c', 'utah');
    expect(screen.getByTestId('champion')).toHaveTextContent('National championUtah');
    expect(saved().picks.c).toBe('utah');

    fireEvent.click($('#bClearPicks'));
    expect(screen.queryByTestId('champion')).toBeNull();
    expect(screen.getByText('Bracket cleared')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Undo' }));
    expect(screen.getByTestId('champion')).toHaveTextContent('Utah');
  });

  it('changing an earlier pick removes the old team from later rounds', () => {
    setup();
    fireEvent.click($('[data-pick="f0|texas"]'));
    fireEvent.click($('[data-pick="q0|texas"]'));
    fireEvent.click($('[data-pick="f0|boise-state"]'));
    expect($('[data-pick="q0|boise-state"]')).toBeInTheDocument();
    expect($('[data-pick="s0|texas"]')).toBeNull();
  });

  it('compares two teams side by side and opens a lineup', () => {
    setup();
    fireEvent.click(screen.getByText('First round · Dec. 19 · 3:30 p.m. ET · TNT/TBS'));
    const dlg = screen.getByRole('dialog');
    expect(within(dlg).getByRole('heading', { name: 'Texas' })).toBeInTheDocument();
    expect(within(dlg).getByRole('heading', { name: 'Boise State' })).toBeInTheDocument();
    expect(within(dlg).getByText('Points per game')).toBeInTheDocument();
    expect(within(dlg).getByText('Statistical leaders')).toBeInTheDocument();
    expect(dlg.querySelectorAll('.cr .best').length).toBeGreaterThan(5);
    fireEvent.click(within(dlg).getAllByRole('button', { name: /Open lineup/ })[1]);
    expect(screen.queryByRole('dialog')).toBeNull();
    expect($('#tName')).toHaveTextContent('Texas');
  });

  it('shows a TBD comparison for unset games and closes on Escape', () => {
    setup();
    fireEvent.click(screen.getByText(/^Orange Bowl/));
    expect(screen.getByText(/This matchup isn't set yet/)).toBeInTheDocument();
    expect(document.body.style.overflow).toBe('hidden');
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(document.body.style.overflow).toBe('');
  });
});

describe('lineup screen', () => {
  const lineup = (over) => setup({ view: 'off', ...over });

  it('shows Georgia’s offense with OVR, year and honors', () => {
    lineup();
    expect($('#tName')).toHaveTextContent('GeorgiaBulldogs');
    expect($$('#board .slot')).toHaveLength(11);
    const qb = card('QB');
    expect(qb).toHaveAccessibleName('Quarterback: Gunner Stockton');
    expect(qb.querySelector('.rt b').textContent).toMatch(/^\d{2}$/);
    expect(qb.querySelector('.rt small')).toHaveTextContent('RSR');
    expect(qb.querySelector('.hb')).toHaveTextContent('1stALL-SEC');
    expect(card('LT').querySelector('.hb')).toHaveTextContent('1stALL-SEC');
    expect(screen.getByTestId('avg-off')).toHaveClass('on');
    expect(screen.getByTestId('team-stats')).toHaveTextContent('Points/g');
  });

  it('switches tabs between offense, defense and special teams', () => {
    lineup();
    fireEvent.click(screen.getByRole('tab', { name: 'Defense' }));
    expect(screen.getByRole('tab', { name: 'Defense' })).toHaveAttribute('aria-selected', 'true');
    expect(card('MONEY').querySelector('.plate')).toHaveTextContent('Cole');
    expect(screen.getByTestId('avg-def')).toHaveClass('on');
    fireEvent.click(screen.getByRole('tab', { name: 'Special Teams' }));
    expect(['LS', 'PK', 'PT', 'KR', 'PR'].every((p) => card(p))).toBe(true);
  });

  it('switches teams from the picker', () => {
    lineup();
    fireEvent.change($('#teamSel'), { target: { value: 'miami' } });
    expect($('#tName')).toHaveTextContent('MiamiHurricanes');
    expect(card('QB')).toHaveAccessibleName(/Darian Mensah/);
    expect(document.documentElement.style.getPropertyValue('--pri')).toBe(BASE.miami.c);
  });

  it('goes back to the bracket with the ✕', () => {
    lineup();
    fireEvent.click(screen.getByRole('button', { name: 'Back to bracket' }));
    expect(screen.getByTestId('bracket')).toBeInTheDocument();
  });

  it('opens the depth chart for a slot and reorders with arrows', () => {
    lineup();
    fireEvent.click(card('QB'));
    expect($('#drawer')).toHaveClass('on');
    expect(card('QB')).toHaveClass('sel');
    expect($('#pTitle')).toHaveTextContent('Quarterback');
    const names = () => $$('#depth li .pn b').map((b) => b.textContent);
    const [a, b] = names();
    expect($$('#depth [aria-label="Move up"]')[0]).toBeDisabled();
    fireEvent.click($$('#depth [aria-label="Move down"]')[0]);
    expect(names().slice(0, 2)).toEqual([b, a]);
    expect(card('QB')).toHaveAccessibleName(`Quarterback: ${b}`);
    fireEvent.click($('[data-sel="RB"]'));
    expect($('#pTitle')).toHaveTextContent('Running back');
    fireEvent.keyDown(document, { key: 'Escape' });
    expect($('#drawer')).not.toHaveClass('on');
  });

  it('restores a slot to Ourlads with undo', () => {
    lineup();
    fireEvent.click(card('QB'));
    const first = $$('#depth li .pn b')[0].textContent;
    fireEvent.click($$('#depth [aria-label="Move down"]')[0]);
    fireEvent.click(screen.getByRole('button', { name: /Restore this spot/ }));
    expect($$('#depth li .pn b')[0]).toHaveTextContent(first);
    expect(screen.getByText('QB restored')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Undo' }));
    expect($$('#depth li .pn b')[0]).not.toHaveTextContent(first);
  });

  it('edits a player, validates input, and uses a custom OVR', () => {
    lineup();
    fireEvent.click(card('QB'));
    fireEvent.click($$('#depth [aria-label="Edit"]')[0]);
    expect($('#fTitle')).toHaveTextContent('Edit Gunner Stockton');
    fireEvent.change($('#fName'), { target: { value: ' ' } });
    fireEvent.click($('#fSave'));
    expect($('#fErr')).toHaveTextContent('Add a name first.');
    fireEvent.change($('#fName'), { target: { value: 'Test Player' } });
    fireEvent.change($('#fNum'), { target: { value: '120' } });
    fireEvent.click($('#fSave'));
    expect($('#fErr')).toHaveTextContent('Numbers run 0 to 99.');
    fireEvent.change($('#fNum'), { target: { value: '7' } });
    fireEvent.change($('#fOvr'), { target: { value: '20' } });
    fireEvent.click($('#fSave'));
    expect($('#fErr')).toHaveTextContent('OVR runs 40 to 99.');
    fireEvent.change($('#fOvr'), { target: { value: '61' } });
    fireEvent.click($('#fSave'));
    expect($('#pForm')).toBeNull();
    expect(screen.getByText('Saved Test Player')).toBeInTheDocument();
    expect(card('QB')).toHaveAccessibleName('Quarterback: Test Player');
    expect(card('QB').querySelector('.rt b')).toHaveTextContent('61');
  });

  it('cancels an edit', () => {
    lineup();
    fireEvent.click(card('QB'));
    fireEvent.click($$('#depth [aria-label="Edit"]')[0]);
    fireEvent.click(screen.getByRole('button', { name: 'Cancel edit' }));
    expect($('#pForm')).toBeNull();
  });

  it('clicking a backup on the board opens his edit form', () => {
    lineup();
    const bk = $('.slot[data-slot="QB"] .bkr');
    fireEvent.click(bk);
    expect($('#fTitle').textContent).toMatch(/^Edit /);
    expect($('#pTitle')).toHaveTextContent('Quarterback');
  });

  it('searches and filters the full roster', () => {
    lineup();
    fireEvent.click(screen.getByRole('button', { name: 'Full Roster' }));
    const total = Object.keys(BASE.georgia.P).length;
    expect($('#rCount').textContent).toMatch(new RegExp(`^${total} of ${total} players`));
    fireEvent.change(screen.getByRole('searchbox', { name: 'Search roster' }), { target: { value: 'stockton' } });
    expect($$('#rl > button')).toHaveLength(1);
    expect($('#rl')).toHaveTextContent('Gunner Stockton');
    fireEvent.change(screen.getByRole('searchbox'), { target: { value: '' } });
    fireEvent.change(screen.getByRole('combobox', { name: 'Filter' }), { target: { value: 'bench' } });
    expect($$('#rl > button').every((b) => b.textContent.includes('not on depth chart'))).toBe(true);
    fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'zzzz' } });
    expect(screen.getByText('No players match.')).toBeInTheDocument();
  });

  it('needs two taps to reset the lineup', () => {
    vi.useFakeTimers();
    try {
      lineup();
      fireEvent.click(card('QB'));
      fireEvent.click($$('#depth [aria-label="Move down"]')[0]);
      const changed = card('QB').getAttribute('aria-label');
      fireEvent.click($('#bReset'));
      expect($('#bReset')).toHaveTextContent('Tap again to reset');
      expect(card('QB').getAttribute('aria-label')).toBe(changed);
      fireEvent.click($('#bReset'));
      expect(card('QB')).toHaveAccessibleName('Quarterback: Gunner Stockton');
      expect(screen.getByText('Georgia lineup reset to Ourlads')).toBeInTheDocument();
      fireEvent.click($('#bReset'));
      act(() => vi.advanceTimersByTime(4100));
      expect($('#bReset')).toHaveTextContent('Reset Lineup');
      act(() => vi.advanceTimersByTime(6100));
      expect($('#toast')).not.toBeVisible();
    } finally {
      vi.useRealTimers();
    }
  });

  it('drags a backup to starter and only within a position', () => {
    lineup();
    const dt = { setData() {}, effectAllowed: '' };
    const backup = $('.slot[data-slot="QB"] .bkr');
    const name = backup.querySelector('b').textContent;
    fireEvent.dragStart(backup, { dataTransfer: dt });
    fireEvent.dragOver(card('QB'), { dataTransfer: dt });
    fireEvent.drop(card('QB'), { dataTransfer: dt });
    fireEvent.dragEnd(backup);
    expect(card('QB').querySelector('.plate b')).toHaveTextContent(name);
    expect(screen.getByText(/moved to starter at QB/)).toBeInTheDocument();

    const rb = card('RB').getAttribute('aria-label');
    fireEvent.dragStart(card('QB'), { dataTransfer: dt });
    fireEvent.drop(card('RB'), { dataTransfer: dt });
    fireEvent.dragEnd(card('QB'));
    expect(card('RB').getAttribute('aria-label')).toBe(rb);
  });

  it('lets receivers swap between WR spots', () => {
    lineup();
    const dt = { setData() {}, effectAllowed: '' };
    const x = card('WR-X').getAttribute('aria-label').split(': ')[1];
    const z = card('WR-Z').getAttribute('aria-label').split(': ')[1];
    fireEvent.dragStart(card('WR-X'), { dataTransfer: dt });
    fireEvent.drop(card('WR-Z'), { dataTransfer: dt });
    expect(card('WR-Z')).toHaveAccessibleName(`Wide receiver (Z): ${x}`);
    expect(card('WR-X')).toHaveAccessibleName(`Wide receiver (X): ${z}`);
  });

  it('shows a hover card with the OVR breakdown and stats', () => {
    lineup();
    fireEvent.mouseOver(card('QB').querySelector('.plate'));
    const tip = screen.getByRole('tooltip');
    expect(tip).toBeVisible();
    expect(tip).toHaveTextContent('Gunner Stockton');
    expect(tip).toHaveTextContent('Talent');
    expect(tip).toHaveTextContent('Depth role');
    expect(tip).toHaveTextContent('USA TODAY SEC Player of the Year · 1st-team USA TODAY All-SEC');
    expect(tip).toHaveTextContent('2026 Passing');
    expect(tip).not.toHaveTextContent('floor');
    fireEvent.mouseOver(document.body);
    expect(screen.getByTestId('tooltip')).not.toBeVisible();
  });

  it('remembers lineup edits and picks after a reload', () => {
    const { saved, storage, unmount } = lineup();
    fireEvent.click(card('QB'));
    fireEvent.click($$('#depth [aria-label="Move down"]')[0]);
    const label = card('QB').getAttribute('aria-label');
    expect(saved().teams.georgia.S.QB[0]).toBe(BASE.georgia.S.QB[1]);
    unmount();
    render(<App base={BASE} pct={PCT} storage={storage} />);
    expect(card('QB').getAttribute('aria-label')).toBe(label);
  });

  it('loads saved state written by the original single-file site', () => {
    const id = BASE.georgia.S.QB[0];
    const fullP = JSON.parse(JSON.stringify(BASE.georgia.P));
    fullP[id].name = 'Old Save';
    lineup({ teams: { georgia: { P: fullP, S: BASE.georgia.S } } });
    expect(card('QB')).toHaveAccessibleName('Quarterback: Old Save');
  });
});
