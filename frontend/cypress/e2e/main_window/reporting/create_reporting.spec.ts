import { omit } from 'lodash'

import { FAKE_MAPBOX_RESPONSE } from '../../constants'
import { createReporting } from '../../utils/createReporting'
import { getUtcDateInMultipleFormats } from '../../utils/getUtcDateInMultipleFormats'

context('Reporting', () => {
  beforeEach(() => {
    cy.login('superuser')
    cy.intercept('GET', 'https://api.mapbox.com/**', FAKE_MAPBOX_RESPONSE)
    cy.intercept('GET', '/bff/v1/reportings*').as('getReportings')
    cy.intercept('GET', '/api/v1/stations').as('getStations')

    cy.viewport(1580, 1024)

    cy.visit(`/`, {
      onBeforeLoad() {
        Cypress.expose('CYPRESS_REPORTING_FORM_AUTO_SAVE_ENABLED', 'true')
      }
    })

    cy.wait(['@getReportings', '@getStations'])
  })

  it('A reporting can be created', () => {
    // Given
    cy.clickButton('Chercher des signalements')
    cy.clickButton('Ajouter un signalement')
    cy.intercept('PUT', '/bff/v1/reportings').as('createReporting')

    // When
    cy.get('div').contains('Signalement non créé')
    cy.fill('Nom du Sémaphore', 'Sémaphore de Dieppe')

    cy.clickButton('Ajouter une source')
    cy.fill('Source (2)', 'Unité')
    cy.fill("Nom de l'unité", 'BN Toulon')

    cy.clickButton('Ajouter une source')
    cy.fill('Source (3)', 'Autre')
    cy.fill('Nom, société ...', 'Capitaine Haddock')

    cy.getDataCy('reporting-target-type').click({ force: true })
    cy.get('div[role="option"]').contains('Personne morale').click()

    cy.clickButton('Ajouter un point')
    cy.fill('Unités des coordonnées', 'DMD')
    cy.getDataCy('dmd-coordinates-input').type('46° 51.203′ N 002° 17.134′ W')

    cy.clickButton('Valider le point')

    cy.get('.rs-radio').find('label').contains('Observation').click()

    cy.fill('Thématiques et sous-thématiques', ['Remise en état après occupation du DPM'])
    cy.fill('Tags et sous-tags', ['Mixte'])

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

    const { asApiDateTime, asDatePickerDateTime } = getUtcDateInMultipleFormats()
    cy.fill('Date et heure (UTC)', asDatePickerDateTime)
    cy.fill('Saisi par', 'XYZ')

    // Then
    cy.wait('@createReporting').then(interception => {
      if (!interception.response) {
        assert.fail('`interception.response` is undefined.')
      }

      assert.deepInclude(interception.request.body, {
        createdAt: `${asApiDateTime}:00.000Z`,
        openBy: 'XYZ',
        reportingSources: [
          {
            controlUnitId: null,
            id: null,
            reportingId: null,
            semaphoreId: 35,
            sourceName: null,
            sourceType: 'SEMAPHORE'
          },
          {
            controlUnitId: 10020,
            id: null,
            reportingId: null,
            semaphoreId: null,
            sourceName: null,
            sourceType: 'CONTROL_UNIT'
          },
          {
            controlUnitId: null,
            id: null,
            reportingId: null,
            semaphoreId: null,
            sourceName: 'Capitaine Haddock',
            sourceType: 'OTHER'
          }
        ],
        reportType: 'OBSERVATION',
        targetDetails: [],
        targetType: 'COMPANY',
        theme: {
          id: 107,
          name: 'Culture marine',
          subThemes: [{ id: 312, name: 'Remise en état après occupation du DPM' }]
        },
        validityTime: 24
      })
      // Not included in the above assertion because of content length
      expect(interception.request.body.images).to.have.length(1)
      expect(interception.request.body.images[0].name).equal('image.png')
      expect(interception.request.body.images[0].size).equal(396656)
      expect(interception.request.body.images[0].mimeType).equal('image/png')
    })

    cy.get('div').contains('Dernière modification le')
  })

  it('A mission can be attached to a reporting', () => {
    // Given
    cy.clickButton('Chercher des signalements')
    cy.clickButton('Ajouter un signalement')
    cy.intercept('PUT', '/bff/v1/reportings/*').as('updateReporting')

    // When
    cy.fill('Nom du Sémaphore', 'Sémaphore de Dieppe')

    cy.getDataCy('reporting-target-type').click({ force: true })
    cy.get('div[role="option"]').contains('Personne morale').click()

    cy.clickButton('Ajouter un point')
    cy.get('#root').click(350, 690, { timeout: 10000 })
    cy.clickButton('Valider le point')

    cy.get('.rs-radio').find('label').contains('Infraction (susp.)').click()

    cy.fill('Thématiques et sous-thématiques', ['Remise en état après occupation du DPM'])
    cy.fill('Tags et sous-tags', ['Mixte'])

    cy.fill('Saisi par', 'XYZ')
    cy.wait(500)

    cy.clickButton('Lier à une mission existante')
    cy.get('#root').click(582, 546, { timeout: 10000 })
    cy.clickButton('Lier à la mission').wait(500)

    // Then
    cy.wait('@updateReporting').then(interception => {
      if (!interception.response) {
        assert.fail('`interception.response` is undefined.')
      }
      const reportingId = interception.request.body.id
      assert.deepInclude(omit(interception.request.body, 'reportingSources[0].id'), {
        missionId: 33,
        openBy: 'XYZ',
        reportingSources: [
          {
            controlUnitId: null,
            displayedSource: 'Sémaphore de Dieppe',
            reportingId,
            semaphoreId: 35,
            sourceName: null,
            sourceType: 'SEMAPHORE'
          }
        ],
        reportType: 'INFRACTION_SUSPICION',
        targetDetails: [],
        targetType: 'COMPANY',
        validityTime: 24
      })
    })
  })

  it('A mission can be detached from a reporting', () => {
    // Given
    cy.wait(1000)
    cy.intercept('PUT', '/bff/v1/reportings/*').as('updateReporting')
    cy.get('#root').click(350, 690, { timeout: 10000 })
    cy.clickButton('Éditer le signalement')

    // When
    cy.clickButton('Détacher la mission')

    // Then
    cy.wait('@updateReporting').then(interception => {
      if (!interception.response) {
        assert.fail('`interception.response` is undefined.')
      }
      cy.get(interception.request.body.attachedToMissionAtUtc).should('not.be.null')
      cy.get(interception.request.body.detachedToMissionAtUtc).should('not.be.null')
      const reportingId = interception.request.body.id
      assert.deepInclude(omit(interception.request.body, 'reportingSources[0].id'), {
        openBy: 'XYZ',
        reportingSources: [
          {
            controlUnitId: null,
            displayedSource: 'Sémaphore de Dieppe',
            reportingId,
            semaphoreId: 35,
            sourceName: null,
            sourceType: 'SEMAPHORE'
          }
        ],
        reportType: 'INFRACTION_SUSPICION',
        targetDetails: [],
        targetType: 'COMPANY',
        validityTime: 24
      })
    })
  })

  it('An attached mission can be reinitialize during reporting creation', () => {
    // Given
    cy.clickButton('Chercher des signalements')
    cy.clickButton('Ajouter un signalement')
    cy.intercept('PUT', '/bff/v1/reportings').as('createReporting')

    // When
    cy.fill('Nom du Sémaphore', 'Sémaphore de Dieppe')

    cy.getDataCy('reporting-target-type').click({ force: true })
    cy.get('div[role="option"]').contains('Personne morale').click()

    cy.clickButton('Ajouter un point')
    cy.get('#root').click(350, 690, { timeout: 10000 })
    cy.clickButton('Valider le point')

    cy.get('.rs-radio').find('label').contains('Infraction').click()

    cy.fill('Thématiques et sous-thématiques', ['Remise en état après occupation du DPM'])
    cy.fill('Tags et sous-tags', ['Mixte'])

    cy.wait(500)
    cy.clickButton('Lier à une mission existante')
    cy.get('#root').click(582, 546)
    cy.wait(1000)
    cy.clickButton('Réinitialiser')
    cy.fill('Saisi par', 'XYZ')

    // Then
    cy.wait('@createReporting').then(({ response }) => {
      expect(response && response.statusCode).equal(201)
      const responseBody = response && response.body
      expect(responseBody.missionId).equal(null)
      expect(responseBody.attachedMission).equal(null)
    })
  })

  it('A reporting can be created with withVHFAnswer only for `mouillage individuel` theme', () => {
    cy.clickButton('Chercher des signalements')
    cy.clickButton('Ajouter un signalement')

    cy.intercept('PUT', '/bff/v1/reportings').as('createReporting')
    cy.intercept('PUT', '/bff/v1/reportings/*').as('updateReporting')

    cy.get('.Element-Legend').contains('Réponse à la VHF').should('not.exist')

    cy.fill('Source (1)', 'Autre')
    cy.fill('Nom, société ...', 'Nom de ma société')

    cy.clickButton('Ajouter un point')
    cy.get('#root').click(450, 690, { timeout: 10000 })
    cy.clickButton('Valider le point')
    cy.fill('Type de signalement', 'Observation')

    cy.fill('Thématiques et sous-thématiques', ['Mouillage réglementé par AMP'])
    cy.fill('Tags et sous-tags', ['Mixte'])

    cy.get('.Element-Legend').contains('Réponse à la VHF').should('be.visible')
    cy.fill('Réponse à la VHF', 'Oui')

    cy.fill('Saisi par', 'XYZ')

    cy.wait(500)

    cy.wait('@createReporting').then(({ request, response }) => {
      expect(request.body.theme.id).equal(100)
      expect(request.body.withVHFAnswer).equal(true)

      expect(response && response.statusCode).equal(201)
      expect(response?.body.theme.id).equal(100)
      expect(response?.body.withVHFAnswer).equal(true)
    })

    // we update reporting theme and clean `withVHFAnswer` field
    cy.fill('Thématiques et sous-thématiques', ["Prospection d'un bien culturel maritime"])

    cy.wait('@updateReporting').then(({ response }) => {
      expect(response && response.statusCode).equal(200)
      expect(response?.body.theme.id).equal(104)
      expect(response?.body.theme.subThemes[0].id).equal(299)
      expect(response?.body.withVHFAnswer).equal(null)
    })

    // delete reporting
    cy.clickButton('Supprimer le signalement')
    cy.clickButton('Confirmer la suppression')
  })

  it('Should save target detail when vessel type is "VESSEL" and retrieve repeated infractions from previous envActions and suspicions of infraction', () => {
    cy.clickButton('Chercher des signalements')
    cy.clickButton('Ajouter un signalement')
    createReporting().then(({ response: createdResponse }) => {
      const reporting = createdResponse?.body
      cy.intercept('PUT', `/bff/v1/reportings/${reporting.id}`).as('updateReporting')

      // Fill in the vessel informations
      cy.fill('Type de cible', 'Véhicule')
      cy.fill('Type de véhicule', 'Navire')
      cy.fill('Navire absent de la base de données', true)
      cy.fill('MMSI', '123456789')
      cy.contains("0 susp. d'infraction")
      cy.contains('1 infraction')
      cy.contains('1 PV')
      cy.fill('Nom du navire', 'BALTIK')
      cy.fill('IMO', 'IMO123')
      cy.fill('Nom du capitaine', 'John Doe')
      cy.fill('Immatriculation', 'ABC123')
      cy.fill('Taille', 45)
      cy.fill('Type de navire', 'Commerce')

      cy.waitForLastRequest(
        '@updateReporting',
        {
          body: {
            targetDetails: [
              {
                controlledPersonIdentity: 'John Doe',
                imo: 'IMO123',
                mmsi: '123456789',
                registrationNumber: 'ABC123',
                vesselName: 'BALTIK',
                vesselSize: 45,
                vesselType: 'COMMERCIAL'
              }
            ],
            targetType: 'VEHICLE',
            vehicleType: 'VESSEL'
          }
        },
        12,
        0,
        response => {
          // check response
          const reportingUpdated = response?.body.targetDetails[0]
          expect(response && response.statusCode).equal(200)
          expect(response?.body.vehicleType).equal('VESSEL')
          expect(response?.body.targetType).equal('VEHICLE')
          expect(reportingUpdated.mmsi).equal('123456789')
          expect(reportingUpdated.vesselName).equal('BALTIK')
          expect(reportingUpdated.imo).equal('IMO123')
          expect(reportingUpdated.controlledPersonIdentity).equal('John Doe')
          expect(reportingUpdated.registrationNumber).equal('ABC123')
          expect(reportingUpdated.vesselSize).equal(45)
          expect(reportingUpdated.vesselType).equal('COMMERCIAL')

          // clean
          cy.wait(250)
          cy.clickButton('Supprimer le signalement')
          cy.clickButton('Confirmer la suppression')
        }
      )
    })
  })

  it('Should display message when target identification fields not completed and theme is "Mouillage Individuel"', () => {
    cy.clickButton('Chercher des signalements')
    cy.clickButton('Ajouter un signalement')
    createReporting().then(({ response: createdResponse }) => {
      const reporting = createdResponse?.body
      cy.intercept('PUT', `/bff/v1/reportings/${reporting.id}`).as('updateReporting')

      // update theme to "Mouillage Individuel"
      cy.fill('Thématiques et sous-thématiques', ['Mouillage réglementé par AMP'])
      cy.fill('Tags et sous-tags', ['Mixte'])

      // Fill in the vessel informations
      cy.fill('Type de cible', 'Véhicule')
      cy.fill('Type de véhicule', 'Véhicule aérien')
      cy.getDataCy('reporting-target-info-message').should('not.exist')

      cy.fill('Type de véhicule', 'Navire')
      cy.fill('Navire absent de la base de données', true)
      cy.getDataCy('reporting-target-info-message').should('exist')

      cy.fill('MMSI', '123456789')
      cy.fill('Nom du navire', 'BALTIK')
      cy.fill('Taille', 45)
      cy.fill('Type de navire', 'Commerce')
      cy.getDataCy('reporting-target-info-message').should('not.exist')

      cy.clickButton('Ajouter une cible')
      cy.getDataCy('vessel-unknown-checkbox-targetDetails.1').click()
      cy.getDataCy('reporting-target-info-message').should('exist')

      cy.get('input[name="targetDetails.1.imo"]').type('123456789', { force: true })
      cy.get('input[id="targetDetails.1.vesselSize"]').type('12', { force: true })
      cy.get('input[name="targetDetails.1.vesselName"]').type('BALTIK', { force: true })
      cy.get('input[name="targetDetails.1.vesselType"]').click({ force: true })
      cy.get('span[title="Moteur"]').click({ force: true })
      cy.getDataCy('reporting-target-info-message').should('not.exist')

      // clean
      cy.wait(250)
      cy.clickButton('Supprimer le signalement')
      cy.clickButton('Confirmer la suppression')
    })
  })
})
