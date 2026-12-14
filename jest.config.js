const { createCjsPreset } = require('jest-preset-angular/presets');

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
    '!src/app/app.config.ts',
    '!src/app/**/*.routes.ts',
  ],
  coverageThreshold: {
    global: { statements: 70, branches: 70, functions: 80, lines: 70 },
    './src/app/core/store/': CORE,
    './src/app/core/interceptors/': CORE,
    './src/app/core/validators/': CORE,
  },
};
