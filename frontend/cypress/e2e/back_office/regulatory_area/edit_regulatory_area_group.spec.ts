import { createRegulatoryArea } from '../../utils/createRegulatoryArea'

context('Back Office > Regulatory Area > Edit Regulatory Area Group', () => {
  beforeEach(() => {
    cy.login('superuser')
    cy.intercept('GET', `bff/v1/regulatory-areas*`).as('getRegulatoryAreas')
    cy.visit('/backoffice/regulatory_areas')
    cy.wait('@getRegulatoryAreas')
  })
  it('should display the details of a regulatory area group and edit it', () => {
    cy.clickButton('Déplier le contenu des zones PIRC')
    cy.get('span[title="Interdiction VNM - Molene"]').should('be.visible')

    cy.clickButton('Editer le groupe de réglementation Interdiction VNM - Molene')
    cy.get('input[name="layerName"]').should('have.value', 'Interdiction VNM')
    cy.get('input[name="location"]').should('have.value', 'Molene')
    cy.fill('Type', 'Interdictions VNM')
    cy.fill('Lieu', 'Molene')
    cy.clickButton('Enregistrer les modifications')

    cy.getDataCy('back-office-banner-stack').should('be.visible')
    cy.getDataCy('back-office-banner-stack').contains(
      'Le groupe de réglementations "Interdictions VNM - Molene" a bien été enregistré.'
    )
    cy.fill('Type', 'Interdiction VNM')
    cy.fill('Lieu', 'Molene')
    cy.clickButton('Enregistrer les modifications')
  })
  it('should add a new regulatory area to the group and display it', () => {
    cy.clickButton('Déplier le contenu des zones PIRC')
    cy.clickButton('Editer le groupe de réglementation Interdiction VNM - Molene')
    cy.clickButton('Ajouter une réglementation')

    createRegulatoryArea('101112', 'Nouvelle interdiction VNM Molene')
    cy.clickButton('Créer la réglementation')

    cy.url().should('include', `/regulatory_areas/101112`)
    cy.getDataCy('back-office-banner-stack').should('be.visible')
    cy.getDataCy('back-office-banner-stack').contains(
      'La zone réglementaire "Nouvelle interdiction VNM Molene" a bien été enregistrée.'
    )
    cy.wait(500)
    cy.clickButton('Fermer')
    cy.get('span[title="Nouvelle interdiction VNM Molene"]').should('be.visible')

    cy.clickButton('Revenir à la liste des zones réglementaires')

    cy.clickButton('Déplier le contenu des zones PIRC')
    cy.clickButton('Interdiction VNM - Molene')
    cy.get('span[title="Nouvelle interdiction VNM Molene"]').should('be.visible')
  })
})
