// Lint rules of the code. They check module borders, refuse console output and log codes that the catalogue
// does not know; types are checked by tsc.
import { createProjectGraphAsync } from '@nx/devkit';
import { defineConfig, globalIgnores } from 'eslint/config';
import tseslint from 'typescript-eslint';
import codes from './tooling/eslint/log-codes.mjs';
import borders from './tooling/eslint/module-borders.mjs';
import providers from './tooling/eslint/providers.mjs';
import tenant from './tooling/eslint/tenant-rows.mjs';

// The border rule reads the project graph of Nx and skips itself without a word of failure when there is
// none, so build it before any file is linted.
await createProjectGraphAsync();

/** Who may use whom, by the tags in each package.json. */
const depConstraints = [
  // By layer: apps sit on domain modules, domain modules on the kernel, everything on contracts.
  { sourceTag: 'type:app', onlyDependOnLibsWithTags: ['type:domain', 'type:kernel', 'type:contracts'] },
  { sourceTag: 'type:domain', onlyDependOnLibsWithTags: ['type:domain', 'type:kernel', 'type:contracts'] },
  { sourceTag: 'type:kernel', onlyDependOnLibsWithTags: ['type:kernel', 'type:contracts'] },
  { sourceTag: 'type:contracts', onlyDependOnLibsWithTags: ['type:contracts'] },
  // By where the code runs: browser code never pulls in server code.
  { sourceTag: 'platform:web', onlyDependOnLibsWithTags: ['platform:web', 'platform:shared'] },
  { sourceTag: 'platform:backend', onlyDependOnLibsWithTags: ['platform:backend', 'platform:shared'] },
  { sourceTag: 'platform:shared', onlyDependOnLibsWithTags: ['platform:shared'] },
];

export default defineConfig(
  globalIgnores(['**/dist/**', '**/.angular/**']),
  tseslint.configs.recommended,
  {
    files: ['**/*.{ts,mts,cts,tsx}'],
    plugins: { app: borders, logs: codes },
    rules: {
      'app/module-borders': ['error', { depConstraints }],
      // One log format: use the logger of @app/platform, and a code of the catalogue for what goes wrong.
      'no-console': 'error',
      'logs/known-code': 'error',
    },
  },
  {
    // The one place that may write to the browser console, and only in development.
    files: ['apps/web/src/app/recorder.ts'],
    rules: { 'no-console': 'off' },
  },
  {
    // Module code reaches tenant data through tenantRows only. The rule reads types, so it needs the program.
    // Tests and sample rows write for several tenants on purpose.
    files: ['libs/domain/**/*.{ts,mts,cts,tsx}'],
    ignores: ['**/*.test.ts', '**/*.testkit.ts', '**/*.sample.ts'],
    languageOptions: { parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname } },
    plugins: { tenant },
    rules: { 'tenant/rows-only': 'error' },
  },
  {
    // Outside services stay behind their adapters. No comment in these files can switch a rule off.
    files: ['libs/{domain,contracts}/**/*.{ts,mts,cts,tsx}', 'apps/{api,worker}/src/**/*.{ts,mts,cts,tsx}'],
    ignores: ['**/*.test.ts', '**/*.testkit.ts'],
    linterOptions: { noInlineConfig: true },
    plugins: { providers },
    rules: { 'providers/inside-adapters': 'error' },
  },
  // Every module trusts the kernel: no comment there switches a rule off either.
  { files: ['libs/kernel/**/*.{ts,mts,cts,tsx}'], linterOptions: { noInlineConfig: true } },
);
