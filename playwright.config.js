// playwright.config.js
const { defineConfig } = require('@playwright/test');

module.exports = defineConfig({

  timeout: 180000,

  testDir: './retailer/test',

  fullyParallel: false,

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
        storageState: 'retailer/auth/auth.json',
        headless: false
      },
    },

  ],

});