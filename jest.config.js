const { createCjsPreset } = require('jest-preset-angular/presets');

/** The core logic every feature relies on must stay well tested. */
const CORE = { statements: 90, branches: 80, functions: 90, lines: 90 };

/** @type {import('jest').Config} */
module.exports = {
  ...createCjsPreset(),
  testEnvironment: '<rootDir>/jest.environment.js',
  setupFilesAfterEnv: ['<rootDir>/setup-jest.ts'],
  testMatch: ['<rootDir>/src/**/*.spec.ts'],
  collectCoverageFrom: ['src/app/**/*.ts', '!src/app/**/*.spec.ts'],
  // `npm run test:coverage` fails if coverage drops below these (%).
  coverageThreshold: {
    // Everything outside the folders below: a floor just under today's numbers.
    global: { statements: 30, branches: 25, functions: 40, lines: 30 },
    './src/app/core/store/': CORE,
    './src/app/core/interceptors/': CORE,
    './src/app/core/validators/': CORE,
  },
};
