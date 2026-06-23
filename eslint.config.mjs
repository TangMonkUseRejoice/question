import { defineConfig } from 'eslint/config';
import eslint from '@eslint/js';
import globals from 'globals';
import tseslint from 'typescript-eslint';
import prettierConfig from 'eslint-config-prettier';
import stylistic from '@stylistic/eslint-plugin';
import react from 'eslint-plugin-react';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';

import baseRules from './eslint/rules.base.mjs';
import tsRules from './eslint/rules.typescript.mjs';
import reactRules from './eslint/rules.react.mjs';
import stylisticRules from './eslint/rules.stylistic.mjs';
import boundaryRules from './eslint/rules.boundaries.mjs';

const ignores = [
  'dist',
  '**/dist',
  'build',
  '**/build',
  'node_modules',
  '**/node_modules',
  '.omx',
  '.turbo',
  '*.config.js',
  '*.config.cjs',
  '*.config.ts',
  '**/*.config.js',
  '**/*.config.cjs',
  '**/*.config.ts',
  '*.env',
  '**/*.tsbuildinfo',
  'apps/miniapp/dist',
  'apps/miniapp/types',
  'apps/miniapp/config'
];

export default defineConfig([
  { ignores },
  {
    settings: {
      react: {
        version: '18.3'
      }
    }
  },
  eslint.configs.recommended,
  ...tseslint.configs.recommended,
  react.configs.flat.recommended,
  react.configs.flat['jsx-runtime'],
  {
    files: ['**/*.{js,jsx,ts,tsx,mjs,cjs}'],
    plugins: {
      '@stylistic': stylistic
    },
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      globals: {
        ...globals.browser
      }
    }
  },
  {
    files: ['**/*.{ts,tsx}'],
    rules: {
      ...tsRules.rules,
      '@stylistic/ts/indent': 'off',
      '@stylistic/ts/member-delimiter-style': 'off',
      '@stylistic/ts/type-annotation-spacing': 'off'
    }
  },
  {
    files: ['**/*.{jsx,tsx}'],
    plugins: {
      'react-hooks': reactHooks,
      'react-refresh': reactRefresh
    },
    rules: {
      ...reactHooks.configs.recommended.rules,
      ...reactRules.rules,
      'react/prop-types': 'off'
    }
  },
  {
    files: ['**/*.d.ts'],
    rules: {
      '@typescript-eslint/consistent-type-definitions': 'off',
      '@typescript-eslint/no-unused-vars': 'off'
    }
  },
  {
    files: [
      'eslint.config.mjs',
      'eslint/**/*.mjs',
      'packages/config/**/*.js',
      'apps/**/postcss.config.js'
    ],
    languageOptions: {
      globals: {
        ...globals.node
      }
    }
  },
  {
    files: [
      'packages/ui/**/*.{jsx,tsx}',
      'packages/admin-ui/**/*.{jsx,tsx}'
    ],
    rules: {
      'react-refresh/only-export-components': 'off'
    }
  },
  {
    files: [
      'apps/admin/src/router/**/*.tsx',
      'apps/admin/src/layouts/**/*.tsx',
      'apps/admin/src/features/dashboard/components/chart-panels.tsx'
    ],
    rules: {
      'react-refresh/only-export-components': 'off',
      'react-hooks/refs': 'off'
    }
  },
  prettierConfig,
  {
    files: ['**/*.{ts,tsx}'],
    plugins: {
      '@stylistic/ts': stylistic
    },
    rules: {
      ...stylisticRules.typescript,
      ...stylisticRules.base
    }
  },
  {
    files: ['**/*.{js,jsx,ts,tsx,mjs,cjs}'],
    rules: baseRules.rules
  },
  ...boundaryRules
]);
