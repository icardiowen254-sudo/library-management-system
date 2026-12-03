module.exports = {
  testEnvironment: 'node',
  testRegex: '.*\\.spec\\.ts
  transform: {
    '^.+\\.(t|j)s$': ['ts-jest', {
      tsconfig: {
        module: 'Node16',
        moduleResolution: 'Node16',
        target: 'ES2020',
        experimentalDecorators: true,
        emitDecoratorMetadata: true,
        esModuleInterop: true,
      },
    }],
  },
  moduleFileExtensions: ['ts', 'js', 'json'],
};
,
  testPathIgnorePatterns: ['/node_modules/', '/src/app.controller.spec.ts'],
  transform: {
    '^.+\\.(t|j)s$': ['ts-jest', {
      tsconfig: {
        module: 'Node16',
        moduleResolution: 'Node16',
        target: 'ES2020',
        experimentalDecorators: true,
        emitDecoratorMetadata: true,
        esModuleInterop: true,
      },
    }],
  },
  moduleFileExtensions: ['ts', 'js', 'json'],
};
