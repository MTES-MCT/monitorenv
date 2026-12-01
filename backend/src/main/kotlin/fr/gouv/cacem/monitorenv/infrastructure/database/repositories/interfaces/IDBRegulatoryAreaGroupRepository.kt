package fr.gouv.cacem.monitorenv.infrastructure.database.repositories.interfaces

import fr.gouv.cacem.monitorenv.domain.entities.regulatoryArea.ScaleEnum
import fr.gouv.cacem.monitorenv.infrastructure.database.model.RegulatoryAreaGroupModel
import fr.gouv.cacem.monitorenv.infrastructure.database.model.RegulatoryAreaGroupPk
import fr.gouv.cacem.monitorenv.infrastructure.database.repositories.projections.RegulatoryAreaGroupWithTotal
import org.locationtech.jts.geom.Geometry
import org.springframework.data.jpa.repository.JpaRepository
import org.springframework.data.jpa.repository.Query

interface IDBRegulatoryAreaGroupRepository : JpaRepository<RegulatoryAreaGroupModel, RegulatoryAreaGroupPk> {
    fun deleteAllByGroupId(groupId: Int)

    fun deleteAllByRegulatoryAreaId(regulatoryAreaId: Int)

    @Query(
        value =
            """
            SELECT regulatoryAreaGroup FROM RegulatoryAreaGroupModel regulatoryAreaGroup
            LEFT JOIN regulatoryAreaGroup.regulatoryArea regulatoryArea
            LEFT JOIN regulatoryAreaGroup.group group
            WHERE (:seaFronts IS NULL OR regulatoryArea.facade IN (:seaFronts))
            AND (:themes IS NULL OR EXISTS (
                SELECT 1 FROM ThemeRegulatoryAreaModel themeRegulatoryArea
                WHERE themeRegulatoryArea.theme.id IN (:themes)
                AND (
                    themeRegulatoryArea.regulatoryArea = regulatoryArea
                    OR (
                        themeRegulatoryArea.regulatoryArea = regulatoryAreaGroup.group
                        AND array_position(regulatoryArea.inheritedFields, 'THEMES') > 0
                    )
                )
            ))
            AND (:tags IS NULL OR EXISTS (
                SELECT 1 FROM TagRegulatoryAreaModel tagRegulatoryArea
                WHERE tagRegulatoryArea.tag.id IN (:tags)
                AND (
                    tagRegulatoryArea.regulatoryArea = regulatoryArea
                    OR (
                        tagRegulatoryArea.regulatoryArea = regulatoryAreaGroup.group
                        AND array_position(regulatoryArea.inheritedFields, 'TAGS') > 0
                    )
                )
            ))
            AND (:controlPlan IS NULL OR regulatoryArea.plan LIKE %:controlPlan%)
            AND regulatoryArea.creation IS NOT NULL
            AND (:onlyRecentsAreas IS FALSE OR (
                regulatoryArea.creation >= DATEADD(DAY, -30, CURRENT_TIMESTAMP)
                OR regulatoryArea.editionBo >= DATEADD(DAY, -30, CURRENT_TIMESTAMP)
                OR regulatoryArea.editionCacem >= DATEADD(DAY, -30, CURRENT_TIMESTAMP)
            ))
            AND (:scales IS NULL OR group.scale IN (:scales))
            AND (:extent IS NULL OR intersects(regulatoryArea.geom, :extent) = true)
            AND (:lastModificationFrom IS NULL OR regulatoryArea.editionBo <= CAST(CAST(:lastModificationFrom AS text) AS timestamp))
            AND (:lastModificationTo IS NULL OR regulatoryArea.editionBo >= CAST(CAST(:lastModificationTo AS text) AS timestamp))
            ORDER BY regulatoryAreaGroup.group.layerName, regulatoryAreaGroup.group.location
        """,
    )
    fun findAll(
        controlPlan: String? = null,
        lastModificationFrom: String? = null,
        lastModificationTo: String? = null,
        scales: List<ScaleEnum>? = null,
        seaFronts: List<String>? = null,
        onlyRecentsAreas: Boolean? = false,
        extent: Geometry? = null,
        themes: List<Int>? = null,
        tags: List<Int>? = null,
    ): List<RegulatoryAreaGroupModel>

    @Query(
        value =
            """
            SELECT regulatoryAreaGroup FROM RegulatoryAreaGroupModel regulatoryAreaGroup
            LEFT JOIN regulatoryAreaGroup.regulatoryArea regulatoryArea
            WHERE regulatoryArea.id IN (:ids)
            AND regulatoryArea.creation IS NOT NULL
            ORDER BY
                CASE WHEN :axis = 'NORTH_SOUTH' THEN ST_Y(ST_PointOnSurface(regulatoryArea.geom)) END DESC,
                CASE WHEN :axis = 'SOUTH_NORTH' THEN ST_Y(ST_PointOnSurface(regulatoryArea.geom)) END ASC,
                CASE WHEN :axis = 'WEST_EAST'   THEN ST_X(ST_PointOnSurface(regulatoryArea.geom)) END ASC,
                CASE WHEN :axis = 'EAST_WEST'   THEN ST_X(ST_PointOnSurface(regulatoryArea.geom)) END DESC,
            ST_Y(ST_PointOnSurface(regulatoryArea.geom)) DESC
        """,
    )
    fun findAllCompleteByIds(
        ids: List<Int>,
        axis: String,
    ): List<RegulatoryAreaGroupModel>

    @Query(
        value =
            """
            SELECT regulatoryAreaGroup FROM RegulatoryAreaGroupModel regulatoryAreaGroup
            WHERE regulatoryAreaGroup.group.id IN (:id)
            AND regulatoryAreaGroup.regulatoryArea.creation IS NOT NULL
        """,
    )
    fun findAllByGroupId(id: Int): List<RegulatoryAreaGroupModel>

    @Query(
        value =
            """
            SELECT regulatoryAreaGroup FROM RegulatoryAreaGroupModel regulatoryAreaGroup
            WHERE regulatoryAreaGroup.regulatoryArea.id = :id
            AND regulatoryAreaGroup.regulatoryArea.creation IS NOT NULL
        """,
    )
    fun findAllByRegulatoryAreaId(id: Int): List<RegulatoryAreaGroupModel>

    @Query(
        value =
            """
            SELECT regulatoryAreaGroup FROM RegulatoryAreaGroupModel regulatoryAreaGroup
            WHERE regulatoryAreaGroup.group.layerName = :layerName
                AND regulatoryAreaGroup.group.location = :location
                AND regulatoryAreaGroup.group.creation IS NOT NULL
        """,
    )
    fun findAllByLayerNameAndLocation(
        layerName: String,
        location: String,
    ): List<RegulatoryAreaGroupModel>

    @Query(
        """
        SELECT new fr.gouv.cacem.monitorenv.infrastructure.database.repositories.projections.RegulatoryAreaGroupWithTotal(
            ra,
            COUNT(rag.id.regulatoryAreaId)
        )
        FROM RegulatoryAreaModel ra
        LEFT JOIN RegulatoryAreaGroupModel rag ON rag.id.groupId = ra.id
        WHERE ra.areaType = 'GROUP'
        and ra.layerName IS NOT NULL
        GROUP BY ra
        ORDER BY ra.layerName
    """,
    )
    fun findAllLayerNames(): List<RegulatoryAreaGroupWithTotal>
}
