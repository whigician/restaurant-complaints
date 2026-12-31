import js from '@eslint/js';
import jsxA11y from 'eslint-plugin-jsx-a11y';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';
import globals from 'globals';
import tseslint from 'typescript-eslint';

export default tseslint.config(
  { ignores: ['dist'] },
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      js.configs.recommended,
      ...tseslint.configs.strict,
      jsxA11y.flatConfigs.recommended,
      reactHooks.configs.flat.recommended,
    ],
    languageOptions: { globals: globals.browser },
    rules: {
      // Lengths and look-ups are checked where it matters; "!" marks the ones that cannot fail.
      '@typescript-eslint/no-non-null-assertion': 'off',
      // A function with more branches than this should be split.
      complexity: ['error', 20],
    },
  },
  {
    // With type information: also catches forgotten promises and values without a type.
    files: ['src/**/*.{ts,tsx}'],
    extends: [...tseslint.configs.recommendedTypeChecked],
    languageOptions: { parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname } },
    rules: { '@typescript-eslint/no-non-null-assertion': 'off' },
  },
  {
    files: ['src/**/*.tsx'],
    // Contexts live next to their hooks in these folders.
    ignores: ['src/**/*.test.tsx', 'src/lib/*', 'src/motion/*', 'src/slides/registry.tsx'],
    extends: [reactRefresh.configs.vite],
  },
);
