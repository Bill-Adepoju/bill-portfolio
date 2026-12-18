// @ts-check
import eslint from '@eslint/js';
import prettier from 'eslint-config-prettier';
import eslintPluginAstro from 'eslint-plugin-astro';
import pluginCypress from 'eslint-plugin-cypress';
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
    files: ['cypress/**/*.ts'],
    extends: [pluginCypress.configs.recommended],
    languageOptions: { globals: globals.browser },
    rules: {
      // Chai assertions (`expect(x).to.be.true`) are expressions by design.
      '@typescript-eslint/no-unused-expressions': 'off',
    },
  },
  {
    // Config files are plain JS, and .astro files are type-checked by `astro check`,
    // so type-aware lint rules are skipped for both.
    files: ['**/*.js', '**/*.astro'],
    extends: [tseslint.configs.disableTypeChecked],
  },
  // Last, so Prettier owns formatting and ESLint only reports real problems.
  prettier,
);
