import { VigilanceArea } from '@features/VigilanceArea/types'

import { Layers } from '../../../../src/domain/entities/layers/constants'
import { FAKE_MAPBOX_RESPONSE } from '../../constants'
import { getFutureDate } from '../../utils/getFutureDate'
import { getUtcDateInMultipleFormats } from '../../utils/getUtcDateInMultipleFormats'

const startDate = getFutureDate(7, 'day')
const endDate = getFutureDate(31, 'day')

const startDateCritical = getFutureDate(7, 'day')
const endDateCritical = getFutureDate(10, 'day')

describe('Create Vigilance Area', () => {
  beforeEach(() => {
    cy.login('superuser')
    cy.intercept('GET', 'https://api.mapbox.com/**', FAKE_MAPBOX_RESPONSE)
    cy.intercept('GET', '/bff/v1/amps').as('getAmps')
    cy.intercept('GET', '/bff/v1/regulatory-areas').as('getRegulatoryAreas')
    cy.intercept('GET', '/bff/v1/vigilance_areas').as('getVigilanceAreas')

    cy.viewport(1580, 1024)
    cy.visit('/')
    cy.wait(['@getAmps', '@getRegulatoryAreas', '@getVigilanceAreas'])

    cy.intercept('PUT', '/bff/v1/vigilance_areas').as('createVigilanceArea')
    cy.clickButton('Arbre des couches')
    cy.getDataCy('my-vigilance-areas-layers').click()
    cy.clickButton('Créer une zone de vigilance')
    // Visibility should be PRIVATE by default
    cy.get('input[name="visibility"][value="PRIVATE"]').should('be.checked')
  })
  it('Should successfully create a vigilance area', () => {
    cy.fill('Nom de la zone de vigilance', 'Nouvelle zone de vigilance')

    cy.clickButton('Ajouter une période de vigilance simple')
    cy.fill('Période de vigilance', [startDate, endDate])

    cy.getDataCy('vigilance-area-0-ending-condition').should('not.exist')
    cy.fill('Récurrence', 'Toutes les semaines')
    cy.getDataCy('vigilance-area-0-ending-condition').should('be.visible')
    cy.fill('Fin récurrence', 'Jamais')
    cy.clickButton('Valider')

    cy.clickButton('Ajouter une période de vigilance critique')
    cy.fill('Période critique', [startDateCritical, endDateCritical])
    cy.fill('Récurrence', 'Aucune')
    cy.clickButton('Valider')

    cy.fill('Thématiques et sous-thématiques', ['Pêche à pied de loisir'])
    cy.fill('Tags et sous-tags', ['AMP'])
    cy.fill('Visibilité', 'Publique')
    cy.fill('Commentaire', 'Ceci est un commentaire')
    cy.fill('Créé par', 'ABC')
    cy.clickButton('Définir un tracé pour la zone de vigilance')
    cy.get('#root').click(490, 580)
    cy.wait(250)
    cy.get('#root').click(490, 780)
    cy.wait(250)
    cy.get('#root').click(850, 780)
    cy.wait(250)
    cy.get('#root').click(850, 780)
    cy.clickButton('Valider les tracés')

    cy.getFeaturesFromLayer(Layers.VIGILANCE_AREA.code, [850, 780]).should(features => {
      expect(features).to.have.length(1)
    })

    cy.fixture('image.png', null).then(fileContent => {
      cy.get('input[type=file]').selectFile(
        {
          contents: Cypress.Buffer.from(fileContent),
          fileName: 'image.png',
          mimeType: 'image/png'
        },
        {
          action: 'select',
          force: true,
          log: true
        }
      )
    })

    cy.clickButton('Ajouter une unité')
    cy.fill("Nom de l'unité", 'Cultures marines – DDTM 40', { force: true })
    cy.get('label').contains('Contact 2').first().click()
    cy.clickButton('Valider')

    cy.clickButton('Ajouter une autre source externe')
    cy.fill('Nom', 'Mike data')
    cy.fill('Numéro de téléphone', '0123456789')
    cy.fill('Email', 'mike.data@gmail.com')
    cy.get("textarea[name='sourceComments']").type('Source ajoutée via e2e')
    cy.clickButton('Valider')

    cy.clickButton('Ajouter une source CACEM')
    cy.fill('Nom', 'Document OFB')
    cy.fill('Lien', 'www.ofb.fr/document')
    cy.get("textarea[name='sourceComments']").type('Document interne CACEM')
    cy.clickButton('Valider')

    cy.wait(500)

    // Submit the form
    cy.clickButton('Enregistrer')
    cy.wait('@createVigilanceArea').then(({ request, response }) => {
      const createdVigilanceArea = request.body
      expect(response?.statusCode).equal(200)
      const startDateMonth = startDate[1] < 10 ? `0${startDate[1]}` : startDate[1]
      const startDateDay = startDate[2] < 10 ? `0${startDate[2]}` : startDate[2]
      const endDateMonth = endDate[1] < 10 ? `0${endDate[1]}` : endDate[1]
      const endDateDay = endDate[2] < 10 ? `0${endDate[2]}` : endDate[2]
      // Check the response
      expect(createdVigilanceArea.name).equal('Nouvelle zone de vigilance')
      expect(createdVigilanceArea.periods[0].startDatePeriod).equal(
        `${startDate[0]}-${startDateMonth}-${startDateDay}T00:00:00.000Z`
      )
      expect(createdVigilanceArea.periods[0].endDatePeriod).equal(
        `${endDate[0]}-${endDateMonth}-${endDateDay}T23:59:59.000Z`
      )
      expect(createdVigilanceArea.periods[0].isCritical).equal(false)
      expect(createdVigilanceArea.periods[0].frequency).equal(VigilanceArea.Frequency.ALL_WEEKS)
      expect(createdVigilanceArea.periods[0].endingCondition).equal(VigilanceArea.EndingCondition.NEVER)
      const startDateMonthCritical = startDateCritical[1] < 10 ? `0${startDateCritical[1]}` : startDateCritical[1]
      const startDateDayCritical = startDateCritical[2] < 10 ? `0${startDateCritical[2]}` : startDateCritical[2]
      const endDateMonthCritical = endDateCritical[1] < 10 ? `0${endDateCritical[1]}` : endDateCritical[1]
      const endDateDayCritical = endDateCritical[2] < 10 ? `0${endDateCritical[2]}` : endDateCritical[2]
      expect(createdVigilanceArea.periods[1].startDatePeriod).equal(
        `${startDateCritical[0]}-${startDateMonthCritical}-${startDateDayCritical}T00:00:00.000Z`
      )
      expect(createdVigilanceArea.periods[1].endDatePeriod).equal(
        `${endDateCritical[0]}-${endDateMonthCritical}-${endDateDayCritical}T23:59:59.000Z`
      )
      expect(createdVigilanceArea.periods[1].isCritical).equal(true)
      expect(createdVigilanceArea.periods[1].frequency).equal(VigilanceArea.Frequency.NONE)

      expect(createdVigilanceArea.geom.type).equal('MultiPolygon')
      expect(createdVigilanceArea.themes[0].id).equal(9)
      expect(createdVigilanceArea.themes[0].name).equal('Pêche à pied')
      expect(createdVigilanceArea.themes[0].subThemes[0].id).equal(349)
      expect(createdVigilanceArea.themes[0].subThemes[0].name).equal('Pêche à pied de loisir')
      expect(createdVigilanceArea.tags[0].id).equal(2)
      expect(createdVigilanceArea.tags[0].name).equal('AMP')
      expect(createdVigilanceArea.visibility).equal(VigilanceArea.Visibility.PUBLIC)
      expect(createdVigilanceArea.comments).equal('Ceci est un commentaire')
      expect(createdVigilanceArea.createdBy).equal('ABC')
      expect(createdVigilanceArea.isDraft).equal(true)
      expect(createdVigilanceArea.images).to.have.length(1)
      expect(createdVigilanceArea.images[0].name).equal('image.png')
      expect(createdVigilanceArea.images[0].size).equal(396656)
      expect(createdVigilanceArea.images[0].mimeType).equal('image/png')
      expect(createdVigilanceArea.sources).to.have.length(3)
      expect(createdVigilanceArea.sources[0].controlUnitContacts[0].id).equal(2)
      expect(createdVigilanceArea.sources[0].type).equal('CONTROL_UNIT')
      expect(createdVigilanceArea.sources[1].name).equal('Mike data')
      expect(createdVigilanceArea.sources[1].phone).equal('0123456789')
      expect(createdVigilanceArea.sources[1].email).equal('mike.data@gmail.com')
      expect(createdVigilanceArea.sources[1].comments).equal('Source ajoutée via e2e')
      expect(createdVigilanceArea.sources[1].type).equal('OTHER')
      expect(createdVigilanceArea.sources[2].name).equal('Document OFB')
      expect(createdVigilanceArea.sources[2].link).equal('www.ofb.fr/document')
      expect(createdVigilanceArea.sources[2].comments).equal('Document interne CACEM')
      expect(createdVigilanceArea.sources[2].type).equal('INTERNAL')

      cy.getDataCy('banner-stack').should('be.visible')
      cy.getDataCy('banner-stack').contains('La zone de vigilance a bien été créée')

      cy.contains('Créée le')

      cy.wait(250)
      cy.get('#root').click(500, 650)
      cy.clickButton('Editer')
      cy.clickButton('Supprimer')
      cy.clickButton('Confirmer la suppression')
      cy.getDataCy('banner-stack').should('be.visible')
      cy.getDataCy('banner-stack').contains('La zone de vigilance a bien été supprimée')
    })
  })

  it('Must be able to manage frequency and display appropriate fields', () => {
    cy.fill('Nom de la zone de vigilance', 'Nouvelle zone de vigilance')
    cy.clickButton('Ajouter une période de vigilance simple')
    cy.fill('Période de vigilance', [startDate, endDate])

    cy.getDataCy('vigilance-area-0-ending-condition').should('not.exist')
    cy.getDataCy('vigilance-area-0-ending-occurence-number').should('not.exist')
    cy.getDataCy('vigilance-area-0-ending-occurence-date').should('not.exist')
    cy.fill('Récurrence', 'Aucune')
    cy.getDataCy('vigilance-area-0-ending-condition').should('not.exist')
    cy.getDataCy('vigilance-area-0-ending-occurence-number').should('not.exist')
    cy.getDataCy('vigilance-area-0-ending-occurence-date').should('not.exist')

    cy.fill('Récurrence', 'Toutes les semaines')
    cy.getDataCy('vigilance-area-0-ending-condition').should('be.visible')
    cy.fill('Fin récurrence', 'Jamais')
    cy.getDataCy('vigilance-area-0-ending-occurence-number').should('not.exist')
    cy.getDataCy('vigilance-area-0-ending-occurence-date').should('not.exist')

    cy.fill('Fin récurrence', 'Le…')
    cy.getDataCy('vigilance-area-0-ending-occurence-number').should('not.exist')
    cy.getDataCy('vigilance-area-0-ending-occurence-date').should('be.visible')

    cy.fill('Fin récurrence', 'Après… x fois')
    cy.getDataCy('vigilance-area-0-ending-occurence-number').should('be.visible')
    cy.getDataCy('vigilance-area-0-ending-occurence-date').should('not.exist')
  })

  it('Should create an ongoing vigilance area and find it with period filter', () => {
    // Fill in the form fields
    cy.fill('Nom de la zone de vigilance', 'Nouvelle zone de vigilance')

    const { asDatePickerDateTime } = getUtcDateInMultipleFormats()
    const vigilanceAreaEndDate = getFutureDate(5, 'day')
    cy.clickButton('Ajouter une période de vigilance simple')
    cy.fill('Période de vigilance', [asDatePickerDateTime, vigilanceAreaEndDate])

    cy.getDataCy('vigilance-area-0-ending-condition').should('not.exist')
    cy.fill('Récurrence', 'Toutes les semaines')
    cy.getDataCy('vigilance-area-0-ending-condition').should('be.visible')
    cy.fill('Fin récurrence', 'Jamais')
    cy.clickButton('Valider')

    cy.fill('Thématiques et sous-thématiques', ['Pêche à pied de loisir'])
    cy.clickOutside()
    cy.fill('Visibilité', 'Publique')
    cy.fill('Commentaire', 'Ceci est un commentaire')
    cy.fill('Créé par', 'ABC')

    cy.clickButton('Définir un tracé pour la zone de vigilance')
    cy.get('#root').click(690, 580)
    cy.wait(250)
    cy.get('#root').click(690, 780)
    cy.wait(250)
    cy.get('#root').click(1050, 780)
    cy.wait(250)
    cy.get('#root').click(1050, 780)
    cy.clickButton('Valider les tracés')

    // Submit the form
    cy.clickButton('Enregistrer')
    cy.wait('@createVigilanceArea').then(() => {
      findAndDeleteVigilanceArea('Nouvelle zone de vigilance')
    })
  })

  it('Should create an ongoing vigilance area without frequency and find it with period filter', () => {
    // Fill in the form fields
    cy.fill('Nom de la zone de vigilance', 'Nouvelle zone de vigilance sans récurrence')

    const { asDatePickerDateTime } = getUtcDateInMultipleFormats()
    const vigilanceAreaEndDate = getFutureDate(5, 'day')
    cy.clickButton('Ajouter une période de vigilance simple')
    cy.fill('Période de vigilance', [asDatePickerDateTime, vigilanceAreaEndDate])
    cy.fill('Récurrence', 'Aucune')
    cy.clickButton('Valider')

    // Submit the form
    cy.clickButton('Enregistrer')
    cy.wait('@createVigilanceArea').then(() => {
      findAndDeleteVigilanceArea('Nouvelle zone de vigilance sans récurrence')
    })
  })

  it('Should create an ongoing vigilance area without end and find it with period filter', () => {
    // Fill in the form fields
    cy.fill('Nom de la zone de vigilance', 'Nouvelle zone de vigilance infini')

    cy.fill('Vigilance simple en tout temps', true)

    // Submit the form
    cy.clickButton('Enregistrer')
    cy.wait('@createVigilanceArea').then(() => {
      findAndDeleteVigilanceArea('Nouvelle zone de vigilance infini')
    })
  })
})

const findAndDeleteVigilanceArea = (name: string) => {
  cy.clickButton('Fermer la zone de vigilance')
  cy.clickButton('Filtrer par type de zones')
  cy.fill('Période de vigilance', 'En ce moment')
  cy.getDataCy('vigilance-area-results-list-button').click()
  cy.getDataCy('vigilance-area-result-zone').contains(name)

  cy.get(`span[title="${name}"]`).click()
  cy.clickButton('Supprimer')
  cy.clickButton('Confirmer la suppression')
}
