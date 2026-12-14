import { readFileSync } from 'node:fs';

import eslint from '@eslint/js';
import nextPlugin from '@next/eslint-plugin-next';
import prettier from 'eslint-config-prettier';
import betterTailwindcss from 'eslint-plugin-better-tailwindcss';
import importPlugin from 'eslint-plugin-import-x';
import jsxA11y from 'eslint-plugin-jsx-a11y';
import prettierPlugin from 'eslint-plugin-prettier';
import reactHooks from 'eslint-plugin-react-hooks';
import { defineConfig } from 'eslint/config';
import tseslint from 'typescript-eslint';

// Class names declared in globals.css, as exact-match patterns.
const globalsCssClasses = [
  ...new Set(
    readFileSync(`${import.meta.dirname}/src/app/globals.css`, 'utf8')
      .replace(/\/\*[\s\S]*?\*\//g, '')
      .matchAll(/\.([a-z_][\w-]*)/gi)
      .map((m) => `^${m[1]}$`),
  ),
];

export default defineConfig(
  // Base ESLint recommended rules
  eslint.configs.recommended,

  // Global ignores
  {
    ignores: ['node_modules/**', '.next/**', 'out/**', 'build/**', '.vercel/**', 'next-env.d.ts'],
  },

  // Main source files - strict TypeScript checking
  {
    files: ['src/**/*.ts', 'src/**/*.tsx'],
    extends: [
      ...tseslint.configs.strictTypeChecked,
      ...tseslint.configs.stylisticTypeChecked,
      prettier,
    ],
    languageOptions: {
      parserOptions: {
        project: './tsconfig.json',
        tsconfigRootDir: import.meta.dirname,
      },
      globals: {
        React: 'readonly',
      },
    },
    plugins: {
      '@next/next': nextPlugin,
      'react-hooks': reactHooks,
      'jsx-a11y': jsxA11y,
      'import-x': importPlugin,
      prettier: prettierPlugin,
    },
    settings: {
      'import-x/resolver': {
        typescript: {
          alwaysTryTypes: true,
          project: './tsconfig.json',
        },
      },
    },
    rules: {
      // Next.js rules
      ...nextPlugin.configs.recommended.rules,

      // React Hooks
      ...reactHooks.configs.recommended.rules,

      // Accessibility
      'jsx-a11y/alt-text': ['warn', { elements: ['img'], img: ['Image'] }],
      'jsx-a11y/aria-props': 'warn',
      'jsx-a11y/aria-proptypes': 'warn',
      'jsx-a11y/aria-unsupported-elements': 'warn',
      'jsx-a11y/role-has-required-aria-props': 'warn',
      'jsx-a11y/role-supports-aria-props': 'warn',

      // Prettier integration
      'prettier/prettier': 'error',

      // Type import rules (critical for Next.js bundle optimization)
      '@typescript-eslint/consistent-type-imports': 'error',
      '@typescript-eslint/no-import-type-side-effects': 'error',
      '@typescript-eslint/consistent-type-definitions': ['error', 'type'],

      // TypeScript strict rules - adjusted for Next.js
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/no-non-null-assertion': 'error',

      // Relax these for Next.js APIs that use `any`
      '@typescript-eslint/no-unsafe-assignment': 'warn',
      '@typescript-eslint/no-unsafe-member-access': 'warn',
      '@typescript-eslint/no-unsafe-call': 'warn',
      '@typescript-eslint/no-unsafe-return': 'warn',
      '@typescript-eslint/no-unsafe-argument': 'warn',

      // Turn off for React event handlers
      '@typescript-eslint/unbound-method': 'off',

      // Import organization rules
      'import-x/first': 'error',
      'import-x/no-duplicates': 'error',
      'import-x/no-anonymous-default-export': 'warn',
      'import-x/newline-after-import': 'error',
      'import-x/order': [
        'error',
        {
          groups: [
            ['builtin', 'external'],
            'internal',
            ['parent', 'sibling', 'index'],
            'object',
            'type',
          ],
          'newlines-between': 'always',
          alphabetize: {
            order: 'asc',
            caseInsensitive: true,
          },
        },
      ],
    },
  },

  // Tailwind class correctness. Tailwind 4 silently drops classes it doesn't
  // know, so unknown/conflicting classes must fail lint instead.
  {
    files: ['src/**/*.ts', 'src/**/*.tsx'],
    extends: [betterTailwindcss.configs.correctness],
    settings: {
      'better-tailwindcss': {
        entryPoint: 'src/app/globals.css',
      },
    },
    rules: {
      // Plain classes defined in globals.css (.glass, .card, …) are valid but
      // unknown to Tailwind; allow exactly those.
      'better-tailwindcss/no-unknown-classes': ['error', { ignore: globalsCssClasses }],
    },
  },

  // Config files - more lenient rules
  {
    files: ['*.config.js', '*.config.mjs', '*.config.ts', 'next.config.ts'],
    extends: [...tseslint.configs.recommended],
    rules: {
      '@typescript-eslint/no-unsafe-assignment': 'off',
      '@typescript-eslint/no-unsafe-call': 'off',
      '@typescript-eslint/no-unsafe-member-access': 'off',
      '@typescript-eslint/no-unsafe-return': 'off',
      '@typescript-eslint/no-var-requires': 'off',
      '@typescript-eslint/no-require-imports': 'off',
    },
  },
);
