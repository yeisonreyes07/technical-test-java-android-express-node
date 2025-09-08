module.exports = {
  // Entorno de prueba
  testEnvironment: 'node',

  // Directorios de pruebas
  testMatch: ['**/tests/**/*.test.js', '**/__tests__/**/*.js'],

  // Directorios a ignorar
  testPathIgnorePatterns: ['/node_modules/', '/build/', '/dist/'],

  // Configuración de cobertura
  collectCoverage: false,
  coverageDirectory: 'coverage',
  coverageReporters: ['text', 'lcov', 'html'],
  collectCoverageFrom: [
    'app/**/*.js',
    '!app/models/index.js',
    '!**/node_modules/**',
    '!**/tests/**',
  ],

  // Configuración de setup
  setupFilesAfterEnv: ['<rootDir>/tests/setup.js'],

  // Timeout para tests
  testTimeout: 10000,

  // Configuración de módulos
  moduleFileExtensions: ['js', 'json'],

  // Transformaciones
  transform: {
    '^.+\\.js$': 'babel-jest',
  },

  // Configuración de base de datos de prueba
  globalSetup: '<rootDir>/tests/globalSetup.js',
  globalTeardown: '<rootDir>/tests/globalTeardown.js',

  // Configuración de variables de entorno
  setupFiles: ['<rootDir>/tests/envSetup.js'],

  // Configuración de logging
  verbose: true,
  silent: false,

  // Configuración de watchman
  watchman: false,

  // Configuración de cache
  cache: false,

  // Configuración de workers
  maxWorkers: 1,
};
