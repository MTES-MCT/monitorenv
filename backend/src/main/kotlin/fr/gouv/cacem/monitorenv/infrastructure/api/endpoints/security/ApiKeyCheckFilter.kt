package fr.gouv.cacem.monitorenv.infrastructure.api.security

import jakarta.servlet.FilterChain
import jakarta.servlet.http.HttpServletRequest
import jakarta.servlet.http.HttpServletResponse
import org.springframework.web.filter.OncePerRequestFilter
import java.security.MessageDigest

/**
 * This filter checks the api key header.
 *
 * Access is refused when no api key is configured, so that a missing environment
 * variable never opens the protected paths.
 */
class ApiKeyCheckFilter(
    private val apiKey: String,
) : OncePerRequestFilter() {
    private val CUSTOM_API_KEY_HEADER = "x-api-key"
    private val INSUFFICIENT_AUTHORIZATION_MESSAGE = "Insufficient authorization"

    override fun doFilterInternal(
        request: HttpServletRequest,
        response: HttpServletResponse,
        filterChain: FilterChain,
    ) {
        val apiKeyHeaderContent = request.getHeader(CUSTOM_API_KEY_HEADER)

        if (!isValidApiKey(apiKeyHeaderContent)) {
            logger.warn("$INSUFFICIENT_AUTHORIZATION_MESSAGE for ${request.requestURI} from IP: ${request.remoteAddr}.")
            response.sendError(HttpServletResponse.SC_UNAUTHORIZED, INSUFFICIENT_AUTHORIZATION_MESSAGE)

            return
        }

        logger.info("Access granted to ${request.requestURI} from IP: ${request.remoteAddr}.")
        filterChain.doFilter(request, response)
    }

    private fun isValidApiKey(apiKeyHeaderContent: String?): Boolean {
        if (apiKey.isBlank() || apiKeyHeaderContent.isNullOrBlank()) {
            return false
        }

        // Constant-time comparison, so that the key cannot be guessed from response times
        return MessageDigest.isEqual(
            apiKeyHeaderContent.toByteArray(Charsets.UTF_8),
            apiKey.toByteArray(Charsets.UTF_8),
        )
    }
}
