package fr.gouv.cacem.monitorenv.domain.entities.mission.envAction.envActionControl.infraction

data class InfractionEntity(
    val id: String,
    // Target
    val companyName: String? = null,
    val controlledPersonIdentity: String? = null,
    val imo: String? = null,
    val infractionType: InfractionTypeEnum,
    val mmsi: String? = null,
    val natinf: List<String>? = listOf(),
    val nbTarget: Int,
    val observations: String? = null,
    val registrationNumber: String? = null,
    val vesselBatchId: Int? = null,
    val vesselFlag: String? = null,
    val vesselName: String? = null,
    val vesselRowNumber: Int? = null,
    val vesselShipId: Int? = null,
    val vesselSize: Number? = null,
    val vesselType: String? = null,
    // Judicial
    val offenseReport: Boolean = false,
    val otherReport: Boolean = false,
    val otherReportName: String? = null,
    val seizure: Boolean = false,
    val seizedItem: String? = null,
    // Administrative
    val administrativeReport: Boolean = false,
    val administrativeBreachReport: Boolean = false,
    val otherAdministrativeReport: Boolean = false,
    val otherAdministrativeReportName: String? = null,
    // Legal aftermath
    val formalNotice: Boolean = false,
    val fixedFine: Boolean = false,
    val judgment: Boolean = false,
    val administrativeSanction: Boolean = false,
    val alternativeToProsecution: Boolean = false,
    val regularization: Boolean = false,
)
