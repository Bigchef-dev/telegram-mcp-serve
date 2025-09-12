/** @type {import('ts-jest').JestConfigWithTsJest} */
export default {
  preset: "ts-jest/presets/default-esm",
  testEnvironment: "node",
  moduleFileExtensions: ["ts", "js"],
  transform: {
    "^.+\\.ts$": [
      "ts-jest",
      {
        useESM: true,
        tsconfig: {
          module: "esnext",
          target: "es2020",
          isolatedModules: true,
        },
      },
    ],
  },
  testMatch: ["**/tests/**/*.test.ts", "**/__tests__/**/*.test.ts"],
  setupFilesAfterEnv: ["<rootDir>/jest.setup.js"],
  extensionsToTreatAsEsm: [".ts"],
  moduleNameMapper: {
    "^(\\.{1,2}/.*)\\.js$": "$1",
    "^.*\\/sqlite\\.database\\.js$":
      "<rootDir>/src/tests/__mocks__/sqlite.database.ts",
  },
  // Set default timeout for all tests to 60 seconds (60000 ms)
  testTimeout: 60000,
  // Exclude dist folder to avoid conflicts
  testPathIgnorePatterns: ["/node_modules/", "/dist/"],
};
