import { createRegulatoryAreaGroup } from '../../utils/createRegulatoryAreaGroup'

const GROUP_RESUME = 'Résumé défini au niveau du groupe'
const GROUP_AUTHORIZATION_PERIODS = 'Autorisé du 1er juin au 30 septembre'
const AREA_RESUME = 'Résumé propre à la zone réglementaire'
const EDITED_GROUP_RESUME = 'Résumé du groupe modifié pour cette zone'

function createGroupWithPropagatedFieldsAndOpenNewArea(layerName: string, location: string) {
  cy.intercept('PUT', '/bff/v1/regulatory-areas/groups').as('createRegulatoryAreaGroup')
  cy.intercept('GET', '/bff/v1/regulatory-areas/groups/*').as('getRegulatoryAreaGroup')

  cy.clickButton('Créer un groupe de reg.')
  createRegulatoryAreaGroup(layerName, location)

  cy.get('#RESUME').click()
  cy.get('#AUTHORIZATION_PERIODS').click()
  cy.get('textarea[name="resume"]').type(GROUP_RESUME)
  cy.get('textarea[name="authorizationPeriods"]').type(GROUP_AUTHORIZATION_PERIODS, { force: true })

  cy.clickButton('Créer le groupe')
  cy.wait('@createRegulatoryAreaGroup').then(({ request, response }) => {
    assert.equal(response?.statusCode, 200)

    expect(request.body.propagation.RESUME.enabled).to.equal(true)
    expect(request.body.propagation.AUTHORIZATION_PERIODS.enabled).to.equal(true)
    expect(request.body.resume).to.equal(GROUP_RESUME)
    expect(request.body.authorizationPeriods).to.equal(GROUP_AUTHORIZATION_PERIODS)

    expect(response?.body.group.propagatedFields).to.have.members(['RESUME', 'AUTHORIZATION_PERIODS'])
  })

  cy.wait('@getRegulatoryAreaGroup')
  cy.wait(500)
  cy.contains('button', 'Ajouter une réglementation').should('not.be.disabled')
  cy.clickButton('Ajouter une réglementation')
  cy.url().should('include', '/regulatory_areas/new?groupId=')
}

function fillRequiredAreaFields(geometryId: string, title: string) {
  cy.fill('Titre de la zone réglementaire', title)
  cy.fill('Géométrie', geometryId)
  cy.fill('Façade', 'NAMO')
  cy.fill('Thématiques et sous-thématiques', ['Réglementation de la réserve naturelle'])
  cy.fill('PIRC', true)
}

