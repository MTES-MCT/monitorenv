package fr.gouv.cacem.monitorenv.infrastructure.api.endpoints.security

import org.assertj.core.api.Assertions.assertThat
import org.junit.jupiter.params.ParameterizedTest
import org.junit.jupiter.params.provider.CsvSource
import org.springframework.mock.web.MockFilterChain
import org.springframework.mock.web.MockHttpServletRequest
import org.springframework.mock.web.MockHttpServletResponse

class DataApiKeyCheckFilterUTests {
    private val readKey = "READ-KEY"
    private val writeKey = "WRITE-KEY"

    private fun runFilter(
        method: String,
        headerApiKey: String?,
        configuredReadKey: String = readKey,
        configuredWriteKey: String = writeKey,
    ): Pair<Int, Boolean> {
        val request = MockHttpServletRequest(method, "/api/v1/data/missions/1")
        headerApiKey?.let { request.addHeader("x-api-key", it) }
        val response = MockHttpServletResponse()
        val filterChain = MockFilterChain()

        DataApiKeyCheckFilter(configuredReadKey, configuredWriteKey).doFilter(request, response, filterChain)

        return Pair(response.status, filterChain.request != null)
    }

    @ParameterizedTest(name = "{0} with key {1} -> {2}")
    @CsvSource(
        // Read key : GET only
        "GET, READ-KEY, 200",
        "HEAD, READ-KEY, 200",
        "PUT, READ-KEY, 403",
        "POST, READ-KEY, 403",
        "DELETE, READ-KEY, 403",
        // Write key : all methods
        "GET, WRITE-KEY, 200",
        "PUT, WRITE-KEY, 200",
        // Wrong, empty or missing key
        "GET, OTHER-KEY, 401",
        "PUT, OTHER-KEY, 401",
        "PUT, '', 401",
        "GET, , 401",
        "PUT, , 401",
    )
    fun `should check the api key according to the http method`(
        method: String,
        headerApiKey: String?,
        expectedStatus: Int,
    ) {
        val (status, isGranted) = runFilter(method, headerApiKey)

        assertThat(status).isEqualTo(expectedStatus)
        assertThat(isGranted).isEqualTo(expectedStatus == 200)
    }

    @ParameterizedTest(name = "{0} with key ''{1}'' and no configured keys -> 401")
    @CsvSource(
        "GET, ''",
        "PUT, ''",
        "GET, ",
        "PUT, ",
    )
    fun `should refuse all requests when no key is configured`(
        method: String,
        headerApiKey: String?,
    ) {
        val (status, isGranted) = runFilter(method, headerApiKey, configuredReadKey = "", configuredWriteKey = "")

        assertThat(status).isEqualTo(401)
        assertThat(isGranted).isFalse()
    }
}
