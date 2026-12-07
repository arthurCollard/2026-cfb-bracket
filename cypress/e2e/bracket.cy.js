describe('Bracket', () => {
  beforeEach(() => cy.visit('/'));

  it('shows the 12-team bracket with bowl names and no round titles', () => {
    cy.contains('h1', '2026–27 College Football Playoff');
    cy.get('.mu').should('have.length', 11);
    cy.contains('.when', 'Rose Bowl · Jan. 1 · 8 p.m. ET · ESPN');
    cy.contains('.when', 'National Championship · Jan. 25');
    cy.contains('First Round').should('not.exist');
    cy.contains('BYE').should('not.exist');
    cy.get('#homeX').should('not.be.visible');
    cy.get('#bClearPicks').should('be.disabled');
    cy.get('.mono').first().should('have.text', 'BSU');
  });

  it('picks winners all the way to a champion', () => {
    cy.get('[data-pick="f0|texas"]').click();
    cy.get('[data-testid="row-f0-texas"]').should('have.class', 'win');
    cy.get('[data-testid="row-f0-boise-state"]').should('have.class', 'lose');
    cy.get('[data-pick="q0|texas"]').click();
    cy.get('[data-pick="q1|georgia"]').click();
    cy.get('[data-pick="s0|texas"]').click();
    cy.get('[data-pick="q3|utah"]').click();
    cy.get('[data-pick="q2|notre-dame"]').click();
    cy.get('[data-pick="s1|utah"]').click();
    cy.get('[data-pick="c|texas"]').click();
    cy.get('[data-testid="champion"]').should('contain.text', 'National champion').and('contain.text', 'Texas');
  });

  it('un-picks a team on a second click and clears it from later rounds', () => {
    cy.get('[data-pick="f0|texas"]').click();
    cy.get('[data-pick="q0|texas"]').click();
    cy.get('[data-pick="f0|texas"]').click();
    cy.get('[data-pick="q0|texas"]').should('not.exist');
    cy.get('[data-game="q0"] .tbd').should('contain.text', 'Winner advances');
  });

  it('resets the bracket and can undo', () => {
    cy.get('[data-pick="f1|indiana"]').click();
    cy.get('#bClearPicks').should('be.enabled').click();
    cy.get('[data-testid="row-f1-indiana"]').should('not.have.class', 'win');
    cy.get('#toast').should('be.visible').and('contain.text', 'Bracket cleared');
    cy.contains('#tUndo', 'Undo').click();
    cy.get('[data-testid="row-f1-indiana"]').should('have.class', 'win');
  });

  it('opens a full-screen comparison from a game header', () => {
    cy.contains('.when', 'First round · Dec. 18 · 8 p.m. ET · ESPN').click();
    cy.get('[role="dialog"]').should('be.visible').within(() => {
      cy.contains('h2', 'Indiana');
      cy.contains('h2', 'BYU');
      cy.contains('.l', 'Points per game');
      cy.contains('.l', 'Turnover margin');
      cy.contains('h3', 'Statistical leaders');
      cy.get('.cr .best').should('have.length.greaterThan', 5);
    });
    cy.get('body').type('{esc}');
    cy.get('[role="dialog"]').should('not.exist');
  });

  it('explains unset matchups and closes with the ✕', () => {
    cy.contains('.when', 'Sugar Bowl').click();
    cy.contains("This matchup isn't set yet");
    cy.get('[aria-label="Close comparison"]').click();
    cy.get('[role="dialog"]').should('not.exist');
  });

  it('opens a team lineup from the comparison and returns with the ✕', () => {
    cy.contains('.when', 'First round · Dec. 19 · 12 p.m. ET').click();
    cy.get('#cmp [data-team="tennessee"]').click();
    cy.get('#tName').should('contain.text', 'Tennessee');
    cy.get('#board .slot').should('have.length', 11);
    cy.get('#homeX').should('be.visible').click();
    cy.get('[data-testid="bracket"]').should('be.visible');
  });
});
