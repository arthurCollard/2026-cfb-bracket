const KEY = 'cfb-cfp-2026-v1';

describe('Saved state', () => {
  it('remembers bracket picks after a reload', () => {
    cy.visit('/');
    cy.get('[data-pick="f0|texas"]').click();
    cy.reload();
    cy.get('[data-testid="row-f0-texas"]').should('have.class', 'win');
  });

  it('remembers lineup edits after a reload', () => {
    cy.openLineup('georgia');
    cy.card('QB').click();
    cy.get('#depth li').first().find('[aria-label="Move down"]').click();
    cy.card('QB').invoke('attr', 'aria-label').then((label) => {
      cy.reload();
      // The lineup you were on comes back, with your change.
      cy.get('#tName').should('contain.text', 'Georgia');
      cy.card('QB').should('have.attr', 'aria-label', label);
    });
  });

  it('reads saves from the original single-file site', () => {
    cy.visit('/', {
      onBeforeLoad(win) {
        win.localStorage.setItem(KEY, JSON.stringify({ cur: 'utah', view: 'off', homeSet: 1, teams: {}, picks: { f3: 'miami' } }));
      },
    });
    cy.get('#tName').should('contain.text', 'Utah');
    cy.get('#homeX').click();
    cy.get('[data-testid="row-f3-miami"]').should('have.class', 'win');
  });
});
