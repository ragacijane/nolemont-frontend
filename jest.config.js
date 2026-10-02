/** @type {import('jest').Config} */
const nextJest = require('next/jest');
const {
  COVERAGE_PATH_IGNORE_PATTERNS,
  buildProjectCollectCoverageFrom,
} = require('./jest.coverage.cjs');

const createJestConfig = nextJest({
  dir: './',
});

const customJestConfig = {
  watchman: false,
  testEnvironment: 'jest-environment-jsdom',
  setupFilesAfterEnv: ['<rootDir>/jest.setup.ts'],
  modulePathIgnorePatterns: ['<rootDir>/.next/'],
  testPathIgnorePatterns: ['<rootDir>/.next/', '<rootDir>/node_modules/'],
  testMatch: [
    '**/__tests__/**/*.(test|spec).(ts|tsx)',
    '**/?(*.)+(test|spec).(ts|tsx)',
  ],
  coverageReporters: ['text', 'text-summary'],
  collectCoverageFrom: buildProjectCollectCoverageFrom(),
  coveragePathIgnorePatterns: COVERAGE_PATH_IGNORE_PATTERNS,
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/$1',
    '^.+\\.(css|less|scss|sass)$': 'identity-obj-proxy',
    '^.+\\.(png|jpg|jpeg|gif|webp|avif|svg)$':
      '<rootDir>/test/__mocks__/fileMock.ts',
  },
};

module.exports = createJestConfig(customJestConfig);
