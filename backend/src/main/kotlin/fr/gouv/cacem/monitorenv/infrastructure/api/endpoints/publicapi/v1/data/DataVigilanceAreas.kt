package fr.gouv.cacem.monitorenv.infrastructure.api.endpoints.publicapi.v1.data

import fr.gouv.cacem.monitorenv.domain.use_cases.vigilanceArea.CreateOrUpdateVigilanceArea
import fr.gouv.cacem.monitorenv.domain.use_cases.vigilanceArea.GetVigilanceAreaById
import fr.gouv.cacem.monitorenv.infrastructure.api.adapters.bff.inputs.vigilanceArea.VigilanceAreaDataInput
import fr.gouv.cacem.monitorenv.infrastructure.api.adapters.bff.outputs.vigilanceAreas.VigilanceAreaDataOutput
import io.swagger.v3.oas.annotations.Operation
import io.swagger.v3.oas.annotations.tags.Tag
import jakarta.websocket.server.PathParam
import org.springframework.http.ResponseEntity
import org.springframework.web.bind.annotation.GetMapping
import org.springframework.web.bind.annotation.PathVariable
import org.springframework.web.bind.annotation.PutMapping
import org.springframework.web.bind.annotation.RequestBody
import org.springframework.web.bind.annotation.RequestMapping
import org.springframework.web.bind.annotation.RestController

/**
 * Data API (`x-api-key` header, see `monitorenv.api.data`) : same use cases,
 * inputs and outputs as the `/bff/v1/vigilance_areas` endpoints.
 *
 * A PUT replaces the whole vigilance area : get it first, change it, then send it
 * whole.
 */
@RestController
@RequestMapping("/api/v1/data/vigilance_areas")
@Tag(name = "Data API.Vigilance Areas")
class DataVigilanceAreas(
    private val createOrUpdateVigilanceArea: CreateOrUpdateVigilanceArea,
    private val getVigilanceAreaById: GetVigilanceAreaById,
) {
    @GetMapping("/{vigilanceAreaId}")
    @Operation(summary = "Get a vigilance area by id")
    fun get(
        @PathParam("Vigilance area id")
        @PathVariable(name = "vigilanceAreaId")
        vigilanceAreaId: Int,
    ): ResponseEntity<VigilanceAreaDataOutput> =
        getVigilanceAreaById
            .execute(vigilanceAreaId)
            ?.let { ResponseEntity.ok(VigilanceAreaDataOutput.fromVigilanceArea(it)) }
            ?: ResponseEntity.notFound().build()

    @PutMapping("", consumes = ["application/json"])
    @Operation(summary = "Create a vigilance area")
    fun create(
        @RequestBody createVigilanceAreaDataInput: VigilanceAreaDataInput,
    ): VigilanceAreaDataOutput {
        checkIdForCreation(createVigilanceAreaDataInput.id)

        return save(createVigilanceAreaDataInput)
    }

    @PutMapping("/{vigilanceAreaId}", consumes = ["application/json"])
    @Operation(summary = "Update a vigilance area")
    fun update(
        @PathParam("Vigilance area id")
        @PathVariable(name = "vigilanceAreaId")
        vigilanceAreaId: Int,
        @RequestBody updateVigilanceAreaDataInput: VigilanceAreaDataInput,
    ): VigilanceAreaDataOutput {
        checkIdForUpdate(bodyId = updateVigilanceAreaDataInput.id, pathId = vigilanceAreaId)

        return save(updateVigilanceAreaDataInput)
    }

    private fun save(vigilanceAreaDataInput: VigilanceAreaDataInput): VigilanceAreaDataOutput =
        VigilanceAreaDataOutput.fromVigilanceArea(
            vigilanceArea = createOrUpdateVigilanceArea.execute(vigilanceAreaDataInput.toVigilanceAreaEntity()),
        )
}