context('Back Office > Regulatory Area > Group data propagation', () => {
  beforeEach(() => {
    cy.intercept('GET', `bff/v1/regulatory-areas*`).as('getRegulatoryAreas')
    cy.visit('/backoffice/regulatory_areas')
    cy.wait('@getRegulatoryAreas')
  })

  it('should display the group values in addition to the own values of a new regulatory area of the group', () => {
    createGroupWithPropagatedFieldsAndOpenNewArea('Groupe propagation', 'Baie de test')

    cy.contains('Éléments par défaut du groupe').should('be.visible')
    cy.get('#RESUME').should('be.checked')
    cy.get('#AUTHORIZATION_PERIODS').should('be.checked')
    cy.get('#PROHIBITION_PERIODS').should('not.exist')

    cy.get('textarea[name="groupValues.resume"]').should('have.value', GROUP_RESUME).and('have.attr', 'readonly')
    cy.get('textarea[name="groupValues.authorizationPeriods"]')
      .should('have.value', GROUP_AUTHORIZATION_PERIODS)
      .and('have.attr', 'readonly')

    cy.get('textarea[name="groupValues.prohibitionPeriods"]').should('not.exist')
    cy.get('textarea[name="prohibitionPeriods"]').should('not.have.attr', 'readonly')

    cy.get('textarea[name="resume"]').should('not.exist')
    cy.clickButton('Ajouter un résumé')
    cy.get('textarea[name="resume"]').type(AREA_RESUME)

    fillRequiredAreaFields('456', 'Zone héritant du groupe')

    cy.intercept('PUT', '/bff/v1/regulatory-areas').as('createRegulatoryArea')
    cy.clickButton('Créer la réglementation')
    cy.wait('@createRegulatoryArea').then(({ request, response }) => {
      assert.equal(response?.statusCode, 200)

      // Only the own values are sent
      expect(request.body.inheritedFields).to.have.members(['RESUME', 'AUTHORIZATION_PERIODS'])
      expect(request.body.resume).to.equal(AREA_RESUME)
      expect(request.body.authorizationPeriods).to.equal(null)
      expect(request.body).not.to.have.property('groupValues')

      expect(response?.body.inheritedFields).to.have.members(['RESUME', 'AUTHORIZATION_PERIODS'])
      expect(response?.body.resume).to.equal(`${GROUP_RESUME}\n\n${AREA_RESUME}`)
      expect(response?.body.authorizationPeriods).to.equal(GROUP_AUTHORIZATION_PERIODS)
      expect(response?.body.ownValues.resume).to.equal(AREA_RESUME)
    })

    cy.getDataCy('back-office-banner-stack').contains(
      'La zone réglementaire "Zone héritant du groupe" a bien été enregistrée.'
    )
  })

  it('should add the edited group value to its own value when a group field is unchecked on the regulatory area', () => {
    createGroupWithPropagatedFieldsAndOpenNewArea('Groupe décochage1', 'Baie de test')
    fillRequiredAreaFields('789', 'Zone avec résumé propre')

    cy.intercept('PUT', '/bff/v1/regulatory-areas').as('saveRegulatoryArea')
    cy.intercept('GET', '/bff/v1/regulatory-areas/*').as('getRegulatoryArea')
    cy.clickButton('Créer la réglementation')
    cy.wait('@saveRegulatoryArea')

    // Wait for the navigation to the edition page and the reloading of the regulatory area
    cy.url().should('match', /\/regulatory_areas\/\d+/)
    cy.wait('@getRegulatoryArea')
    cy.contains('button', 'Enregistrer les modifications').should('be.visible')

    cy.get('#RESUME').should('be.checked')
    cy.get('textarea[name="groupValues.resume"]').should('have.attr', 'readonly')
    cy.get('#RESUME').click()
    cy.get('textarea[name="groupValues.resume"]').should('not.have.attr', 'readonly')
    cy.get('textarea[name="groupValues.resume"]').clear().type(EDITED_GROUP_RESUME)

    // Other inherited fields are untouched
    cy.get('#AUTHORIZATION_PERIODS').should('be.checked')
    cy.get('textarea[name="groupValues.authorizationPeriods"]').should('have.attr', 'readonly')

    cy.clickButton('Enregistrer les modifications')
    cy.wait('@saveRegulatoryArea').then(({ request, response }) => {
      assert.equal(response?.statusCode, 200)

      expect(request.body.inheritedFields).to.deep.equal(['AUTHORIZATION_PERIODS'])
      expect(request.body.resume).to.equal(EDITED_GROUP_RESUME)

      expect(response?.body.inheritedFields).to.deep.equal(['AUTHORIZATION_PERIODS'])
      expect(response?.body.resume).to.equal(EDITED_GROUP_RESUME)
      expect(response?.body.authorizationPeriods).to.equal(GROUP_AUTHORIZATION_PERIODS)
    })
    cy.wait(500)

    // Updating the group no longer modifies the regulatory area's own value
    cy.clickButton('Modifier info. du groupe')
    cy.url().should('match', /\/regulatory_area_group\/\d+$/)
    cy.get('textarea[name="resume"]').should('have.value', GROUP_RESUME)
    cy.get('textarea[name="resume"]').clear().type('Nouveau résumé du groupe')
    cy.contains('Les modifications impacteront uniquement les réglementations').should('exist')

    cy.intercept('PUT', '/bff/v1/regulatory-areas/groups').as('updateRegulatoryAreaGroup')
    cy.clickButton('Enregistrer les modifications')
    cy.wait('@updateRegulatoryAreaGroup').then(({ response }) => {
      assert.equal(response?.statusCode, 200)

      const area = response?.body.regulatoryAreas.find(({ polyName }) => polyName === 'Zone avec résumé propre')
      expect(area.resume).to.equal(EDITED_GROUP_RESUME)
      expect(area.inheritedFields).to.deep.equal(['AUTHORIZATION_PERIODS'])
    })
  })
})
