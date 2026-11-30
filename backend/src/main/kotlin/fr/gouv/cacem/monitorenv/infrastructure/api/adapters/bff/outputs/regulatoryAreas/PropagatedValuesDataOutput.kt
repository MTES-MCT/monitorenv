package fr.gouv.cacem.monitorenv.infrastructure.api.adapters.bff.outputs.regulatoryAreas

import fr.gouv.cacem.monitorenv.domain.entities.regulatoryArea.PropagatedValuesEntity
import fr.gouv.cacem.monitorenv.infrastructure.api.adapters.bff.outputs.tags.TagOutput
import fr.gouv.cacem.monitorenv.infrastructure.api.adapters.bff.outputs.themes.ThemeOutput

data class PropagatedValuesDataOutput(
    val authorizationPeriods: String?,
    val prohibitionPeriods: String?,
    val resume: String?,
    val tags: List<TagOutput>,
    val themes: List<ThemeOutput>,
) {
    companion object {
        fun fromPropagatedValuesEntity(values: PropagatedValuesEntity) =
            PropagatedValuesDataOutput(
                authorizationPeriods = values.authorizationPeriods,
                prohibitionPeriods = values.prohibitionPeriods,
                resume = values.resume,
                tags = values.tags.map { TagOutput.fromTagEntity(it) },
                themes = values.themes.map { ThemeOutput.fromThemeEntity(it) },
            )
    }
}
