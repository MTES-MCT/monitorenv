import { TargetTypeEnum } from '../../../src/domain/entities/targetType'

type Options = { mmsi?: string; nbTarget?: number; targetType?: TargetTypeEnum }
export function createInfraction({
  mmsi = '123456789',
  nbTarget = 1,
  targetType = TargetTypeEnum.VEHICLE
}: Options = {}) {
  cy.clickButton('Ajouter une ou plusieurs cibles en infraction')
  addTarget(nbTarget, mmsi, targetType)
  addResult()
}

export function addTarget(nbTarget: number, mmsi: string, targetType: TargetTypeEnum) {
  cy.fill('Nb de cibles avec cette infraction', nbTarget)
  if (targetType === TargetTypeEnum.VEHICLE) {
    cy.fill('Navire absent de la base de données', true)
    cy.fill('MMSI', mmsi)
    cy.fill('Nom du navire', 'BALTIK')
    cy.fill('IMO', 'IMO123')
    cy.fill('Nom du capitaine', 'John Doe')
    cy.fill('Immatriculation', 'ABC123')
    cy.fill('Taille', 45)
    cy.fill('Type de navire', 'Commerce')
  }
}

export function addResult() {
  cy.clickButton('Procédure')
  cy.fill("PV de constatation d'infraction", true)
  cy.fill('Appréhension ou saisie', true)
  cy.fill('Mise en demeure', true)
  cy.fill("Qualification d'infraction (obligatoire sauf si en attente)", ["1508 Execution d'un travail dissimule"])
}
