package fr.gouv.cacem.monitorenv.utils

import org.apache.poi.xwpf.usermodel.XWPFDocument
import org.apache.poi.xwpf.usermodel.XWPFTableCell
import org.assertj.core.api.Assertions.assertThat
import org.junit.jupiter.api.Test

class HtmlToWordConverterUTest {
    private fun newCell(initialText: String = "placeholder"): XWPFTableCell {
        val document = XWPFDocument()
        val cell = document.createTable().getRow(0).getCell(0)
        cell.text = initialText
        return cell
    }

    @Test
    fun `fillCell should leave a single empty paragraph when html is null or blank`() {
        listOf(null, "", "   ").forEach { html ->
            val cell = newCell()

            HtmlToWordConverter.fillCell(cell, html)

            assertThat(cell.paragraphs).hasSize(1)
            assertThat(cell.text).isEmpty()
        }
    }

    @Test
    fun `fillCell should keep line breaks of legacy plain text values`() {
        val cell = newCell()

        HtmlToWordConverter.fillCell(cell, "Ligne 1\nLigne 2")

        assertThat(cell.paragraphs).hasSize(1)
        val runs = cell.paragraphs[0].runs
        assertThat(runs.map { it.text() }).containsExactly("Ligne 1", "\n", "Ligne 2")
    }

    @Test
    fun `fillCell should create one paragraph per p tag`() {
        val cell = newCell()

        HtmlToWordConverter.fillCell(cell, "<p>Premier</p><p>Second</p>")

        assertThat(cell.paragraphs.map { it.text }).containsExactly("Premier", "Second")
    }

    @Test
    fun `fillCell should apply bold and italic marks, including nested ones`() {
        val cell = newCell()

        HtmlToWordConverter.fillCell(
            cell,
            "<p><strong>Gras</strong> normal <em>italique <strong>les deux</strong></em></p>",
        )

        val runs = cell.paragraphs.single().runs
        assertThat(runs.map { it.text() }).containsExactly("Gras", " normal ", "italique ", "les deux")
        assertThat(runs.map { it.isBold }).containsExactly(true, false, false, true)
        assertThat(runs.map { it.isItalic }).containsExactly(false, false, true, true)
        assertThat(runs).allSatisfy {
            assertThat(it.fontFamily).isEqualTo("Arial")
            assertThat(it.fontSizeAsDouble).isEqualTo(9.0)
        }
    }

    @Test
    fun `fillCell should render bullet and ordered lists with nested levels`() {
        val cell = newCell()

        HtmlToWordConverter.fillCell(
            cell,
            "<ul><li><p>Un</p><ul><li><p>Un.a</p></li></ul></li><li><p>Deux</p></li></ul>" +
                "<ol><li><p>Premier</p></li><li><p>Second</p></li></ol>",
        )

        assertThat(cell.paragraphs.map { it.text })
            .containsExactly("• Un", "• Un.a", "• Deux", "1. Premier", "2. Second")
        assertThat(cell.paragraphs.map { it.indentationLeft })
            .containsExactly(360, 720, 360, 360, 360)
    }

    @Test
    fun `fillCell should handle br tags and decode html entities`() {
        val cell = newCell()

        HtmlToWordConverter.fillCell(cell, "<p>Du 1er mai&nbsp;au 30 sept.<br>Hors &amp; dans la zone</p>")

        val paragraph = cell.paragraphs.single()
        assertThat(paragraph.text).isEqualTo("Du 1er mai au 30 sept.\nHors & dans la zone")
    }

    @Test
    fun `fillCell should wrap top-level inline content in a paragraph`() {
        val cell = newCell()

        HtmlToWordConverter.fillCell(cell, "Texte <strong>libre</strong><p>Bloc</p>")

        assertThat(cell.paragraphs.map { it.text }).containsExactly("Texte libre", "Bloc")
        assertThat(cell.paragraphs[0].runs[1].isBold).isTrue()
    }
}
