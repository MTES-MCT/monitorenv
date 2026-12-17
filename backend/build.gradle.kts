import org.jetbrains.kotlin.gradle.dsl.JvmTarget
import org.jetbrains.kotlin.gradle.tasks.KotlinCompile
import org.jlleitschuh.gradle.ktlint.KtlintExtension

plugins {
    `java-library`
    `maven-publish`
    id("org.springframework.boot") version "4.2.0"
    id("io.spring.dependency-management") version "1.1.7"
    id("org.jlleitschuh.gradle.ktlint") version "14.2.0"
    kotlin("jvm") version "2.4.21"
    kotlin("plugin.spring") version "2.4.21"
    kotlin("plugin.allopen") version "2.4.21"
    kotlin("plugin.noarg") version "2.4.21"
    kotlin("plugin.jpa") version "2.4.21"
    kotlin("plugin.serialization") version "2.4.21"
}

repositories {
    mavenCentral()
}

group = "fr.gouv.cacem"
version = "VERSION_TO_CHANGE"
description = "MonitorEnv"
java.sourceCompatibility = JavaVersion.VERSION_21

kotlin {
    jvmToolchain(21)
}

java {
    withJavadocJar()
    withSourcesJar()
}

// https://github.com/JLLeitschuh/ktlint-gradle/issues/809
ktlint {
    version.set("1.8.0")
}

// ktlint embeds the Kotlin compiler it was built with: keep it, instead of the project's Kotlin version
configurations.matching { it.name.startsWith("ktlint") }.configureEach {
    resolutionStrategy.eachDependency {
        if (requested.group == "org.jetbrains.kotlin") {
            useVersion("2.2.21")
            because("ktlint 1.8.0 is not compatible with a newer Kotlin compiler")
        }
    }
}

noArg {
    invokeInitializers = true
}

configurations.all {
    exclude(group = "org.springframework.boot", module = "spring-boot-starter-logging")
}

tasks.withType<KotlinCompile> {
    compilerOptions {
        jvmTarget.set(JvmTarget.JVM_21)
        freeCompilerArgs.set(listOf("-Xjsr305=strict"))
    }
}

val ktorVersion = "3.6.2"
val testcontainersVersion = "1.21.4"
val sentryVersion = "8.66.0"

