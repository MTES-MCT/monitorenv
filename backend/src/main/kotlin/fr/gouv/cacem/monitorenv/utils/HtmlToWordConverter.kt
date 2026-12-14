package fr.gouv.cacem.monitorenv.utils

import org.apache.poi.xwpf.usermodel.XWPFParagraph
import org.apache.poi.xwpf.usermodel.XWPFTableCell
import org.jsoup.Jsoup
import org.jsoup.nodes.Element
import org.jsoup.nodes.Node
import org.jsoup.nodes.TextNode

object HtmlToWordConverter {
    private const val FONT_FAMILY = "Arial"
    private const val LIST_INDENT_STEP = 360
    private const val LIST_HANGING_INDENT = 240
    private val LIST_TAGS = setOf("ul", "ol")

    private val COLLAPSIBLE_WHITESPACE = Regex("[ \\t\\n\\r\\f]+")

    private data class Style(
        val bold: Boolean = false,
        val italic: Boolean = false,
    )

    fun fillCell(
        cell: XWPFTableCell,
        html: String?,
        fontSize: Int = 9,
    ) {
        while (cell.paragraphs.isNotEmpty()) {
            cell.removeParagraph(0)
        }

        when {
            html.isNullOrBlank() -> {
                Unit
            }

            // Legacy values saved before the WYSIWYG editor: plain text with line breaks
            !html.contains('<') -> {
                val paragraph = cell.addParagraph()
                html.lines().forEachIndexed { index, line ->
                    if (index > 0) {
                        paragraph.createRun().addBreak()
                    }
                    addRun(paragraph, line, Style(), fontSize)
                }
            }

            else -> {
                writeBlocks(cell, Jsoup.parseBodyFragment(html).body(), fontSize)
            }
        }

        // A table cell without any paragraph is invalid OOXML
        if (cell.paragraphs.isEmpty()) {
            cell.addParagraph()
        }
    }

    private fun writeBlocks(
        cell: XWPFTableCell,
        body: Element,
        fontSize: Int,
    ) {
        var looseParagraph: XWPFParagraph? = null
        for (node in body.childNodes()) {
            val tag = (node as? Element)?.normalName()
            when (tag) {
                "p" -> {
                    writeInline(cell.addParagraph(), node, Style(), fontSize)
                    looseParagraph = null
                }

                in LIST_TAGS -> {
                    writeList(cell, node as Element, fontSize, level = 0)
                    looseParagraph = null
                }

                else -> {
                    if (node is TextNode && node.isBlank && looseParagraph == null) {
                        continue
                    }
                    val paragraph = looseParagraph ?: cell.addParagraph().also { looseParagraph = it }
                    writeInline(paragraph, node, Style(), fontSize)
                }
            }
        }
    }

    private fun writeList(
        cell: XWPFTableCell,
        list: Element,
        fontSize: Int,
        level: Int,
    ) {
        list.children().filter { it.normalName() == "li" }.forEachIndexed { index, listItem ->
            val bullet = if (list.normalName() == "ol") "${index + 1}. " else "• "
            var paragraph = newListParagraph(cell, level)
            addRun(paragraph, bullet, Style(), fontSize)
            var hasContent = false

            for (child in listItem.childNodes()) {
                val tag = (child as? Element)?.normalName()
                when {
                    tag in LIST_TAGS -> {
                        writeList(cell, child as Element, fontSize, level + 1)
                    }

                    tag == "p" -> {
                        if (hasContent) {
                            paragraph = newListParagraph(cell, level)
                        }
                        writeInline(paragraph, child, Style(), fontSize)
                        hasContent = true
                    }

                    else -> {
                        writeInline(paragraph, child, Style(), fontSize)
                    }
                }
            }
        }
    }

    private fun newListParagraph(
        cell: XWPFTableCell,
        level: Int,
    ): XWPFParagraph =
        cell.addParagraph().apply {
            indentationLeft = LIST_INDENT_STEP * (level + 1)
            indentationHanging = LIST_HANGING_INDENT
        }

    private fun writeInline(
        paragraph: XWPFParagraph,
        node: Node,
        style: Style,
        fontSize: Int,
    ) {
        when (node) {
            is TextNode -> {
                val text = node.wholeText.replace(COLLAPSIBLE_WHITESPACE, " ")
                if (text.isNotEmpty()) {
                    addRun(paragraph, text, style, fontSize)
                }
            }

            is Element -> {
                if (node.normalName() == "br") {
                    paragraph.createRun().addBreak()
                    return
                }
                val childStyle =
                    when (node.normalName()) {
                        "strong", "b" -> style.copy(bold = true)
                        "em", "i" -> style.copy(italic = true)
                        else -> style
                    }
                node.childNodes().forEach { writeInline(paragraph, it, childStyle, fontSize) }
            }
        }
    }

    private fun addRun(
        paragraph: XWPFParagraph,
        text: String,
        style: Style,
        fontSize: Int,
    ) {
        paragraph.createRun().apply {
            setText(text)
            isBold = style.bold
            isItalic = style.italic
            fontFamily = FONT_FAMILY
            this.fontSize = fontSize
        }
    }
}
