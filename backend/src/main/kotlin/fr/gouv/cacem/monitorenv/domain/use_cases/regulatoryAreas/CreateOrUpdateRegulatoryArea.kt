package fr.gouv.cacem.monitorenv.domain.use_cases.regulatoryAreas

import fr.gouv.cacem.monitorenv.config.UseCase
import fr.gouv.cacem.monitorenv.domain.entities.regulatoryArea.PropagatedFieldEnum
import fr.gouv.cacem.monitorenv.domain.entities.regulatoryArea.RegulatoryAreaEntity
import fr.gouv.cacem.monitorenv.domain.exceptions.BackendUsageErrorCode
import fr.gouv.cacem.monitorenv.domain.exceptions.BackendUsageException
import fr.gouv.cacem.monitorenv.domain.repositories.IRegulatoryAreaGroupRepository
import fr.gouv.cacem.monitorenv.domain.repositories.IRegulatoryAreaRepository
import org.slf4j.LoggerFactory

@UseCase
class CreateOrUpdateRegulatoryArea(
    private val regulatoryAreaRepository: IRegulatoryAreaRepository,
    private val regulatoryAreaGroupRepository: IRegulatoryAreaGroupRepository,
) {
    private val logger = LoggerFactory.getLogger(CreateOrUpdateRegulatoryArea::class.java)

    /**
     * @param regulatoryArea holds the own values of the regulatory area, without the values of its group
     * @param inheritedFields fields for which the group value is displayed in addition to the own value.
     * `null` keeps the current ones, or, when the regulatory area joins a group (e.g. a new regulatory area),
     * makes it inherit all the fields propagated by the group.
     */
    fun execute(
        regulatoryArea: RegulatoryAreaEntity,
        inheritedFields: List<PropagatedFieldEnum>? = null,
    ): RegulatoryAreaEntity {
        logger.info("Attempt to CREATE or UPDATE regulatory area ${regulatoryArea.id}")

        try {
            val savedRegulatoryArea =
                regulatoryAreaRepository.save(
                    regulatoryArea.copy(inheritedFields = getInheritedFields(regulatoryArea, inheritedFields)),
                )
            logger.info("Regulatory Area ${savedRegulatoryArea.id} created or updated")
            return savedRegulatoryArea
        } catch (e: Exception) {
            val errorMessage = "Regulatory Area ${regulatoryArea.id} couldn't be saved"
            logger.error(errorMessage, e)
            throw BackendUsageException(BackendUsageErrorCode.ENTITY_NOT_SAVED, message = errorMessage)
        }
    }

    private fun getInheritedFields(
        regulatoryArea: RegulatoryAreaEntity,
        inheritedFields: List<PropagatedFieldEnum>?,
    ): List<PropagatedFieldEnum> {
        val group =
            regulatoryArea.layerName?.let {
                regulatoryAreaGroupRepository.findGroupByLayerNameAndLocation(it, regulatoryArea.location)
            } ?: return listOf()

        val previousGroup = regulatoryAreaGroupRepository.findGroupByRegulatoryAreaId(regulatoryArea.id)
        val isJoiningGroup = previousGroup?.id != group.id
        if (isJoiningGroup) {
            logger.info("Regulatory area ${regulatoryArea.id} joins group ${group.id}")
        }

        val requestedInheritedFields =
            inheritedFields
                ?: if (isJoiningGroup) {
                    group.propagatedFields
                } else {
                    regulatoryAreaRepository.findById(regulatoryArea.id)?.inheritedFields.orEmpty()
                }

        return requestedInheritedFields
            .filter { it in group.propagatedFields }
            .distinct()
            .sorted()
    }
}
