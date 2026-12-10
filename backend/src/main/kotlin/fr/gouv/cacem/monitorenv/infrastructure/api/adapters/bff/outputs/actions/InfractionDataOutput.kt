package fr.gouv.cacem.monitorenv.infrastructure.api.adapters.bff.outputs.actions

import fr.gouv.cacem.monitorenv.domain.entities.mission.envAction.envActionControl.infraction.InfractionEntity
import fr.gouv.cacem.monitorenv.domain.entities.mission.envAction.envActionControl.infraction.InfractionTypeEnum

data class InfractionDataOutput(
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
    companion object {
        fun fromInfractionEntity(infraction: InfractionEntity): InfractionDataOutput =
            InfractionDataOutput(
                id = infraction.id,
                natinf = infraction.natinf,
                observations = infraction.observations,
                registrationNumber = infraction.registrationNumber,
                companyName = infraction.companyName,
                imo = infraction.imo,
                infractionType = infraction.infractionType,
                mmsi = infraction.mmsi,
                nbTarget = infraction.nbTarget,
                controlledPersonIdentity = infraction.controlledPersonIdentity,
                vesselBatchId = infraction.vesselBatchId,
                vesselFlag = infraction.vesselFlag,
                vesselName = infraction.vesselName,
                vesselRowNumber = infraction.vesselRowNumber,
                vesselShipId = infraction.vesselShipId,
                vesselSize = infraction.vesselSize,
                vesselType = infraction.vesselType,
                offenseReport = infraction.offenseReport,
                otherReport = infraction.otherReport,
                otherReportName = infraction.otherReportName,
                seizure = infraction.seizure,
                seizedItem = infraction.seizedItem,
                administrativeReport = infraction.administrativeReport,
                administrativeBreachReport = infraction.administrativeBreachReport,
                otherAdministrativeReport = infraction.otherAdministrativeReport,
                otherAdministrativeReportName = infraction.otherAdministrativeReportName,
                formalNotice = infraction.formalNotice,
                fixedFine = infraction.fixedFine,
                judgment = infraction.judgment,
                administrativeSanction = infraction.administrativeSanction,
                alternativeToProsecution = infraction.alternativeToProsecution,
                regularization = infraction.regularization,
            )
    }
}
