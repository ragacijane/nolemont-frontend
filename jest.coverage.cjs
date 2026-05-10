const SOURCE_DIRECTORIES = [
  'app',
  'core',
  'lib',
  'components',
  'constants',
  'contexts',
  'hooks',
  'screens-outside-router',
];

const COVERAGE_FILE_EXTENSIONS = '{ts,tsx,js,jsx}';

const COMMON_COVERAGE_EXCLUDES = [
  '!app/fonts.ts',
  '!**/*.d.ts',
  '!**/node_modules/**',
  '!**/dist/**',
  '!**/*.test.{ts,tsx,js,jsx}',
  '!**/*.spec.{ts,tsx,js,jsx}',
  '!**/dto/**',
  '!**/dtos/**',
  '!**/models/**',
  '!**/enum/**',
  '!**/enums/**',
  '!**/types/**',
  '!**/type/**',
  '!**/data/**',
  '!**/exceptions/**',
  '!**/events/**',
  '!**/*.module.ts',
];

const COVERAGE_PATH_IGNORE_PATTERNS = [
  '\\.module\\.ts$',
  '/dto/',
  '/dtos/',
  '/models/',
  '/enums/',
  '/enum/',
  '/data/',
  '/exceptions/',
  '/types/',
  '/type/',
  '/events/',
];

function buildProjectCollectCoverageFrom() {
  return [
    ...SOURCE_DIRECTORIES.map(
      dir => `${dir}/**/*.${COVERAGE_FILE_EXTENSIONS}`
    ),
    ...COMMON_COVERAGE_EXCLUDES,
  ];
}

function buildModuleCollectCoverageFrom(modulePath) {
  return [
    `${modulePath}/**/*.${COVERAGE_FILE_EXTENSIONS}`,
    `!${modulePath}/**/__tests__/**`,
    ...COMMON_COVERAGE_EXCLUDES,
  ];
}

module.exports = {
  COVERAGE_PATH_IGNORE_PATTERNS,
  buildModuleCollectCoverageFrom,
  buildProjectCollectCoverageFrom,
};
