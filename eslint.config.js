// @ts-check
import eslint from '@eslint/js';
import prettier from 'eslint-config-prettier';
import eslintPluginAstro from 'eslint-plugin-astro';
import { defineConfig, globalIgnores } from 'eslint/config';
import globals from 'globals';
import tseslint from 'typescript-eslint';

export default defineConfig(
  globalIgnores(['node_modules/', 'dist/', 'reports/', 'coverage/', '.astro/']),
  eslint.configs.recommended,
  tseslint.configs.strictTypeChecked,
  tseslint.configs.stylisticTypeChecked,
  {
    languageOptions: {
      globals: globals.node,
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
    rules: {
      // node:test's describe/it return promises that the runner itself tracks.
      '@typescript-eslint/no-floating-promises': [
        'error',
        {
          allowForKnownSafeCalls: [
            { from: 'package', package: 'node:test', name: ['describe', 'it', 'test'] },
          ],
        },
      ],
    },
  },
  eslintPluginAstro.configs.recommended,
  {
    // Config files are plain JS, and .astro files are type-checked by `astro check`,
    // so type-aware lint rules are skipped for both.
    files: ['**/*.js', '**/*.astro'],
    extends: [tseslint.configs.disableTypeChecked],
  },
  // Last, so Prettier owns formatting and ESLint only reports real problems.
  prettier,
);
