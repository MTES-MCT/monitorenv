package fr.gouv.cacem.monitorenv.infrastructure.api.adapters.bff.inputs.missions

import fr.gouv.cacem.monitorenv.domain.entities.mission.envAction.envActionControl.infraction.InfractionEntity
import fr.gouv.cacem.monitorenv.domain.entities.mission.envAction.envActionControl.infraction.InfractionTypeEnum

data class MissionEnvActionControlInfractionDataInput(
    val id: String,
    // Target
    val companyName: String? = null,
    val controlledPersonIdentity: String? = null,
    val imo: String? = null,
    val infractionType: InfractionTypeEnum,
    val mmsi: String? = null,
    val natinf: List<String>? = listOf(),
    val nbTarget: Int,
    val observations: String? = null,
    val registrationNumber: String? = null,
    val vesselBatchId: Int? = null,
    val vesselFlag: String? = null,
    val vesselName: String? = null,
    val vesselRowNumber: Int? = null,
    val vesselShipId: Int? = null,
    val vesselSize: Number? = null,
    val vesselType: String? = null,
    // Judiciaire
    val offenseReport: Boolean = false,
    val otherReport: Boolean = false,
    val otherReportName: String? = null,
    val seizure: Boolean = false,
    val seizedItem: String? = null,
    // Administrative
    val administrativeReport: Boolean = false,
    val administrativeBreachReport: Boolean = false,
    val otherAdministrativeReport: Boolean = false,
    val otherAdministrativeReportName: String? = null,
    // Legal aftermath
    val formalNotice: Boolean = false,
    val fixedFine: Boolean = false,
    val judgment: Boolean = false,
    val administrativeSanction: Boolean = false,
    val alternativeToProsecution: Boolean = false,
    val regularization: Boolean = false,
) {
    fun toInfractionEntity() =
        InfractionEntity(
            id = id,
            companyName = companyName,
            controlledPersonIdentity = controlledPersonIdentity,
            imo = imo,
            infractionType = infractionType,
            mmsi = mmsi,
            natinf = natinf,
            nbTarget = nbTarget,
            observations = observations,
            registrationNumber = registrationNumber,
            vesselBatchId = vesselBatchId,
            vesselFlag = vesselFlag,
            vesselName = vesselName,
            vesselRowNumber = vesselRowNumber,
            vesselShipId = vesselShipId,
            vesselSize = vesselSize,
            vesselType = vesselType,
            offenseReport = offenseReport,
            otherReport = otherReport,
            otherReportName = otherReportName,
            seizure = seizure,
            seizedItem = seizedItem,
            administrativeReport = administrativeReport,
            administrativeBreachReport = administrativeBreachReport,
            otherAdministrativeReport = otherAdministrativeReport,
            otherAdministrativeReportName = otherAdministrativeReportName,
            formalNotice = formalNotice,
            fixedFine = fixedFine,
            judgment = judgment,
            administrativeSanction = administrativeSanction,
            alternativeToProsecution = alternativeToProsecution,
            regularization = regularization,
        )
}
