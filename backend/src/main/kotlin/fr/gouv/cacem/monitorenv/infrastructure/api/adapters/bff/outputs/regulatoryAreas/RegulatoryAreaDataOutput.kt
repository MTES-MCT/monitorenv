package fr.gouv.cacem.monitorenv.infrastructure.api.adapters.bff.outputs.regulatoryAreas

import fr.gouv.cacem.monitorenv.domain.entities.regulatoryArea.AdditionalRefRegEntity
import fr.gouv.cacem.monitorenv.domain.entities.regulatoryArea.PropagatedFieldEnum
import fr.gouv.cacem.monitorenv.domain.entities.regulatoryArea.RegulatoryAreaEntity
import fr.gouv.cacem.monitorenv.domain.entities.regulatoryArea.ScaleEnum
import fr.gouv.cacem.monitorenv.infrastructure.api.adapters.bff.outputs.tags.TagOutput
import fr.gouv.cacem.monitorenv.infrastructure.api.adapters.bff.outputs.themes.ThemeOutput
import org.locationtech.jts.geom.MultiPolygon
import java.time.ZonedDateTime

/**
 * The resume, periods, themes and tags are the displayed values: for the inherited fields, the value of the group
 * is added to the own value. The own values, edited in the regulatory area form, are in [ownValues].
 */
data class RegulatoryAreaDataOutput(
    val id: Int,
    val authorizationPeriods: String? = null,
    val creation: ZonedDateTime? = null,
    val date: ZonedDateTime? = null,
    val dateFin: ZonedDateTime? = null,
    val editeur: String? = null,
    val editionBo: ZonedDateTime? = null,
    val editionCacem: ZonedDateTime? = null,
    val facade: String? = null,
    val extent: DoubleArray? = null,
    val geom: MultiPolygon? = null,
    val inheritedFields: List<PropagatedFieldEnum> = listOf(),
    val isNew: Boolean = false,
    val isUpdatedRecently: Boolean = false,
    val hasGeomChangedRecently: Boolean = false,
    val layerName: String? = null,
    val location: String?,
    val observation: String? = null,
    val ownValues: PropagatedValuesDataOutput? = null,
    val additionalRefReg: List<AdditionalRefRegEntity>? = listOf(),
    val plan: String? = null,
    val polyName: String? = null,
    val prohibitionPeriods: String? = null,
    val propagatedFields: List<PropagatedFieldEnum> = listOf(),
    val refReg: String? = null,
    val resume: String? = null,
    val source: String? = null,
    val scale: ScaleEnum? = null,
    val tags: List<TagOutput>,
    val themes: List<ThemeOutput>,
    val type: String? = null,
    val url: String? = null,
) {
    companion object {
        fun fromRegulatoryAreaEntity(
            regulatoryArea: RegulatoryAreaEntity,
            withGeom: Boolean = true,
        ): RegulatoryAreaDataOutput {
            val displayedValues = regulatoryArea.displayedValues

            return RegulatoryAreaDataOutput(
                id = regulatoryArea.id,
                creation = regulatoryArea.creation,
                date = regulatoryArea.date,
                dateFin = regulatoryArea.dateFin,
                editeur = regulatoryArea.editeur,
                editionBo = regulatoryArea.editionBo,
                editionCacem = regulatoryArea.editionCacem,
                extent = regulatoryArea.extent,
                facade = regulatoryArea.facade,
                geom = if (withGeom) regulatoryArea.geom else null,
                inheritedFields = regulatoryArea.inheritedFields,
                hasGeomChangedRecently = regulatoryArea.hasGeomChangedRecently(),
                isNew = regulatoryArea.isNew(),
                isUpdatedRecently = regulatoryArea.isRecentlyUpdated(),
                layerName = regulatoryArea.layerName,
                location = regulatoryArea.location,
                observation = regulatoryArea.observation,
                ownValues = PropagatedValuesDataOutput.fromPropagatedValuesEntity(regulatoryArea.ownValues),
                plan = regulatoryArea.plan,
                polyName = regulatoryArea.polyName,
                refReg = regulatoryArea.refReg,
                resume = displayedValues.resume,
                scale = regulatoryArea.scale,
                source = regulatoryArea.source,
                tags = displayedValues.tags.map { TagOutput.fromTagEntity(it) },
                themes = displayedValues.themes.map { ThemeOutput.fromThemeEntity(it) },
                type = regulatoryArea.type,
                url = regulatoryArea.url,
                additionalRefReg = regulatoryArea.additionalRefReg,
                authorizationPeriods = displayedValues.authorizationPeriods,
                prohibitionPeriods = displayedValues.prohibitionPeriods,
                propagatedFields = regulatoryArea.propagatedFields,
            )
        }
    }
}
