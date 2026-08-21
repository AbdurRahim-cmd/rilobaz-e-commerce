export default {
  testEnvironment: "node",

  roots: ["<rootDir>/tests"],

  testMatch: ["**/*.test.js"],

  clearMocks: true,

  setupFilesAfterEnv: ["<rootDir>/tests/setup.js"],

  coverageDirectory: "coverage",

  collectCoverageFrom: ["src/**/*.js", "!src/server.js", "!src/config/**"],
};
