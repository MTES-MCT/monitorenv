package fr.gouv.cacem.monitorenv.domain.entities.dashboard

import fr.gouv.cacem.monitorenv.utils.HtmlToWordConverter
import fr.gouv.cacem.monitorenv.utils.WordUtils
import org.apache.poi.xwpf.usermodel.XWPFDocument
import org.apache.poi.xwpf.usermodel.XWPFTableCell

data class EditableBriefRegulatoryAreaEntity(
    val id: Int,
    val authorizationPeriods: String? = null,
    val color: String,
    val facade: String? = null,
    override val image: String?,
    override val minimap: String?,
    val layerName: String,
    val polyName: String? = null,
    val prohibitionPeriods: String? = null,
    val refReg: String? = null,
    val resume: String? = null,
    val themes: String? = null,
    val type: String? = null,
    val url: String? = null,
) : DetailWithImagesRenderable {
    override val title = layerName

    companion object {
        private const val RESUME_ROW_INDEX = 1
        private const val AUTHORIZATION_PERIODS_ROW_INDEX = 5
        private const val PROHIBITION_PERIODS_ROW_INDEX = 6
        private const val LINK_ROW_INDEX = 7
    }

    override fun buildDetailsRows(): List<List<String>> =
        listOf(
            listOf("Titre de la zone", polyName ?: ""),
            listOf("Résumé", resume ?: ""),
            listOf("Ensemble reg", type ?: ""),
            listOf("Thématique", themes ?: ""),
            listOf("Facade", facade ?: ""),
            listOf("Période d'autorisation", authorizationPeriods ?: ""),
            listOf("Période d'interdiction", prohibitionPeriods ?: ""),
            listOf("Résumé reg.sur Légicem", refReg ?: ""),
        )

    override fun customizeValueCell(
        rowIndex: Int,
        cell: XWPFTableCell,
        document: XWPFDocument,
    ) {
        when (rowIndex) {
            RESUME_ROW_INDEX -> {
                HtmlToWordConverter.fillCell(cell, resume)
            }

            AUTHORIZATION_PERIODS_ROW_INDEX -> {
                HtmlToWordConverter.fillCell(cell, authorizationPeriods)
            }

            PROHIBITION_PERIODS_ROW_INDEX -> {
                HtmlToWordConverter.fillCell(cell, prohibitionPeriods)
            }

            LINK_ROW_INDEX -> {
                while (cell.paragraphs.isNotEmpty()) {
                    cell.removeParagraph(0)
                }
                WordUtils.addHyperlink(cell, url ?: "", refReg, document)
            }
        }
    }
}
