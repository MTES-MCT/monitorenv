package fr.gouv.cacem.monitorenv.infrastructure.api.adapters.bff.outputs.actions

import fr.gouv.cacem.monitorenv.domain.entities.mission.envAction.ActionTypeEnum
import fr.gouv.cacem.monitorenv.domain.entities.mission.envAction.envActionControl.EnvActionControlWithInfractionsEntity
import java.time.ZonedDateTime
import java.util.UUID

data class EnvActionControlWithInfractionsDataOutput(
    val actionStartDateTimeUtc: ZonedDateTime? = null,
    val actionType: ActionTypeEnum = ActionTypeEnum.CONTROL,
    val controlUnits: List<String>? = listOf(),
    val id: UUID?,
    val infractions: List<InfractionDataOutput>? = listOf(),
    val missionId: Int? = null,
    val themes: List<String>? = listOf(),
) {
    companion object {
        fun fromEnvActionControlWithInfractionsEntity(
            envActionControlWithInfractionsEntity: EnvActionControlWithInfractionsEntity,
        ) = EnvActionControlWithInfractionsDataOutput(
            id = envActionControlWithInfractionsEntity.id,
            actionStartDateTimeUtc = envActionControlWithInfractionsEntity.actionStartDateTimeUtc,
            missionId = envActionControlWithInfractionsEntity.missionId,
            infractions =
                envActionControlWithInfractionsEntity.infractions?.map {
                    InfractionDataOutput.fromInfractionEntity(
                        it,
                    )
                },
            themes = envActionControlWithInfractionsEntity.themes,
            controlUnits = envActionControlWithInfractionsEntity.controlUnits,
        )
    }
}
