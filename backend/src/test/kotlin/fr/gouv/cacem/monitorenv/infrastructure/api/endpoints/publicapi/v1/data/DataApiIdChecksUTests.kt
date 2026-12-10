package fr.gouv.cacem.monitorenv.infrastructure.api.endpoints.publicapi.v1.data

import fr.gouv.cacem.monitorenv.domain.exceptions.BackendUsageErrorCode
import fr.gouv.cacem.monitorenv.domain.exceptions.BackendUsageException
import org.assertj.core.api.Assertions.assertThat
import org.assertj.core.api.Assertions.assertThatCode
import org.assertj.core.api.Assertions.catchThrowableOfType
import org.junit.jupiter.api.Test

class DataApiIdChecksUTests {
    @Test
    fun `creation should accept a null id`() {
        assertThatCode { checkIdForCreation(null) }.doesNotThrowAnyException()
    }

    @Test
    fun `creation should refuse an id`() {
        val exception = catchThrowableOfType(BackendUsageException::class.java) { checkIdForCreation(12) }

        assertThat(exception.code).isEqualTo(BackendUsageErrorCode.UNVALID_PROPERTY)
    }

    @Test
    fun `update should accept the same id in body and path`() {
        assertThatCode { checkIdForUpdate(bodyId = 12, pathId = 12) }.doesNotThrowAnyException()
    }

    @Test
    fun `update should refuse a different or missing id in body`() {
        val differentId = catchThrowableOfType(BackendUsageException::class.java) { checkIdForUpdate(13, 12) }
        val missingId = catchThrowableOfType(BackendUsageException::class.java) { checkIdForUpdate(null, 12) }

        assertThat(differentId.code).isEqualTo(BackendUsageErrorCode.UNVALID_PROPERTY)
        assertThat(missingId.code).isEqualTo(BackendUsageErrorCode.UNVALID_PROPERTY)
    }
}
