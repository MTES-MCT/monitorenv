package fr.gouv.cacem.monitorenv.infrastructure.api.endpoints.publicapi.v1.data

import fr.gouv.cacem.monitorenv.domain.use_cases.reportings.CreateOrUpdateReporting
import fr.gouv.cacem.monitorenv.domain.use_cases.reportings.GetReportingById
import fr.gouv.cacem.monitorenv.infrastructure.api.adapters.bff.inputs.reportings.CreateOrUpdateReportingDataInput
import fr.gouv.cacem.monitorenv.infrastructure.api.adapters.bff.outputs.reportings.ReportingDataOutput
import io.swagger.v3.oas.annotations.Operation
import io.swagger.v3.oas.annotations.tags.Tag
import jakarta.websocket.server.PathParam
import org.springframework.http.HttpStatus
import org.springframework.web.bind.annotation.GetMapping
import org.springframework.web.bind.annotation.PathVariable
import org.springframework.web.bind.annotation.PutMapping
import org.springframework.web.bind.annotation.RequestBody
import org.springframework.web.bind.annotation.RequestMapping
import org.springframework.web.bind.annotation.ResponseStatus
import org.springframework.web.bind.annotation.RestController

/**
 * Data API (`x-api-key` header, see `monitorenv.api.data`) : same use cases,
 * inputs and outputs as the `/bff/v1/reportings` endpoints.
 *
 * A PUT replaces the whole reporting : get it first, change it, then send it
 * whole.
 */
@RestController
@RequestMapping("/api/v1/data/reportings")
@Tag(name = "Data API.Reportings")
class DataReportings(
    private val createOrUpdateReporting: CreateOrUpdateReporting,
    private val getReportingById: GetReportingById,
) {
    @GetMapping("/{reportingId}")
    @Operation(summary = "Get a reporting by id")
    fun get(
        @PathParam("Reporting id")
        @PathVariable(name = "reportingId")
        reportingId: Int,
    ): ReportingDataOutput = ReportingDataOutput.fromReportingDTO(getReportingById.execute(reportingId))

    @PutMapping("", consumes = ["application/json"])
    @Operation(summary = "Create a reporting")
    @ResponseStatus(HttpStatus.CREATED)
    fun create(
        @RequestBody createReportingDataInput: CreateOrUpdateReportingDataInput,
    ): ReportingDataOutput {
        checkIdForCreation(createReportingDataInput.id)

        return save(createReportingDataInput)
    }

    @PutMapping("/{reportingId}", consumes = ["application/json"])
    @Operation(summary = "Update a reporting")
    fun update(
        @PathParam("Reporting id")
        @PathVariable(name = "reportingId")
        reportingId: Int,
        @RequestBody updateReportingDataInput: CreateOrUpdateReportingDataInput,
    ): ReportingDataOutput {
        checkIdForUpdate(bodyId = updateReportingDataInput.id, pathId = reportingId)

        return save(updateReportingDataInput)
    }

    private fun save(reportingDataInput: CreateOrUpdateReportingDataInput): ReportingDataOutput =
        ReportingDataOutput.fromReportingDTO(createOrUpdateReporting.execute(reportingDataInput.toReportingEntity()))
}
