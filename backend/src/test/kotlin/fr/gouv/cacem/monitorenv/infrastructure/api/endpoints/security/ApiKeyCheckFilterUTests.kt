package fr.gouv.cacem.monitorenv.infrastructure.api.endpoints.security

import fr.gouv.cacem.monitorenv.infrastructure.api.security.ApiKeyCheckFilter
import org.assertj.core.api.Assertions.assertThat
import org.junit.jupiter.api.Test
import org.springframework.mock.web.MockFilterChain
import org.springframework.mock.web.MockHttpServletRequest
import org.springframework.mock.web.MockHttpServletResponse

class ApiKeyCheckFilterUTests {
    private fun runFilter(
        configuredApiKey: String,
        headerApiKey: String?,
        method: String = "GET",
    ): Pair<MockHttpServletResponse, MockFilterChain> {
        val request = MockHttpServletRequest(method, "/api/v1/authorization/management/user@example.com")
        headerApiKey?.let { request.addHeader("x-api-key", it) }
        val response = MockHttpServletResponse()
        val filterChain = MockFilterChain()

        ApiKeyCheckFilter(configuredApiKey).doFilter(request, response, filterChain)

        return Pair(response, filterChain)
    }

    @Test
    fun `should let the request through with the right api key`() {
        val (response, filterChain) = runFilter("DATA-API-KEY", "DATA-API-KEY")

        assertThat(response.status).isEqualTo(200)
        assertThat(filterChain.request).isNotNull
    }

    @Test
    fun `should refuse a request with a wrong api key`() {
        val (response, filterChain) = runFilter("DATA-API-KEY", "OTHER-KEY")

        assertThat(response.status).isEqualTo(401)
        assertThat(filterChain.request).isNull()
    }

    @Test
    fun `should refuse a request without api key`() {
        val (response, filterChain) = runFilter("DATA-API-KEY", null)

        assertThat(response.status).isEqualTo(401)
        assertThat(filterChain.request).isNull()
    }

    @Test
    fun `should refuse all requests when no api key is configured`() {
        val (responseWithEmptyHeader, chainWithEmptyHeader) = runFilter("", "")
        val (responseWithoutHeader, chainWithoutHeader) = runFilter("", null)

        assertThat(responseWithEmptyHeader.status).isEqualTo(401)
        assertThat(chainWithEmptyHeader.request).isNull()
        assertThat(responseWithoutHeader.status).isEqualTo(401)
        assertThat(chainWithoutHeader.request).isNull()
    }

    @Test
    fun `should check the api key for PUT requests too`() {
        val (refusedResponse, refusedChain) = runFilter("DATA-API-KEY", null, method = "PUT")
        val (grantedResponse, grantedChain) = runFilter("DATA-API-KEY", "DATA-API-KEY", method = "PUT")

        assertThat(refusedResponse.status).isEqualTo(401)
        assertThat(refusedChain.request).isNull()
        assertThat(grantedResponse.status).isEqualTo(200)
        assertThat(grantedChain.request).isNotNull
    }
}
