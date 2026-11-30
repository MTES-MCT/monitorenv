package fr.gouv.cacem.monitorenv.domain.entities.regulatoryArea

import fr.gouv.cacem.monitorenv.domain.entities.regulatoryArea.PropagatedFieldEnum.PROHIBITION_PERIODS
import fr.gouv.cacem.monitorenv.domain.entities.regulatoryArea.PropagatedFieldEnum.RESUME
import fr.gouv.cacem.monitorenv.domain.entities.regulatoryArea.PropagatedFieldEnum.TAGS
import fr.gouv.cacem.monitorenv.domain.entities.regulatoryArea.PropagatedFieldEnum.THEMES
import fr.gouv.cacem.monitorenv.domain.use_cases.regulatoryAreas.fixtures.RegulatoryAreaFixture.Companion.aRegulatoryArea
import fr.gouv.cacem.monitorenv.domain.use_cases.tags.fixtures.TagFixture.Companion.aTag
import fr.gouv.cacem.monitorenv.domain.use_cases.themes.fixtures.ThemeFixture.Companion.aTheme
import org.assertj.core.api.Assertions.assertThat
import org.junit.jupiter.api.Test

class RegulatoryAreaEntityUTest {
    private val subTheme1 = aTheme(id = 11, name = "Sous-thème 1")
    private val subTheme2 = aTheme(id = 12, name = "Sous-thème 2")
    private val tag = aTag(id = 1, name = "Tag")

    private val groupValues =
        PropagatedValuesEntity(
            authorizationPeriods = "Autorisé l'été",
            prohibitionPeriods = "Interdit l'hiver",
            resume = "Résumé du groupe",
            tags = listOf(tag),
            themes = listOf(aTheme(id = 1, name = "Thème", subThemes = listOf(subTheme1))),
        )

    @Test
    fun `displayedValues should add the group values to the own values of the inherited fields`() {
        // Given
        val regulatoryArea =
            aRegulatoryArea(
                resume = "Résumé de la zone",
                prohibitionPeriods = "Interdit la nuit",
                themes = listOf(aTheme(id = 1, name = "Thème", subThemes = listOf(subTheme2))),
                tags = listOf(),
                inheritedFields = listOf(RESUME, THEMES, TAGS),
            ).copy(groupValues = groupValues, authorizationPeriods = null)

        // When
        val displayedValues = regulatoryArea.displayedValues

        // Then
        assertThat(displayedValues.resume).isEqualTo("Résumé du groupe\n\nRésumé de la zone")
        assertThat(displayedValues.themes).hasSize(1)
        assertThat(displayedValues.themes.first().subThemes).containsExactly(subTheme1, subTheme2)
        assertThat(displayedValues.tags).containsExactly(tag)
        // Not inherited: only the own value is displayed, even empty
        assertThat(displayedValues.prohibitionPeriods).isEqualTo("Interdit la nuit")
        assertThat(displayedValues.authorizationPeriods).isNull()
    }

    @Test
    fun `displayedValues should ignore blank texts`() {
        // Given
        val regulatoryArea =
            aRegulatoryArea(resume = " ", inheritedFields = listOf(RESUME, PROHIBITION_PERIODS))
                .copy(groupValues = groupValues.copy(prohibitionPeriods = null), prohibitionPeriods = null)

        // When
        val displayedValues = regulatoryArea.displayedValues

        // Then
        assertThat(displayedValues.resume).isEqualTo("Résumé du groupe")
        assertThat(displayedValues.prohibitionPeriods).isNull()
    }

    @Test
    fun `displayedValues should be the own values when the regulatory area is read without its group`() {
        // Given
        val regulatoryArea = aRegulatoryArea(resume = "Résumé de la zone", inheritedFields = listOf(RESUME))

        // When
        val displayedValues = regulatoryArea.displayedValues

        // Then
        assertThat(displayedValues).isEqualTo(regulatoryArea.ownValues)
    }
}