dependencies {
    implementation(platform("io.ktor:ktor-bom:$ktorVersion"))
    implementation(platform("org.springframework.boot:spring-boot-dependencies:4.2.0"))
    // Spring Boot
    implementation("org.springframework.boot:spring-boot-starter-webmvc")
    implementation("org.springframework.boot:spring-boot-starter-security")
    implementation("org.springframework.boot:spring-boot-starter-actuator")
    implementation("org.springframework.boot:spring-boot-starter-cache")
    implementation("org.springframework.boot:spring-boot-starter-data-jpa")
    implementation("org.springframework.boot:spring-boot-starter-log4j2")
    implementation("org.springframework.boot:spring-boot-starter-restclient")
    implementation("org.springframework.boot:spring-boot-starter-security-oauth2-client")
    implementation("org.springframework.boot:spring-boot-starter-security-oauth2-resource-server")
    implementation("org.springframework.boot:spring-boot-starter-kafka")
    implementation("org.springframework.boot:spring-boot-configuration-processor")
    // Database & Migration
    implementation("org.postgresql:postgresql")
    implementation("org.springframework.boot:spring-boot-starter-flyway")
    implementation("org.flywaydb:flyway-database-postgresql")
    implementation("org.hibernate.orm:hibernate-spatial:7.4.17.Final")
    implementation("io.hypersistence:hypersistence-utils-hibernate-73:3.16.0")
    implementation("org.geolatte:geolatte-geom:1.13")

    // Kotlin
    implementation("org.jetbrains.kotlin:kotlin-reflect")
    implementation("org.jetbrains.kotlinx:kotlinx-coroutines-core")
    implementation("org.jetbrains.kotlinx:kotlinx-serialization-json")

    // Jackson
    implementation("tools.jackson.module:jackson-module-kotlin")
    implementation("org.n52.jackson:jackson-datatype-jts:3.0.5")

    // HTTP Clients (Ktor)
    implementation("io.ktor:ktor-client-core")
    implementation("io.ktor:ktor-client-java")
    implementation("io.ktor:ktor-client-content-negotiation")
    implementation("io.ktor:ktor-serialization-kotlinx-json")

    // Monitoring & Logging
    implementation("io.sentry:sentry:$sentryVersion")
    implementation("io.sentry:sentry-log4j2:$sentryVersion")

    // Cache
    implementation("com.github.ben-manes.caffeine:caffeine:3.3.1")

    // API Documentation
    implementation("org.springdoc:springdoc-openapi-starter-webmvc-ui:3.2.1")

    // CSV
    implementation("org.apache.commons:commons-csv:1.14.1")

    // JodConverter
    implementation("org.jodconverter:jodconverter-local-lo:4.4.11")
    // the two following apoche poi dependencies should have the same version
    implementation("org.apache.poi:poi:6.0.0")
    implementation("org.apache.poi:poi-ooxml:6.0.0")
    // Scalr (image resizer with better quality)
    implementation("org.imgscalr:imgscalr-lib:4.2")

    // SVG
    implementation("org.apache.xmlgraphics:batik-transcoder:1.20")
    implementation("org.apache.xmlgraphics:batik-codec:1.20")

    // Devtools
    runtimeOnly("org.springframework.boot:spring-boot-devtools")

    // Testing
    testImplementation("org.springframework.boot:spring-boot-starter-security-test")
    testImplementation("org.springframework.boot:spring-boot-starter-test")
    testImplementation("org.springframework.boot:spring-boot-starter-webmvc-test")
    testImplementation("org.springframework.boot:spring-boot-starter-restclient-test")
    testImplementation("org.springframework.restdocs:spring-restdocs-mockmvc")
    testImplementation("org.assertj:assertj-core:3.27.7")
    testImplementation("org.springframework.boot:spring-boot-testcontainers")
    testImplementation("org.testcontainers:testcontainers:$testcontainersVersion")
    testImplementation("org.testcontainers:postgresql:$testcontainersVersion")
    testImplementation("org.testcontainers:junit-jupiter:$testcontainersVersion")
    testImplementation("org.testcontainers:kafka:$testcontainersVersion")
    testImplementation("io.ktor:ktor-client-mock")
    testImplementation("jakarta.servlet:jakarta.servlet-api:6.1.0")
    testImplementation("com.squareup.okhttp3:mockwebserver:5.5.1")
    testImplementation("net.ttddyy:datasource-proxy:1.11.1")
    testImplementation("io.mockk:mockk:1.14.12")
    testImplementation("com.nhaarman.mockitokotlin2:mockito-kotlin:2.2.0")
    testImplementation("org.springframework.kafka:spring-kafka-test") {
        exclude(group = "ch.qos.logback", module = "logback-classic")
    }
    testImplementation("org.awaitility:awaitility:4.4.0")
}

springBoot {
    mainClass.set("fr.gouv.cacem.monitorenv.MonitorEnvApplicationKt")

    buildInfo {
        properties {
            additional =
                mapOf(
                    "commit.hash" to "COMMIT_TO_CHANGE",
                )
        }
    }
}

tasks.withType<JavaCompile> {
    options.encoding = "UTF-8"
}

tasks.withType<Javadoc> {
    options.encoding = "UTF-8"
}

configure<KtlintExtension> {
    verbose.set(true)
    android.set(false)
    outputToConsole.set(true)
    ignoreFailures.set(true)
}

tasks.named<Test>("test") {
    useJUnitPlatform()

    testLogging {
        events("passed")
    }
}
