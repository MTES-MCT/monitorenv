package fr.gouv.cacem.monitorenv.domain.use_cases.authorization

import fr.gouv.cacem.monitorenv.config.OIDCProperties
import fr.gouv.cacem.monitorenv.config.UseCase
import fr.gouv.cacem.monitorenv.domain.entities.authorization.AuthorizedUser
import fr.gouv.cacem.monitorenv.domain.exceptions.BackendUsageErrorCode
import fr.gouv.cacem.monitorenv.domain.exceptions.BackendUsageException
import fr.gouv.cacem.monitorenv.domain.hash
import fr.gouv.cacem.monitorenv.domain.repositories.IUserAuthorizationRepository
import org.slf4j.LoggerFactory
import java.util.*

@UseCase
class GetAuthorizedUser(
    private val userAuthorizationRepository: IUserAuthorizationRepository,
    private val oidcProperties: OIDCProperties,
) {
    private val logger = LoggerFactory.getLogger(GetAuthorizedUser::class.java)

    fun execute(email: String?): AuthorizedUser {
        if (oidcProperties.enabled == false) {
            return AuthorizedUser(
                id = UUID.randomUUID(),
                email = null,
                isSuperUser = true,
            )
        }
        if (email == null) {
            throw IllegalArgumentException("email cannot be null")
        }
        val hashedEmail = hash(email)
        logger.info("Attempt to GET user $hashedEmail")

        val userEntity = userAuthorizationRepository.findByHashedEmail(hashedEmail)
        if (userEntity == null) {
            logger.info("User $hashedEmail not found, rejecting user")
            throw BackendUsageException(BackendUsageErrorCode.ENTITY_NOT_FOUND, "User $hashedEmail not found")
        }
        logger.info("Found user $hashedEmail")
        return AuthorizedUser(
            id = userEntity.id,
            email = email,
            isSuperUser = userEntity.isSuperUser,
        )
    }
}
