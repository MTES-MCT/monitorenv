package fr.gouv.cacem.monitorenv.infrastructure.api.adapters.publicapi.outputs.actions

import fr.gouv.cacem.monitorenv.domain.entities.mission.envAction.envActionControl.infraction.AdministrativeResponseEnum
import fr.gouv.cacem.monitorenv.domain.entities.mission.envAction.envActionControl.infraction.FormalNoticeEnum
import fr.gouv.cacem.monitorenv.domain.entities.mission.envAction.envActionControl.infraction.SeizureTypeEnum
import fr.gouv.cacem.monitorenv.domain.use_cases.actions.fixtures.EnvActionFixture.Companion.anInfraction
import org.junit.jupiter.api.Assertions.assertEquals
import org.junit.jupiter.api.Test
import org.junit.jupiter.params.ParameterizedTest
import org.junit.jupiter.params.provider.CsvSource

class InfractionDataOutputUTest {
    @Test
    fun `fromInfractionEntity should map administrativeResponse to SANCTION when administrativeSanction is true`() {
        val entity = anInfraction(administrativeSanction = true, regularization = false)

        val result = InfractionDataOutput.fromInfractionEntity(entity)

        assertEquals(AdministrativeResponseEnum.SANCTION, result.administrativeResponse)
    }

    @Test
    fun `fromInfractionEntity should map administrativeResponse to REGULARIZATION when only regularization is true`() {
        val entity = anInfraction(administrativeSanction = false, regularization = true)

        val result = InfractionDataOutput.fromInfractionEntity(entity)

        assertEquals(AdministrativeResponseEnum.REGULARIZATION, result.administrativeResponse)
    }

    @Test
    fun `fromInfractionEntity should map administrativeResponse to NONE when neither flag is true`() {
        val entity = anInfraction(administrativeSanction = false, regularization = false)

        val result = InfractionDataOutput.fromInfractionEntity(entity)

        assertEquals(AdministrativeResponseEnum.NONE, result.administrativeResponse)
    }

    @Test
    fun `fromInfractionEntity should prioritize SANCTION when both administrativeSanction and regularization are true`() {
        val entity = anInfraction(administrativeSanction = true, regularization = true)

        val result = InfractionDataOutput.fromInfractionEntity(entity)

        assertEquals(AdministrativeResponseEnum.SANCTION, result.administrativeResponse)
    }

    @ParameterizedTest
    @CsvSource("true,YES", "false,NO")
    fun `fromInfractionEntity should map formalNotice boolean to FormalNoticeEnum`(
        formalNotice: Boolean,
        expected: FormalNoticeEnum,
    ) {
        val entity = anInfraction(formalNotice = formalNotice)

        val result = InfractionDataOutput.fromInfractionEntity(entity)

        assertEquals(expected, result.formalNotice)
    }

    @ParameterizedTest
    @CsvSource("true,YES", "false,NO")
    fun `fromInfractionEntity should map seizure boolean to SeizureTypeEnum`(
        seizure: Boolean,
        expected: SeizureTypeEnum,
    ) {
        val entity = anInfraction(seizure = seizure)

        val result = InfractionDataOutput.fromInfractionEntity(entity)

        assertEquals(expected, result.seizure)
    }
}
