package fr.gouv.cacem.monitorenv.infrastructure.api.endpoints.security

import jakarta.servlet.FilterChain
import jakarta.servlet.http.HttpServletRequest
import jakarta.servlet.http.HttpServletResponse
import org.springframework.web.filter.OncePerRequestFilter
import java.security.MessageDigest

/**
 * Checks the `x-api-key` header of data API requests :
 * - read requests (GET, HEAD) are granted with the read key or the write key
 * - all other requests (PUT...) are granted with the write key only
 *
 * A key that is not configured (blank) never grants access, so that a missing
 * environment variable never opens the data API.
 */
class DataApiKeyCheckFilter(
    private val readApiKey: String,
    private val writeApiKey: String,
) : OncePerRequestFilter() {
    private val CUSTOM_API_KEY_HEADER = "x-api-key"
    private val READ_METHODS = setOf("GET", "HEAD")

    override fun doFilterInternal(
        request: HttpServletRequest,
        response: HttpServletResponse,
        filterChain: FilterChain,
    ) {
        val headerApiKey = request.getHeader(CUSTOM_API_KEY_HEADER)
        val isReadRequest = request.method.uppercase() in READ_METHODS
        val hasWriteKey = matches(headerApiKey, writeApiKey)
        val hasReadKey = matches(headerApiKey, readApiKey)

        when {
            hasWriteKey || (isReadRequest && hasReadKey) -> {
                logger.info(
                    "Data API access granted (${if (hasWriteKey) "write" else "read"} key) " +
                        "to ${request.method} ${request.requestURI} from IP: ${request.remoteAddr}.",
                )
                filterChain.doFilter(request, response)
            }

            hasReadKey -> {
                logger.warn(
                    "Data API write refused (read key) to ${request.method} ${request.requestURI} " +
                        "from IP: ${request.remoteAddr}.",
                )
                response.sendError(HttpServletResponse.SC_FORBIDDEN, "This API key can only read data")
            }

            else -> {
                logger.warn(
                    "Data API access refused (missing or wrong key) to ${request.method} ${request.requestURI} " +
                        "from IP: ${request.remoteAddr}.",
                )
                response.sendError(HttpServletResponse.SC_UNAUTHORIZED, "Insufficient authorization")
            }
        }
    }

    private fun matches(
        headerApiKey: String?,
        configuredApiKey: String,
    ): Boolean {
        if (configuredApiKey.isBlank() || headerApiKey.isNullOrBlank()) {
            return false
        }

        // Constant-time comparison, so that the key cannot be guessed from response times
        return MessageDigest.isEqual(
            headerApiKey.toByteArray(Charsets.UTF_8),
            configuredApiKey.toByteArray(Charsets.UTF_8),
        )
    }
}
