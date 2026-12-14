package fr.gouv.cacem.monitorenv.domain.mappers

import fr.gouv.cacem.monitorenv.domain.exceptions.BackendUsageException
import fr.gouv.cacem.monitorenv.domain.use_cases.actions.fixtures.EnvActionFixture.Companion.anEnvActionControl
import fr.gouv.cacem.monitorenv.domain.use_cases.actions.fixtures.EnvActionFixture.Companion.anInfraction
import org.assertj.core.api.Assertions.assertThat
import org.junit.jupiter.api.Test
import org.junit.jupiter.api.assertThrows
import tools.jackson.databind.json.JsonMapper

class EnvActionMapperUTest {
    private val jsonMapper = JsonMapper()

    @Test
    fun `getEnvActionEntityFromJSON should return a envActionControlEntity when actionType is Control`() {
        val value =
            """
            {
              "actionType": "CONTROL",
              "id": "5de1ba2a-fa0a-4aea-9b91-86c01959ee50",
              "actionEndDateTimeUtc": null,
              "actionStartDateTimeUtc": null,
              "completedBy": null,
              "completion": null,
              "controlPlans": [],
              "department": null,
              "facade": null,
              "geom": null,
              "observationsByUnit": null,
              "openBy": "MPE",
              "actionNumberOfControls": 1,
              "actionTargetType": null,
              "infractions": [
                {
                  "id": "cd4c9b51-baeb-4665-b128-3849527a7db0",
                  "companyName": null,
                  "controlledPersonIdentity": null,
                  "imo": null,
                  "infractionType": "WITHOUT_REPORT",
                  "mmsi": null,
                  "natinf": [
                    "1234"
                  ],
                  "nbTarget": 1,
                  "observations": null,
                  "registrationNumber": null,
                  "vesselBatchId": null,
                  "vesselFlag": null,
                  "vesselName": null,
                  "vesselRowNumber": null,
                  "vesselShipId": null,
                  "vesselSize": null,
                  "vesselType": null,
                  "offenseReport": false,
                  "otherReport": false,
                  "seizure": false,
                  "seizedItem": null,
                  "administrativeReport": false,
                  "administrativeBreachReport": false,
                  "otherAdministrativeReport": false,
                  "formalNotice": false,
                  "fixedFine": false,
                  "judgment": false,
                  "administrativeSanction": false,
                  "alternativeToProsecution": false,
                  "regularization": false
                }
              ],
              "observations": null,
              "vehicleType": null,
              "tags": [],
              "themes": [],
              "hasDivingDuringOperation": null,
              "incidentDuringOperation": null,
              "administrativeControl": null,
              "complianceWithWaterRegulationsControl": null,
              "safetyEquipmentAndStandardsComplianceControl": null,
              "seafarersControl": null
            }
            """.trimIndent()

        val envActionEntity = anEnvActionControl(infractions = listOf(anInfraction()))

        val envActionEntityFromJSON =
            EnvActionMapper.getEnvActionEntityFromJSON(
                jsonMapper,
                envActionEntity.id,
                envActionEntity.actionEndDateTimeUtc,
                envActionEntity.actionType,
                envActionEntity.actionStartDateTimeUtc,
                envActionEntity.completedBy,
                envActionEntity.completion,
                envActionEntity.department,
                envActionEntity.facade,
                envActionEntity.geom,
                envActionEntity.isAdministrativeControl,
                envActionEntity.isComplianceWithWaterRegulationsControl,
                envActionEntity.isSafetyEquipmentAndStandardsComplianceControl,
                envActionEntity.isSeafarersControl,
                envActionEntity.observationsByUnit,
                envActionEntity.openBy,
                value,
                envActionEntity.tags,
                envActionEntity.themes,
            )

        assertThat(envActionEntityFromJSON)
            .usingRecursiveComparison()
            .ignoringFields("infractions.id")
            .isEqualTo(envActionEntity)
    }

    @Test
    fun `getEnvActionEntityFromJSON should throw BackendUsageException when value is 'null'`() {
        val value = "null"

        val envActionEntity = anEnvActionControl()

        val exception =
            assertThrows<BackendUsageException> {
                EnvActionMapper.getEnvActionEntityFromJSON(
                    jsonMapper,
                    envActionEntity.id,
                    envActionEntity.actionEndDateTimeUtc,
                    envActionEntity.actionType,
                    envActionEntity.actionStartDateTimeUtc,
                    envActionEntity.completedBy,
                    envActionEntity.completion,
                    envActionEntity.department,
                    envActionEntity.facade,
                    envActionEntity.geom,
                    envActionEntity.isAdministrativeControl,
                    envActionEntity.isComplianceWithWaterRegulationsControl,
                    envActionEntity.isSafetyEquipmentAndStandardsComplianceControl,
                    envActionEntity.isSeafarersControl,
                    envActionEntity.observationsByUnit,
                    envActionEntity.openBy,
                    value,
                    envActionEntity.tags,
                    envActionEntity.themes,
                )
            }

        assertThat(exception.message).isEqualTo("Cannot parse envAction from JSON")
    }

    @Test
    fun `getEnvActionEntityFromJSON should throw BackendUsageException when value is null`() {
        val value = null

        val envActionEntity = anEnvActionControl()

        val exception =
            assertThrows<BackendUsageException> {
                EnvActionMapper.getEnvActionEntityFromJSON(
                    jsonMapper,
                    envActionEntity.id,
                    envActionEntity.actionEndDateTimeUtc,
                    envActionEntity.actionType,
                    envActionEntity.actionStartDateTimeUtc,
                    envActionEntity.completedBy,
                    envActionEntity.completion,
                    envActionEntity.department,
                    envActionEntity.facade,
                    envActionEntity.geom,
                    envActionEntity.isAdministrativeControl,
                    envActionEntity.isComplianceWithWaterRegulationsControl,
                    envActionEntity.isSafetyEquipmentAndStandardsComplianceControl,
                    envActionEntity.isSeafarersControl,
                    envActionEntity.observationsByUnit,
                    envActionEntity.openBy,
                    value,
                    envActionEntity.tags,
                    envActionEntity.themes,
                )
            }

        assertThat(exception.message).isEqualTo("Cannot parse envAction from JSON")
    }
}
