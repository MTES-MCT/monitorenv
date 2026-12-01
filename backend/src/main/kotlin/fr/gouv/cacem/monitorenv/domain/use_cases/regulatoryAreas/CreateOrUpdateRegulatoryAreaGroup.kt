package fr.gouv.cacem.monitorenv.domain.use_cases.regulatoryAreas

import fr.gouv.cacem.monitorenv.config.UseCase
import fr.gouv.cacem.monitorenv.domain.entities.regulatoryArea.PropagatedFieldEnum
import fr.gouv.cacem.monitorenv.domain.entities.regulatoryArea.PropagatedValuesEntity
import fr.gouv.cacem.monitorenv.domain.entities.regulatoryArea.RegulatoryAreaEntity
import fr.gouv.cacem.monitorenv.domain.entities.regulatoryArea.RegulatoryAreaGroupEntity
import fr.gouv.cacem.monitorenv.domain.exceptions.BackendUsageErrorCode
import fr.gouv.cacem.monitorenv.domain.exceptions.BackendUsageException
import fr.gouv.cacem.monitorenv.domain.repositories.IRegulatoryAreaGroupRepository
import fr.gouv.cacem.monitorenv.domain.repositories.IRegulatoryAreaRepository
import fr.gouv.cacem.monitorenv.domain.use_cases.regulatoryAreas.dtos.RegulatoryAreaGroupDTO
import org.slf4j.LoggerFactory

/**
 * Saves a group and updates the regulatory areas of the group, field by field.
 * The group value is never copied in the regulatory areas: it is read with the group (see [PropagatedFieldEnum]).
 * Only the `inheritedFields` of the regulatory areas are updated:
 * - field newly enabled on the group: the answer to "replace the values of the current regulatory areas by the group
 *   value?" decides (yes: all of them inherit it and their own value is removed, no: none, no answer: the ones without
 *   their own value);
 * - field already enabled: an answer (the field was unchecked then checked again) decides, otherwise nothing changes;
 * - field disabled: the regulatory areas inheriting it stop inheriting and keep the group value
 *   in addition to their own value, as their own value.
 */
@UseCase
class CreateOrUpdateRegulatoryAreaGroup(
    private val regulatoryAreaGroupRepository: IRegulatoryAreaGroupRepository,
    private val regulatoryAreaRepository: IRegulatoryAreaRepository,
) {
    private val logger = LoggerFactory.getLogger(CreateOrUpdateRegulatoryAreaGroup::class.java)

    fun execute(regulatoryAreaGroup: RegulatoryAreaGroupEntity): RegulatoryAreaGroupDTO {
        logger.info("Attempt to CREATE or UPDATE regulatory area group ${regulatoryAreaGroup.layerName}")

        try {
            val regulatoryAreasToUpdate = getRegulatoryAreasToUpdate(regulatoryAreaGroup)
            val savedRegulatoryAreaGroup =
                regulatoryAreaGroupRepository.save(regulatoryAreaGroup, regulatoryAreasToUpdate)
            logger.info(
                "Regulatory Area group ${regulatoryAreaGroup.layerName} created or updated, " +
                    "regulatory areas updated: ${regulatoryAreasToUpdate.map { it.id }}",
            )
            return savedRegulatoryAreaGroup
        } catch (e: Exception) {
            val errorMessage = "Regulatory Area group ${regulatoryAreaGroup.layerName} couldn't be saved"
            logger.error(errorMessage, e)
            throw BackendUsageException(BackendUsageErrorCode.ENTITY_NOT_SAVED, message = errorMessage)
        }
    }

    private fun getRegulatoryAreasToUpdate(regulatoryAreaGroup: RegulatoryAreaGroupEntity): List<RegulatoryAreaEntity> {
        if (regulatoryAreaGroup.regulatoryAreaIds.isEmpty()) {
            return emptyList()
        }

        val previousPropagatedFields =
            regulatoryAreaGroup.id
                ?.let { regulatoryAreaGroupRepository.findGroupById(it) }
                ?.group
                ?.propagatedFields
                ?.toSet()
                .orEmpty()
        val groupValues = PropagatedValuesEntity.fromRegulatoryAreaGroup(regulatoryAreaGroup)
        // The current values of the regulatory areas are re-read here: the front may have an outdated view of them
        val regulatoryAreas = regulatoryAreaRepository.findAllByIds(regulatoryAreaGroup.regulatoryAreaIds)

        return regulatoryAreas
            .map { regulatoryArea ->
                PropagatedFieldEnum.entries
                    .fold(regulatoryArea) { area, field ->
                        updateField(field, area, regulatoryAreaGroup, previousPropagatedFields, groupValues)
                    }.let { it.copy(inheritedFields = it.inheritedFields.sorted()) }
            }.filterIndexed { index, updatedRegulatoryArea -> updatedRegulatoryArea != regulatoryAreas[index] }
    }

    private fun updateField(
        field: PropagatedFieldEnum,
        regulatoryArea: RegulatoryAreaEntity,
        regulatoryAreaGroup: RegulatoryAreaGroupEntity,
        previousPropagatedFields: Set<PropagatedFieldEnum>,
        groupValues: PropagatedValuesEntity,
    ): RegulatoryAreaEntity {
        val isEnabled = field in regulatoryAreaGroup.propagatedFields
        val wasEnabled = field in previousPropagatedFields
        val isInherited = field in regulatoryArea.inheritedFields
        val applyToExistingAreas = regulatoryAreaGroup.propagation[field]?.applyToExistingAreas

        val shouldInherit =
            when {
                !isEnabled -> false

                // Field already enabled: an answer is only given when the field is checked again
                wasEnabled -> applyToExistingAreas ?: isInherited

                // Field newly enabled. Without answer, a regulatory area which got its own value meanwhile keeps it alone.
                else -> applyToExistingAreas ?: !field.hasData(regulatoryArea.ownValues)
            }

        return when {
            // The group value replaces the values of the current regulatory areas
            isEnabled && applyToExistingAreas == true -> {
                regulatoryArea
                    .withOwnValues(field.clear(regulatoryArea.ownValues))
                    .copy(inheritedFields = (regulatoryArea.inheritedFields + field).distinct())
            }

            shouldInherit && !isInherited -> {
                regulatoryArea.copy(inheritedFields = regulatoryArea.inheritedFields + field)
            }

            // The group is no longer applied by default: the regulatory area keeps the value it displayed
            !isEnabled && isInherited -> {
                regulatoryArea
                    .withOwnValues(field.combine(groupValues, regulatoryArea.ownValues))
                    .copy(inheritedFields = regulatoryArea.inheritedFields - field)
            }

            !shouldInherit && isInherited -> {
                regulatoryArea.copy(inheritedFields = regulatoryArea.inheritedFields - field)
            }

            else -> {
                regulatoryArea
            }
        }
    }
}
