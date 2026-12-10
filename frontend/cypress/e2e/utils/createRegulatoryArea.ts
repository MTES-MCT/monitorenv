export function createRegulatoryArea(id: string, title: string = 'Nouvelle zone réglementaire') {
  cy.fill('Titre de la zone réglementaire', title)
  cy.fill('Géométrie', id)
  cy.fill('Façade', 'NAMO')
  cy.fill('Tags et sous-tags', ['AMP'])
  cy.fill('Thématiques et sous-thématiques', ['Réglementation de la réserve naturelle'])
  cy.get('div[data-name="resume"]').type('Résumé de la nouvelle zone réglementaire')
  cy.get('#PIRCType').click()
}
