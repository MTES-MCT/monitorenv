package fr.gouv.cacem.monitorenv.domain.entities.regulatoryArea

import fr.gouv.cacem.monitorenv.domain.entities.tags.TagEntity
import fr.gouv.cacem.monitorenv.domain.entities.themes.ThemeEntity

/**
 * Fields of a regulatory area group that its regulatory areas (zones) can inherit.
 *
 * A zone stores only its own values. When a field is in its `inheritedFields`, the value of the group is displayed
 * in addition to its own value (see [combine]). Otherwise only its own value is displayed.
 *
 * The same rules are implemented in SQL by the `*_with_group_values` views (vector tiles, pipeline, open data).
 *
 * Regulatory texts are not listed here: they are always inherited from the group when reading a zone.
 */
enum class PropagatedFieldEnum {
    THEMES {
        override fun clear(own: PropagatedValuesEntity) = own.copy(themes = listOf())

        override fun hasData(values: PropagatedValuesEntity) = values.themes.isNotEmpty()

        override fun combine(
            group: PropagatedValuesEntity,
            own: PropagatedValuesEntity,
        ) = own.copy(themes = mergeThemes(group.themes, own.themes))
    },
    TAGS {
        override fun clear(own: PropagatedValuesEntity) = own.copy(tags = listOf())

        override fun hasData(values: PropagatedValuesEntity) = values.tags.isNotEmpty()

        override fun combine(
            group: PropagatedValuesEntity,
            own: PropagatedValuesEntity,
        ) = own.copy(tags = mergeTags(group.tags, own.tags))
    },
    RESUME {
        override fun clear(own: PropagatedValuesEntity) = own.copy(resume = null)

        override fun hasData(values: PropagatedValuesEntity) = !values.resume.isNullOrBlank()

        override fun combine(
            group: PropagatedValuesEntity,
            own: PropagatedValuesEntity,
        ) = own.copy(resume = concatTexts(group.resume, own.resume))
    },
    AUTHORIZATION_PERIODS {
        override fun clear(own: PropagatedValuesEntity) = own.copy(authorizationPeriods = null)

        override fun hasData(values: PropagatedValuesEntity) = !values.authorizationPeriods.isNullOrBlank()

        override fun combine(
            group: PropagatedValuesEntity,
            own: PropagatedValuesEntity,
        ) = own.copy(authorizationPeriods = concatTexts(group.authorizationPeriods, own.authorizationPeriods))
    },
    PROHIBITION_PERIODS {
        override fun clear(own: PropagatedValuesEntity) = own.copy(prohibitionPeriods = null)

        override fun hasData(values: PropagatedValuesEntity) = !values.prohibitionPeriods.isNullOrBlank()

        override fun combine(
            group: PropagatedValuesEntity,
            own: PropagatedValuesEntity,
        ) = own.copy(prohibitionPeriods = concatTexts(group.prohibitionPeriods, own.prohibitionPeriods))
    },
    ;

    /** Whether the given values hold a value for this field. */
    abstract fun hasData(values: PropagatedValuesEntity): Boolean

    /** Returns [own] without any value for this field. */
    abstract fun clear(own: PropagatedValuesEntity): PropagatedValuesEntity

    /** Returns [own] with this field holding the group value in addition to the own value. */
    abstract fun combine(
        group: PropagatedValuesEntity,
        own: PropagatedValuesEntity,
    ): PropagatedValuesEntity

    companion object {
        const val TEXTS_SEPARATOR = "\n\n"

        /** The group text, then the own text, separated by a blank line. Blank texts are ignored. */
        fun concatTexts(
            groupText: String?,
            ownText: String?,
        ): String? =
            listOfNotNull(groupText, ownText)
                .filter { it.isNotBlank() }
                .joinToString(TEXTS_SEPARATOR)
                .ifEmpty { null }

        fun mergeThemes(
            groupThemes: List<ThemeEntity>,
            ownThemes: List<ThemeEntity>,
        ): List<ThemeEntity> =
            (groupThemes + ownThemes)
                .groupBy { it.id }
                .map { (_, themes) ->
                    themes.firstOrNull()?.copy(
                        subThemes = themes.flatMap { it.subThemes }.distinctBy { it.id },
                    ) as ThemeEntity
                }

        fun mergeTags(
            groupTags: List<TagEntity>,
            ownTags: List<TagEntity>,
        ): List<TagEntity> =
            (groupTags + ownTags)
                .groupBy { it.id }
                .map { (_, tags) ->
                    tags.firstOrNull()?.copy(subTags = tags.flatMap { it.subTags }.distinctBy { it.id }) as TagEntity
                }
    }
}
