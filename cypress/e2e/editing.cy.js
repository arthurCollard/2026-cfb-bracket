describe('Editing and roster', () => {
  beforeEach(() => cy.openLineup('georgia'));

  it('edits a player with validation and a custom OVR', () => {
    cy.card('QB').click();
    cy.get('#depth li').first().find('[aria-label="Edit"]').click();
    cy.get('#fTitle').should('have.text', 'Edit Gunner Stockton');
    cy.get('#fName').clear();
    cy.get('#fSave').click();
    cy.get('#fErr').should('have.text', 'Add a name first.');
    cy.get('#fName').type('Test Player');
    cy.get('#fNum').clear().type('150');
    cy.get('#fSave').click();
    cy.get('#fErr').should('have.text', 'Numbers run 0 to 99.');
    cy.get('#fNum').clear().type('7');
    cy.get('#fOvr').clear().type('30');
    cy.get('#fSave').click();
    cy.get('#fErr').should('have.text', 'OVR runs 40 to 99.');
    cy.get('#fOvr').clear().type('62');
    cy.get('#fSave').click();
    cy.get('#pForm').should('not.exist');
    cy.get('#tMsg').should('have.text', 'Saved Test Player');
    cy.card('QB').should('have.attr', 'aria-label', 'Quarterback: Test Player');
    cy.card('QB').find('.rt b').should('have.text', '62');
    cy.card('QB').showTip();
    cy.get('#tip').should('contain.text', 'set by you');
  });

  it('cancels an edit', () => {
    cy.get('.slot[data-slot="RB"] .bkr').first().click();
    cy.get('#pTitle').should('have.text', 'Running back');
    cy.get('#fTitle').invoke('text').should('match', /^Edit /);
    cy.contains('#fCancel', 'Cancel edit').click();
    cy.get('#pForm').should('not.exist');
  });

  it('restores one spot to the Ourlads depth chart, with undo', () => {
    cy.card('QB').click();
    cy.get('#depth li').first().find('[aria-label="Move down"]').click();
    cy.contains('#rSpot', 'Restore this spot').click();
    cy.card('QB').should('have.attr', 'aria-label', 'Quarterback: Gunner Stockton');
    cy.get('#tMsg').should('have.text', 'QB restored');
    cy.get('#tUndo').click();
    cy.card('QB').should('not.have.attr', 'aria-label', 'Quarterback: Gunner Stockton');
  });

  it('resets the whole lineup only after a second tap', () => {
    cy.card('QB').click();
    cy.get('#depth li').first().find('[aria-label="Move down"]').click();
    cy.get('[data-close]').click();
    cy.get('#bReset').click().should('have.text', 'Tap again to reset');
    cy.card('QB').should('not.have.attr', 'aria-label', 'Quarterback: Gunner Stockton');
    cy.get('#bReset').click().should('have.text', 'Reset Lineup');
    cy.card('QB').should('have.attr', 'aria-label', 'Quarterback: Gunner Stockton');
    cy.get('#tMsg').should('have.text', 'Georgia lineup reset to Ourlads');
  });

  it('has no remove or add-player controls', () => {
    cy.card('QB').click();
    cy.get('[data-act="del"]').should('not.exist');
    cy.contains('Add from roster').should('not.exist');
    cy.get('#pForm').should('not.exist');
  });

  it('searches and filters the full roster, and edits from it', () => {
    cy.contains('.btn', 'Full Roster').click();
    cy.get('#rCount').invoke('text').should('match', /^\d+ of \d+ players · \d+ on the depth chart$/);
    cy.get('#rq').type('stockton');
    cy.get('#rl > button').should('have.length', 1).and('contain.text', 'Gunner Stockton');
    cy.get('#rq').clear();
    cy.get('#rf').select('Not on depth chart');
    cy.get('#rl > button').each(($b) => expect($b.text()).to.contain('not on depth chart'));
    cy.get('#rf').select('All units');
    cy.get('#rq').type('zzzz');
    cy.contains('#rl', 'No players match.');
    cy.get('#rq').clear().type('Chris Cole');
    cy.get('#rl > button').first().click();
    cy.get('#pTitle').should('have.text', 'Money linebacker');
    cy.get('#fTitle').should('have.text', 'Edit Chris Cole');
  });
});
