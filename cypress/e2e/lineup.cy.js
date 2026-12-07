describe('Lineup', () => {
  beforeEach(() => cy.openLineup('georgia'));

  it('shows Madden-style cards with OVR, class year and all-conference badges', () => {
    cy.get('#tName').should('contain.text', 'Georgia');
    cy.card('QB').should('have.attr', 'aria-label', 'Quarterback: Gunner Stockton');
    cy.card('QB').find('.rt b').invoke('text').should('match', /^\d{2}$/);
    cy.card('QB').find('.rt small').should('have.text', 'RSR');
    cy.card('QB').find('.hb').should('contain.text', '1st').and('contain.text', 'ALL-SEC');
    cy.get('.slot[data-slot="QB"] .bkr').should('have.length.at.least', 1);
    cy.get('[data-testid="avg-off"]').should('have.class', 'on').find('b').invoke('text').should('match', /^\d{2}\.\d$/);
  });

  it('shows team stats with national rank badges', () => {
    cy.get('#unit').within(() => {
      cy.contains('h3', 'Team stats');
      cy.contains('.sr', 'Points/g').find('.rnk').invoke('text').should('match', /^#\d+$/);
      cy.contains('.sr', '3rd down').find('.rnk').should('not.exist');
      cy.contains('.sr', 'Turnover margin');
    });
  });

  it('switches between offense, defense and special teams', () => {
    cy.contains('[role="tab"]', 'Defense').click().should('have.attr', 'aria-selected', 'true');
    cy.card('MONEY').should('contain.text', 'Cole');
    cy.card('MONEY').find('.hb').should('exist');
    cy.get('[data-testid="avg-def"]').should('have.class', 'on');
    cy.contains('[role="tab"]', 'Special Teams').click();
    ['LS', 'PK', 'PT', 'KR', 'PR'].forEach((p) => cy.card(p).should('exist'));
  });

  it('switches teams from the picker', () => {
    cy.get('#teamSel').select('miami');
    cy.get('#tName').should('contain.text', 'Miami');
    cy.card('QB').should('have.attr', 'aria-label', 'Quarterback: Darian Mensah');
    cy.get('#teamSel').select('boise-state');
    cy.card('WR-F').should('exist');
  });

  it('shows a hover card with the OVR breakdown and 2026 stats', () => {
    cy.card('QB').showTip();
    cy.get('#tip').should('be.visible').within(() => {
      cy.contains('h4', 'Gunner Stockton');
      cy.contains('.ovrline', 'OVR');
      cy.contains('Talent');
      cy.contains('Depth role');
      cy.contains('Experience');
      cy.contains('.hon', '1st-team USA TODAY All-SEC');
      cy.contains('h5', '2026 Passing');
    });
    cy.get('#tip').should('not.contain.text', 'floor');
  });

  it('opens the depth chart, reorders with arrows and switches slots with chips', () => {
    cy.card('QB').click().should('have.class', 'sel');
    cy.get('#drawer').should('have.class', 'on');
    cy.get('#pTitle').should('have.text', 'Quarterback');
    cy.get('#depth li').first().find('[aria-label="Move up"]').should('be.disabled');
    cy.get('#depth li .pn b').then(($b) => {
      const [a, b] = [$b.eq(0).text(), $b.eq(1).text()];
      cy.get('#depth li').first().find('[aria-label="Move down"]').click();
      cy.get('#depth li .pn b').eq(0).should('have.text', b);
      cy.card('QB').should('have.attr', 'aria-label', `Quarterback: ${b}`);
      cy.get('#depth li .pn b').eq(1).should('have.text', a);
    });
    cy.get('[data-sel="RB"]').click();
    cy.get('#pTitle').should('have.text', 'Running back');
    cy.get('[data-close]').click();
    cy.get('#drawer').should('not.have.class', 'on');
  });

  it('closes the drawer with Escape', () => {
    cy.card('RB').click();
    cy.get('#drawer').should('have.class', 'on');
    cy.get('body').type('{esc}');
    cy.get('#drawer').should('not.have.class', 'on');
  });

  it('drags a backup into the starting spot', () => {
    cy.get('.slot[data-slot="QB"] .bkr').first().find('b').invoke('text').then((name) => {
      cy.get('.slot[data-slot="QB"] .bkr').first().dragTo('.card[data-pos="QB"]');
      cy.card('QB').find('.plate b').should('have.text', name);
      cy.get('#tMsg').should('contain.text', 'moved to starter at QB');
    });
  });

  it('does not drag players across positions', () => {
    cy.card('RB').invoke('attr', 'aria-label').then((rb) => {
      cy.card('QB').dragTo('.card[data-pos="RB"]');
      cy.card('RB').should('have.attr', 'aria-label', rb);
    });
  });

  it('lets receivers move between WR spots, with undo', () => {
    cy.card('WR-X').invoke('attr', 'aria-label').then((x) => {
      const name = x.split(': ')[1];
      cy.card('WR-X').dragTo('.card[data-pos="WR-SL"]');
      cy.card('WR-SL').should('have.attr', 'aria-label', `Slot receiver: ${name}`);
      cy.contains('#tUndo', 'Undo').click();
      cy.card('WR-X').should('have.attr', 'aria-label', x);
    });
  });

  it('reorders inside the depth chart drawer by dragging', () => {
    cy.card('QB').click();
    cy.get('#depth li .pn b').eq(1).invoke('text').then((second) => {
      cy.get('#depth li').eq(1).dragTo('#depth li:first-child');
      cy.get('#depth li .pn b').eq(0).should('have.text', second);
    });
  });
});
