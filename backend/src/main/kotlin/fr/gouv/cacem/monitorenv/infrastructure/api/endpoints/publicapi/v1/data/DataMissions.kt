package fr.gouv.cacem.monitorenv.infrastructure.api.endpoints.publicapi.v1.data

import fr.gouv.cacem.monitorenv.domain.use_cases.missions.CreateOrUpdateMissionWithActionsAndAttachedReporting
import fr.gouv.cacem.monitorenv.domain.use_cases.missions.GetFullMissionWithFishAndRapportNavActions
import fr.gouv.cacem.monitorenv.infrastructure.api.adapters.bff.inputs.missions.CreateOrUpdateMissionDataInput
import fr.gouv.cacem.monitorenv.infrastructure.api.adapters.bff.outputs.missions.MissionDataOutput
import io.swagger.v3.oas.annotations.Operation
import io.swagger.v3.oas.annotations.tags.Tag
import jakarta.websocket.server.PathParam
import org.springframework.http.HttpStatus
import org.springframework.http.ResponseEntity
import org.springframework.web.bind.annotation.GetMapping
import org.springframework.web.bind.annotation.PathVariable
import org.springframework.web.bind.annotation.PutMapping
import org.springframework.web.bind.annotation.RequestBody
import org.springframework.web.bind.annotation.RequestMapping
import org.springframework.web.bind.annotation.RestController

/**
 * Data API (`x-api-key` header, see `monitorenv.api.data`) : same use cases,
 * inputs and outputs as the `/bff/v1/missions` endpoints.
 *
 * A PUT replaces the whole mission : get it first, change it, then send it whole.
 */
@RestController
@RequestMapping("/api/v1/data/missions")
@Tag(name = "Data API.Missions")
class DataMissions(
    private val createOrUpdateMissionWithActionsAndAttachedReporting:
        CreateOrUpdateMissionWithActionsAndAttachedReporting,
    private val getFullMissionWithFishAndRapportNavActions: GetFullMissionWithFishAndRapportNavActions,
) {
    @GetMapping("/{missionId}")
    @Operation(summary = "Get a mission by id")
    fun get(
        @PathParam("Mission id")
        @PathVariable(name = "missionId")
        missionId: Int,
    ): ResponseEntity<MissionDataOutput> {
        val (fishActionsApiResponds, mission) = getFullMissionWithFishAndRapportNavActions.execute(missionId)

        return ResponseEntity
            .status(if (fishActionsApiResponds) HttpStatus.OK else HttpStatus.PARTIAL_CONTENT)
            .body(MissionDataOutput.fromMissionDTO(mission))
    }

    @PutMapping("", consumes = ["application/json"])
    @Operation(summary = "Create a mission")
    fun create(
        @RequestBody createMissionDataInput: CreateOrUpdateMissionDataInput,
    ): ResponseEntity<MissionDataOutput> {
        checkIdForCreation(createMissionDataInput.id)

        return save(createMissionDataInput)
    }

    @PutMapping("/{missionId}", consumes = ["application/json"])
    @Operation(summary = "Update a mission")
    fun update(
        @PathParam("Mission id")
        @PathVariable(name = "missionId")
        missionId: Int,
        @RequestBody updateMissionDataInput: CreateOrUpdateMissionDataInput,
    ): ResponseEntity<MissionDataOutput> {
        checkIdForUpdate(bodyId = updateMissionDataInput.id, pathId = missionId)

        return save(updateMissionDataInput)
    }

    private fun save(missionDataInput: CreateOrUpdateMissionDataInput): ResponseEntity<MissionDataOutput> {
        val (fishActionsApiResponds, mission) =
            createOrUpdateMissionWithActionsAndAttachedReporting.execute(
                mission = missionDataInput.toMissionEntity(),
                attachedReportingIds = missionDataInput.attachedReportingIds,
                envActionsAttachedToReportingIds = missionDataInput.getEnvActionsAttachedToReportings(),
            )

        return ResponseEntity
            .status(if (fishActionsApiResponds) HttpStatus.OK else HttpStatus.PARTIAL_CONTENT)
            .body(MissionDataOutput.fromMissionDTO(mission))
    }
}
