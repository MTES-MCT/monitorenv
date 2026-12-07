package fr.gouv.cacem.monitorenv.config

import org.springframework.boot.context.properties.ConfigurationProperties
import org.springframework.stereotype.Component

/**
 * Data API : endpoints that can be queried without ProConnect, with dedicated API
 * keys (`x-api-key` header), distinct from `monitorenv.api.protected.api-key`.
 *
 * - `readApiKey` : GET requests only
 * - `writeApiKey` : all requests, including PUT (for scripts that write data)
 */
@Component
@ConfigurationProperties(prefix = "monitorenv.api.data")
class DataApiProperties {
    var paths: List<String> = listOf("/api/v1/data/*")
    var readApiKey: String = ""
    var writeApiKey: String = ""
}
