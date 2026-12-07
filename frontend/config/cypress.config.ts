/* eslint-disable import/extensions */
import { defineConfig } from 'cypress'

const IS_CI = Boolean(process.env.CI)
const WEBAPP_PORT = IS_CI ? 8880 : 3000
const WEBAPP_HOST = IS_CI ? '0.0.0.0' : 'localhost'

export default defineConfig({
  e2e: {
    baseUrl: `http://${WEBAPP_HOST}:${WEBAPP_PORT}`,
    expose: {
      // In CI, Keycloak is proxied by the backend (same origin as the app).
      // Locally, the browser is redirected straight to Keycloak on another origin.
      KEYCLOAK_URL: IS_CI ? undefined : 'http://localhost:8085'
    },
    specPattern: ['cypress/e2e/**/*.spec.ts']
  },
  pageLoadTimeout: 120000,
  projectId: 's1fr1i',
  retries: {
    openMode: 0,
    runMode: 5
  },
  screenshotOnRunFailure: true,
  scrollBehavior: false,
  viewportHeight: 1024,
  viewportWidth: 1280,
  waitForAnimations: true
})
