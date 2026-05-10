const { spawnSync } = require('node:child_process');
const {
  COVERAGE_PATH_IGNORE_PATTERNS,
  buildModuleCollectCoverageFrom,
} = require('../jest.coverage.cjs');

const modulePath = process.argv[2];

if (!modulePath) {
  console.error('Usage: npm run test:module -- <path>');
  process.exit(1);
}

const jestArgs = [
  modulePath,
  '--coverage',
  '--maxWorkers=4',
  '--watchman=false',
  ...buildModuleCollectCoverageFrom(modulePath).flatMap(pattern => [
    '--collectCoverageFrom',
    pattern,
  ]),
  '--coveragePathIgnorePatterns',
  COVERAGE_PATH_IGNORE_PATTERNS.join('|'),
];

const result = spawnSync(
  process.execPath,
  [require.resolve('jest/bin/jest'), ...jestArgs],
  {
    stdio: 'inherit',
    env: process.env,
  }
);

if (result.error) {
  console.error(result.error);
  process.exit(1);
}

process.exit(result.status ?? 1);
