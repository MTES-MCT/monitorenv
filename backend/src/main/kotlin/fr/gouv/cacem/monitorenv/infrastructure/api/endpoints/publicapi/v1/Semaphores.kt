package fr.gouv.cacem.monitorenv.infrastructure.api.endpoints.publicapi.v1

import fr.gouv.cacem.monitorenv.domain.use_cases.semaphores.GetAllSemaphores
import fr.gouv.cacem.monitorenv.domain.use_cases.semaphores.GetSemaphoreById
import fr.gouv.cacem.monitorenv.infrastructure.api.adapters.publicapi.outputs.semaphores.SemaphoreDataOutput
import io.swagger.v3.oas.annotations.Operation
import io.swagger.v3.oas.annotations.tags.Tag
import jakarta.websocket.server.PathParam
import org.springframework.web.bind.annotation.GetMapping
import org.springframework.web.bind.annotation.PathVariable
import org.springframework.web.bind.annotation.RequestMapping
import org.springframework.web.bind.annotation.RestController

@RestController
@RequestMapping("/api/v1/semaphores")
@Tag(description = "API Semaphores", name = "Public.Semaphores")
class Semaphores(
    private val getAllSemaphores: GetAllSemaphores,
    private val getSemaphoreById: GetSemaphoreById,
) {
    @GetMapping("/{semaphoreId}")
    @Operation(summary = "Get semaphore by Id")
    fun get(
        @PathParam("semaphore id")
        @PathVariable(name = "semaphoreId")
        semaphoreId: Int,
    ): SemaphoreDataOutput {
        val semaphore = getSemaphoreById.execute(semaphoreId)
        return SemaphoreDataOutput.Companion.fromSemaphoreEntity(semaphore)
    }

    @GetMapping("")
    @Operation(summary = "Get all semaphores")
    fun getAll(): List<SemaphoreDataOutput> {
        val semaphores = getAllSemaphores.execute()
        return semaphores.map { SemaphoreDataOutput.Companion.fromSemaphoreEntity(it) }
    }
}
