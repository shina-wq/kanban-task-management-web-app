const { createCjsPreset } = require('jest-preset-angular/presets');

/** The core logic every feature relies on must stay well tested. */
const CORE = { statements: 90, branches: 80, functions: 90, lines: 90 };

/** @type {import('jest').Config} */
module.exports = {
  ...createCjsPreset(),
  testEnvironment: '<rootDir>/jest.environment.js',
  setupFilesAfterEnv: ['<rootDir>/setup-jest.ts'],
  testMatch: ['<rootDir>/src/**/*.spec.ts'],
  collectCoverageFrom: [
    'src/app/**/*.ts',
    '!src/app/**/*.spec.ts',
    // Setup with no logic to test: providers and route tables.
    '!src/app/app.config.ts',
    '!src/app/**/*.routes.ts',
  ],
  // `npm run test:coverage` fails if coverage drops below these (%).
  coverageThreshold: {
    // Everything outside the folders below: a floor a little under today's numbers.
    global: { statements: 70, branches: 70, functions: 80, lines: 70 },
    './src/app/core/store/': CORE,
    './src/app/core/interceptors/': CORE,
    './src/app/core/validators/': CORE,
  },
};
