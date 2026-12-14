package fr.gouv.cacem.monitorenv.infrastructure.api.adapters.publicapi.outputs.actions

import fr.gouv.cacem.monitorenv.domain.entities.mission.envAction.envActionControl.infraction.AdministrativeResponseEnum
import fr.gouv.cacem.monitorenv.domain.entities.mission.envAction.envActionControl.infraction.FormalNoticeEnum
import fr.gouv.cacem.monitorenv.domain.entities.mission.envAction.envActionControl.infraction.InfractionEntity
import fr.gouv.cacem.monitorenv.domain.entities.mission.envAction.envActionControl.infraction.InfractionTypeEnum
import fr.gouv.cacem.monitorenv.domain.entities.mission.envAction.envActionControl.infraction.SeizureTypeEnum

data class InfractionDataOutput(
    val id: String,
    val administrativeResponse: AdministrativeResponseEnum?,
    val natinf: List<String>? = listOf(),
    val observations: String? = null,
    val registrationNumber: String? = null,
    val relevantCourt: String? = null,
    val companyName: String? = null,
    val imo: String? = null,
    val infractionType: InfractionTypeEnum,
    val formalNotice: FormalNoticeEnum,
    val mmsi: String? = null,
    val nbTarget: Int,
    val controlledPersonIdentity: String? = null,
    val seizure: SeizureTypeEnum,
    val vesselBatchId: Int? = null,
    val vesselFlag: String? = null,
    val vesselName: String? = null,
    val vesselRowNumber: Int? = null,
    val vesselShipId: Int? = null,
    val vesselSize: Number? = null,
    val vesselType: String? = null,
) {
    companion object {
        fun fromInfractionEntity(infraction: InfractionEntity): InfractionDataOutput =
            InfractionDataOutput(
                id = infraction.id,
                administrativeResponse =
                    when {
                        infraction.administrativeSanction -> AdministrativeResponseEnum.SANCTION
                        infraction.regularization -> AdministrativeResponseEnum.REGULARIZATION
                        else -> AdministrativeResponseEnum.NONE
                    },
                natinf = infraction.natinf,
                observations = infraction.observations,
                registrationNumber = infraction.registrationNumber,
                companyName = infraction.companyName,
                imo = infraction.imo,
                infractionType = infraction.infractionType,
                formalNotice =
                    if (infraction.formalNotice) FormalNoticeEnum.YES else FormalNoticeEnum.NO,
                mmsi = infraction.mmsi,
                nbTarget = infraction.nbTarget,
                controlledPersonIdentity = infraction.controlledPersonIdentity,
                seizure =
                    if (infraction.seizure) SeizureTypeEnum.YES else SeizureTypeEnum.NO,
                vesselBatchId = infraction.vesselBatchId,
                vesselFlag = infraction.vesselFlag,
                vesselName = infraction.vesselName,
                vesselRowNumber = infraction.vesselRowNumber,
                vesselShipId = infraction.vesselShipId,
                vesselSize = infraction.vesselSize,
                vesselType = infraction.vesselType,
            )
    }
}
