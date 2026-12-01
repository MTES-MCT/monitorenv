package fr.gouv.cacem.monitorenv.domain.entities.regulatoryArea

/**
 * @param enabled the group value is applied by default to the regulatory areas of the group (current and future ones)
 * @param applyToExistingAreas answer to "should the group value replace the values of the current regulatory areas of the group?".
 * `null` when the question was not asked (see [fr.gouv.cacem.monitorenv.domain.use_cases.regulatoryAreas.CreateOrUpdateRegulatoryAreaGroup]).
 */
data class PropagationOptionEntity(
    val enabled: Boolean,
    val applyToExistingAreas: Boolean? = null,
)
