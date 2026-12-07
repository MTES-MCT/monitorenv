package fr.gouv.cacem.monitorenv.domain.use_cases.authorization

import com.nhaarman.mockitokotlin2.given
import fr.gouv.cacem.monitorenv.config.OIDCProperties
import fr.gouv.cacem.monitorenv.domain.entities.authorization.UserAuthorization
import fr.gouv.cacem.monitorenv.domain.exceptions.BackendUsageException
import fr.gouv.cacem.monitorenv.domain.hash
import fr.gouv.cacem.monitorenv.domain.repositories.IUserAuthorizationRepository
import org.assertj.core.api.Assertions.assertThat
import org.junit.jupiter.api.Test
import org.junit.jupiter.api.assertThrows
import org.junit.jupiter.api.extension.ExtendWith
import org.mockito.Mockito.mock
import org.springframework.boot.test.system.CapturedOutput
import org.springframework.boot.test.system.OutputCaptureExtension
import java.util.UUID

@ExtendWith(OutputCaptureExtension::class)
class GetAuthorizedUserUTest {
    private val userAuthorizationRepository: IUserAuthorizationRepository = mock()
    private val oidcProperties: OIDCProperties = mock()
    private val getAuthorizedUser = GetAuthorizedUser(userAuthorizationRepository, oidcProperties)

    @Test
    fun `execute should return authorized user when oidc is enabled`(log: CapturedOutput) {
        // Given
        val id = UUID.randomUUID()
        val email = "test@test.com"
        val hashedEmail = hash(email)
        val isSuperUser = true
        given(oidcProperties.enabled).willReturn(true)
        given(userAuthorizationRepository.findByHashedEmail(hashedEmail)).willReturn(
            UserAuthorization(
                id = id,
                hashedEmail,
                isSuperUser,
            ),
        )

        // When
        val user = getAuthorizedUser.execute(email)

        // Then
        assertThat(user.isSuperUser).isEqualTo(isSuperUser)
        assertThat(log.out).contains("Attempt to GET user $hashedEmail")
        assertThat(log.out).contains("Found user $hashedEmail")
    }

    @Test
    fun `execute should return authorized user without email when oidc is not enabled`(log: CapturedOutput) {
        // Given
        given(oidcProperties.enabled).willReturn(false)

        // When
        val user = getAuthorizedUser.execute(null)

        // Then
        assertThat(user.isSuperUser).isEqualTo(true)
        assertThat(user.email).isNull()
    }

    @Test
    fun `execute should throw an error when user does not exist and oidc is enabled`(log: CapturedOutput) {
        // Given
        val email = "test@test.com"
        val hashedEmail = hash(email)
        given(oidcProperties.enabled).willReturn(true)
        given(userAuthorizationRepository.findByHashedEmail(hashedEmail)).willReturn(null)

        // When
        val exception = assertThrows<BackendUsageException> { getAuthorizedUser.execute(email) }

        // Then
        assertThat(log.out).contains("Attempt to GET user $hashedEmail")
        assertThat(exception.message).isEqualTo("User $hashedEmail not found")
    }
}
