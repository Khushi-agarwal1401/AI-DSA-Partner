import type { Config } from 'jest';

const config: Config = {
  testEnvironment: 'node',
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1',
    '^jose$': '<rootDir>/__mocks__/jose.ts',
    '^groq-sdk$': '<rootDir>/__mocks__/groq-sdk.ts',
    '^@google/generative-ai$': '<rootDir>/__mocks__/google-generative-ai.ts',
  },
  testMatch: ['**/__tests__/**/*.test.ts', '**/__tests__/**/*.test.tsx'],
  transform: {
    '^.+\\.(ts|tsx)$': ['ts-jest', {
      tsconfig: 'tsconfig.json',
      useESM: false,
    }],
  },
  transformIgnorePatterns: [
    'node_modules/(?!(jose|groq-sdk|@google|zod)/)',
  ],
  collectCoverageFrom: [
    'src/lib/server/**/*.ts',
    '!src/lib/server/**/*.test.ts',
  ],
  setupFilesAfterEnv: ['<rootDir>/jest.setup.ts'],
  moduleFileExtensions: ['ts', 'tsx', 'js', 'jsx', 'json', 'node'],
};

export default config;