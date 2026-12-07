package fr.gouv.cacem.monitorenv.infrastructure.database.repositories

import fr.gouv.cacem.monitorenv.domain.entities.authorization.UserAuthorization
import fr.gouv.cacem.monitorenv.domain.repositories.IUserAuthorizationRepository
import fr.gouv.cacem.monitorenv.infrastructure.database.repositories.interfaces.IDBUserAuthorizationRepository
import org.springframework.cache.annotation.CacheEvict
import org.springframework.cache.annotation.Cacheable
import org.springframework.data.jpa.repository.Modifying
import org.springframework.stereotype.Repository
import org.springframework.transaction.annotation.Transactional

@Repository
class JpaUserAuthorizationRepository(
    private val dbUserAuthorizationRepository: IDBUserAuthorizationRepository,
) : IUserAuthorizationRepository {
    @Cacheable(value = ["user_authorization"], key = "#hashedEmail")
    override fun findByHashedEmail(hashedEmail: String): UserAuthorization? =
        dbUserAuthorizationRepository.findByHashedEmail(hashedEmail)?.toUserAuthorization()

    @CacheEvict(value = ["user_authorization"], key = "#user.hashedEmail")
    @Modifying
    @Transactional
    override fun save(user: UserAuthorization) {
        dbUserAuthorizationRepository.upsert(user.hashedEmail, user.isSuperUser)
    }

    @CacheEvict(value = ["user_authorization"], allEntries = true)
    @Modifying
    @Transactional
    override fun saveAll(users: List<UserAuthorization>) {
        users.forEach { dbUserAuthorizationRepository.upsert(it.hashedEmail, it.isSuperUser) }
    }

    @CacheEvict(value = ["user_authorization"], key = "#hashedEmail")
    @Modifying
    @Transactional
    override fun delete(hashedEmail: String) {
        dbUserAuthorizationRepository.deleteById(hashedEmail)
    }
}
