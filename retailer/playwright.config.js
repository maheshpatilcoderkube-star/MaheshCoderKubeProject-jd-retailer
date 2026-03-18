// playwright.config.js
const { defineConfig } = require('@playwright/test');

module.exports = defineConfig({

  timeout: 180000,

  testDir: './tests',
  outputDir: 'test-results',
  testMatch: ['setup/**/*.spec.js', 'automation/**/*.spec.js'],

  fullyParallel: false,

  use: {
    headless: false
  },

  projects: [

    {
      name: 'setup',
      testMatch: /.*\.setup\.spec\.js/,
    },

    {
      name: 'authenticated',
      dependencies: ['setup'],
      testIgnore: /.*\.setup\.spec\.js/,

      use: {
        storageState: 'auth/auth.json'
      },
    },

  ],

});
