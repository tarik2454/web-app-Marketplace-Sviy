import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

import js from '@eslint/js';
import { defineConfig, globalIgnores } from 'eslint/config';
import nextCoreWebVitals from 'eslint-config-next/core-web-vitals';
import nextTypescript from 'eslint-config-next/typescript';
import prettierConfig from 'eslint-config-prettier/flat';
import unusedImports from 'eslint-plugin-unused-imports';

const tsconfigRootDir = dirname(fileURLToPath(import.meta.url));

const SOURCE_FILES = ['**/*.{js,jsx,mjs,cjs,ts,tsx}'];
const JAVASCRIPT_FILES = ['**/*.{js,jsx,mjs,cjs}'];
const TYPESCRIPT_FILES = ['**/*.{ts,tsx}'];

const eslintConfig = defineConfig([
  {
    ...js.configs.recommended,
    name: 'project/javascript-recommended',
    files: JAVASCRIPT_FILES,
  },
  ...nextCoreWebVitals,
  ...nextTypescript,
  {
    name: 'project/source-rules',
    files: SOURCE_FILES,
    plugins: {
      'unused-imports': unusedImports,
    },
    rules: {
      'no-console': 'warn',
      'no-debugger': 'error',
      'no-empty': ['warn', { allowEmptyCatch: true }],
      'prefer-const': 'warn',

      'no-lonely-if': 'warn',
      'no-else-return': 'warn',

      'no-unused-vars': 'off',
      '@typescript-eslint/no-unused-vars': 'off',
      'unused-imports/no-unused-imports': 'error',
      'unused-imports/no-unused-vars': [
        'warn',
        {
          vars: 'all',
          varsIgnorePattern: '^_',
          args: 'after-used',
          argsIgnorePattern: '^_',
        },
      ],

      'react/self-closing-comp': 'warn',
      'react/jsx-curly-brace-presence': [
        'error',
        { props: 'never', children: 'ignore' },
      ],
      'jsx-a11y/anchor-is-valid': 'warn',

      'import/order': [
        'warn',
        {
          groups: [
            'builtin',
            'external',
            'internal',
            ['parent', 'sibling', 'index'],
            'type',
            'object',
          ],
          pathGroups: [
            {
              pattern: 'react',
              group: 'external',
              position: 'before',
            },
            {
              pattern: 'next',
              group: 'external',
              position: 'before',
            },
            {
              pattern: 'next/**',
              group: 'external',
              position: 'before',
            },
            {
              pattern: '@/**',
              group: 'internal',
              position: 'after',
            },
          ],
          pathGroupsExcludedImportTypes: ['builtin'],
          'newlines-between': 'always',
          alphabetize: {
            order: 'asc',
            caseInsensitive: true,
          },
        },
      ],
    },
  },
  {
    name: 'project/javascript-rules',
    files: JAVASCRIPT_FILES,
    rules: {
      'no-use-before-define': 'error',
      'no-unused-expressions': 'warn',
    },
  },
  {
    name: 'project/typescript-rules',
    files: TYPESCRIPT_FILES,
    languageOptions: {
      parserOptions: {
        projectService: true,
        tsconfigRootDir,
      },
    },
    rules: {
      'no-use-before-define': 'off',
      'no-unused-expressions': 'off',
      'require-await': 'off',
      '@typescript-eslint/no-floating-promises': 'error',
      '@typescript-eslint/no-use-before-define': 'error',
      '@typescript-eslint/no-unused-expressions': 'warn',
      '@typescript-eslint/require-await': 'warn',
      '@typescript-eslint/no-explicit-any': 'warn',
      '@typescript-eslint/no-empty-object-type': 'warn',

      '@typescript-eslint/consistent-type-definitions': ['error', 'type'],
      '@typescript-eslint/naming-convention': [
        'warn',
        {
          selector: 'typeAlias',
          format: ['PascalCase'],
          prefix: ['T'],
        },
        {
          selector: 'enum',
          format: ['PascalCase'],
          prefix: ['E'],
        },
      ],
    },
  },
  prettierConfig,
  globalIgnores([
    '.next/**',
    'out/**',
    'build/**',
    'coverage/**',
    'next-env.d.ts',
    'test-results/**',
    'playwright-report/**',
    '.vercel/**',
    '.husky/_/**',
  ]),
]);

export default eslintConfig;
