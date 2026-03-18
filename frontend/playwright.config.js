import { defineConfig } from '@playwright/test';
import dotenv from 'dotenv';

dotenv.config();

export default defineConfig({
  testDir: './tests',
  outputDir: 'test-results',
  timeout: 180000,
  workers: 1,

  use: {
    baseURL: process.env.BASE_URL,
    headless: false
  },

  projects: [
    {
      name: 'setup',
      testMatch: /login\.setup\.spec\.js/,
      use: {
        storageState: undefined
      }
    },
    {
      name: 'frontend-tests',
      testIgnore: /login\.setup\.spec\.js/,
      use: {
        storageState: 'auth/user.json'
      }
    }
  ]
});
