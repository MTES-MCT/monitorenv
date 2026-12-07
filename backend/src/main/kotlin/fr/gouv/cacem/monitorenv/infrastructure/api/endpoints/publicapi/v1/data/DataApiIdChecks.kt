package fr.gouv.cacem.monitorenv.infrastructure.api.endpoints.publicapi.v1.data

import fr.gouv.cacem.monitorenv.domain.exceptions.BackendUsageErrorCode
import fr.gouv.cacem.monitorenv.domain.exceptions.BackendUsageException

/**
 * Id checks of the data API PUT endpoints. A wrong id is answered with a
 * 400 `UNVALID_PROPERTY` error, so that a PUT never creates an entity by mistake
 * or updates another one than the one in the path.
 */
internal fun checkIdForCreation(bodyId: Int?) {
    if (bodyId != null) {
        throw BackendUsageException(
            code = BackendUsageErrorCode.UNVALID_PROPERTY,
            message = "`id` must be null to create an entity, use PUT /{id} to update it.",
            data = mapOf("id" to bodyId),
        )
    }
}

internal fun checkIdForUpdate(
    bodyId: Int?,
    pathId: Int,
) {
    if (bodyId != pathId) {
        throw BackendUsageException(
            code = BackendUsageErrorCode.UNVALID_PROPERTY,
            message = "Body id ('$bodyId') doesn't match path id ('$pathId').",
            data = mapOf("bodyId" to bodyId, "pathId" to pathId),
        )
    }
}
