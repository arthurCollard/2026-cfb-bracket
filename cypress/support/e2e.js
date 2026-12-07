// Each test starts from a clean browser: no saved lineups or bracket picks.
beforeEach(() => {
  cy.clearLocalStorage();
});

Cypress.Commands.add('openLineup', (slug = 'georgia') => {
  cy.visit('/');
  cy.contains('.when', 'First round · Dec. 19 · 3:30 p.m. ET').click();
  cy.get('#cmp [data-team="texas"]').click();
  if (slug !== 'texas') cy.get('#teamSel').select(slug);
  cy.get('#tName').should('contain.text', slug === 'texas' ? 'Texas' : '');
});

Cypress.Commands.add('card', (pos) => cy.get(`.card[data-pos="${pos}"]`));

/** HTML5 drag and drop between two elements with one shared DataTransfer. */
Cypress.Commands.add('dragTo', { prevSubject: 'element' }, (subject, target) => {
  const dataTransfer = new DataTransfer();
  cy.wrap(subject).trigger('dragstart', { dataTransfer });
  cy.get(target).trigger('dragover', { dataTransfer }).trigger('drop', { dataTransfer });
  cy.wrap(subject).trigger('dragend', { dataTransfer, force: true });
});
