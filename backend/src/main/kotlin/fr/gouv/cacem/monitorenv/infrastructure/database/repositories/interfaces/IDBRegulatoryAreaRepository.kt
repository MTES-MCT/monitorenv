package fr.gouv.cacem.monitorenv.infrastructure.database.repositories.interfaces

import fr.gouv.cacem.monitorenv.infrastructure.database.model.RegulatoryAreaModel
import org.locationtech.jts.geom.Geometry
import org.springframework.data.jpa.repository.JpaRepository
import org.springframework.data.jpa.repository.Modifying
import org.springframework.data.jpa.repository.Query

interface IDBRegulatoryAreaRepository : JpaRepository<RegulatoryAreaModel, Int> {
    @Query(
        value =
            """
            SELECT ST_AsMVT(tile, 'REGULATORY_ENV_PREVIEW', 4096, 'geom')
            FROM (
                WITH filtered_regs AS (
                    SELECT reg.id, reg.geom_3857, reg.poly_name, displayed.resume, reg.plan, reg.layer_name, reg.location, reg.scale, reg.area AS "area"
                    FROM regulatory_areas_group reg_gr 
                    INNER JOIN regulatory_areas reg ON reg.id = reg_gr.regulatory_area_id
                    LEFT JOIN regulatory_areas gr ON gr.id = reg_gr.group_id
                    JOIN regulatory_areas_with_group_values displayed ON displayed.id = reg.id
                    LEFT JOIN themes_regulatory_areas_with_group_values thr ON reg.id = thr.regulatory_areas_id
                    LEFT JOIN tags_regulatory_areas_with_group_values tr ON reg.id = tr.regulatory_areas_id
                    WHERE reg.geom_3857 && ST_TileEnvelope(:z, :x, :y)
                     AND reg.area_type = 'ZONE'
                     AND (CAST(:seaFronts as text[]) IS NULL OR reg.facade = ANY(CAST(:seaFronts as text[])))
                     AND (:controlPlan IS NULL OR reg.plan LIKE CONCAT('%', :controlPlan, '%'))
                     AND (CAST(:themes as int[]) IS NULL OR thr.themes_id = ANY(CAST(:themes as int[])))
                     AND (CAST(:tags as int[]) IS NULL OR tr.tags_id = ANY(CAST(:tags as int[])))
                     AND (:query IS NULL
                        OR UNACCENT(UPPER(reg.poly_name)) LIKE CONCAT('%', UNACCENT(UPPER(:query)), '%')
                        OR UNACCENT(UPPER(reg.layer_name)) LIKE CONCAT('%', UNACCENT(UPPER(:query)), '%')
                        OR UNACCENT(UPPER(reg.location)) LIKE CONCAT('%', UNACCENT(UPPER(:query)), '%')
                        OR UNACCENT(UPPER(reg.ref_reg)) LIKE CONCAT('%', UNACCENT(UPPER(:query)), '%')
                        OR UNACCENT(UPPER(displayed.resume)) LIKE CONCAT('%', UNACCENT(UPPER(:query)), '%')
                        )
                    AND (:onlyRecentsAreas IS FALSE OR (
                        reg.creation >= CURRENT_TIMESTAMP - INTERVAL '30 days'
                        OR reg.edition_bo >= CURRENT_TIMESTAMP - INTERVAL '30 days'
                        OR reg.edition_cacem >= CURRENT_TIMESTAMP - INTERVAL '30 days'
                        )
                    )
                     AND (CAST(:scales as text[]) IS NULL OR CAST(gr.scale as text) = ANY(CAST(:scales as text[])))
                    AND ((:minX IS NULL OR :minY IS NULL OR :maxX IS NULL OR :maxY IS NULL)
                        OR ST_Intersects(reg.geom_3857, ST_MakeEnvelope(:minX, :minY, :maxX, :maxY, 3857))
                        )
                    )
                SELECT
                    filtered_regs.id as id,
                    CONCAT('REGULATORY_ENV_PREVIEW:', filtered_regs.id) as uid,
                    filtered_regs.area,
                    filtered_regs.poly_name AS "polyName",
                    filtered_regs.layer_name AS "layerName",
                    filtered_regs.location AS "location",
                    filtered_regs.scale AS "scale",
                    filtered_regs.resume as "resume",
                    filtered_regs.plan as "plan",
                    ST_AsMVTGeom(filtered_regs.geom_3857, ST_TileEnvelope(:z, :x, :y), 4096, 64, true) AS geom,
                    true AS "isFilled"
                FROM filtered_regs
            ) AS tile
            WHERE geom IS NOT NULL
        """,
        nativeQuery = true,
    )
    fun findAllAsTiles(
        controlPlan: String? = null,
        seaFronts: Array<String>? = null,
        scales: Array<String>? = null,
        tags: Array<Int>? = null,
        themes: Array<Int>? = null,
        onlyRecentsAreas: Boolean? = false,
        query: String? = null,
        minX: Double? = null,
        minY: Double? = null,
        maxX: Double? = null,
        maxY: Double? = null,
        x: Int,
        y: Int,
        z: Int,
    ): ByteArray

    fun findAllByCreationIsNull(): List<RegulatoryAreaModel>

    @Query(
        value =
            """
            SELECT r.id FROM RegulatoryAreaModel r
            WHERE ST_INTERSECTS(st_setsrid(r.geom, 4326), ST_Buffer(st_setsrid(:geometry, 4326), 0))
            AND r.areaType = 'ZONE' ORDER BY r.id
        """,
    )
    fun findAllIdsByGeom(geometry: Geometry): List<Int>

    @Modifying(clearAutomatically = true, flushAutomatically = true)
    @Query(
        "UPDATE RegulatoryAreaModel SET layerName = :layerName, location = :location, editionBo = CURRENT_TIMESTAMP WHERE id IN (:ids)",
    )
    fun updateLayerNameAndLocationByIds(
        layerName: String?,
        location: String?,
        ids: List<Int>,
    )

    @Query("SELECT GREATEST(COALESCE(MAX(id), 0) + 1, 1000000) from RegulatoryAreaModel")
    fun findNextId(): Int

    @Query(
        value =
            """
            SELECT regulatoryArea from RegulatoryAreaModel regulatoryArea
            WHERE regulatoryArea.layerName = :layerName
                AND (:location IS NULL OR regulatoryArea.location = :location)
                AND regulatoryArea.areaType = 'GROUP'
                AND regulatoryArea.creation IS NOT NULL
        """,
    )
    fun findAllGroupByLayerNameAndLocation(
        layerName: String,
        location: String?,
    ): List<RegulatoryAreaModel>
}
