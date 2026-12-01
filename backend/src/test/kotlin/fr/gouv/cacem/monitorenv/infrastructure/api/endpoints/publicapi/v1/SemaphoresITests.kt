package fr.gouv.cacem.monitorenv.infrastructure.api.endpoints.publicapi.v1

import fr.gouv.cacem.monitorenv.config.MapperConfiguration
import fr.gouv.cacem.monitorenv.config.SentryConfig
import fr.gouv.cacem.monitorenv.domain.entities.semaphore.SemaphoreEntity
import fr.gouv.cacem.monitorenv.domain.use_cases.semaphores.GetAllSemaphores
import fr.gouv.cacem.monitorenv.domain.use_cases.semaphores.GetSemaphoreById
import org.hamcrest.Matchers
import org.junit.jupiter.api.Test
import org.locationtech.jts.geom.Point
import org.locationtech.jts.io.WKTReader
import org.mockito.BDDMockito
import org.springframework.beans.factory.annotation.Autowired
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest
import org.springframework.context.annotation.Import
import org.springframework.test.context.bean.override.mockito.MockitoBean
import org.springframework.test.web.servlet.MockMvc
import org.springframework.test.web.servlet.request.MockMvcRequestBuilders
import org.springframework.test.web.servlet.result.MockMvcResultMatchers

@Import(SentryConfig::class, MapperConfiguration::class)
@AutoConfigureMockMvc(addFilters = false)
@WebMvcTest(value = [(Semaphores::class)])
class SemaphoresITests {
    @Autowired
    private lateinit var mockMvc: MockMvc

    @MockitoBean
    private lateinit var getAllSemaphores: GetAllSemaphores

    @MockitoBean
    private lateinit var getSemaphoreById: GetSemaphoreById

    @Test
    fun `Should get all semaphores`() {
        // Given
        val wktReader = WKTReader()
        val pointString = "POINT (-4.54877816747593 48.305559876971)"
        val point = wktReader.read(pointString) as Point
        val semaphore =
            SemaphoreEntity(
                id = 1,
                name = "Semaphore 1",
                geom = point,
            )
        BDDMockito.given(getAllSemaphores.execute()).willReturn(listOf(semaphore))
        // When
        mockMvc
            .perform(MockMvcRequestBuilders.get("/api/v1/semaphores"))
            // Then
            .andExpect(MockMvcResultMatchers.status().isOk)
            .andExpect(MockMvcResultMatchers.jsonPath("$[0].id", Matchers.equalTo(semaphore.id)))
            .andExpect(MockMvcResultMatchers.jsonPath("$[0].name", Matchers.equalTo(semaphore.name)))
            .andExpect(MockMvcResultMatchers.jsonPath("$[0].geom.type", Matchers.equalTo("Point")))
            .andExpect(MockMvcResultMatchers.jsonPath("$[0].geom.coordinates.[0]", Matchers.equalTo(-4.54877817)))
            .andExpect(MockMvcResultMatchers.jsonPath("$[0].geom.coordinates.[1]", Matchers.equalTo(48.30555988)))
    }

    @Test
    fun `Should get specific semaphore`() {
        // Given
        val wktReader = WKTReader()
        val pointString = "POINT (-4.54877816747593 48.305559876971)"
        val point = wktReader.read(pointString) as Point
        val semaphore =
            SemaphoreEntity(
                id = 21,
                name = "Semaphore 1",
                geom = point,
            )
        BDDMockito.given(getSemaphoreById.execute(21)).willReturn(semaphore)
        // When
        mockMvc
            .perform(MockMvcRequestBuilders.get("/api/v1/semaphores/21"))
            // Then
            .andExpect(MockMvcResultMatchers.status().isOk)
            .andExpect(MockMvcResultMatchers.jsonPath("$.id", Matchers.equalTo(semaphore.id)))
            .andExpect(MockMvcResultMatchers.jsonPath("$.name", Matchers.equalTo(semaphore.name)))
            .andExpect(MockMvcResultMatchers.jsonPath("$.geom.type", Matchers.equalTo("Point")))
            .andExpect(MockMvcResultMatchers.jsonPath("$.geom.coordinates.[0]", Matchers.equalTo(-4.54877817)))
            .andExpect(MockMvcResultMatchers.jsonPath("$.geom.coordinates.[1]", Matchers.equalTo(48.30555988)))
    }
}
