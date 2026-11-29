// eslint flat config: @eslint/js recommended over the browser code, the Pages Functions (worker)
// and the node test scripts. No rule is turned off; caught errors may go unused (the code style
// keeps `catch (e)` for clarity), every other unused name is an error.
import js from "@eslint/js";
import globals from "globals";

export default [
  { ignores: ["node_modules/**", ".wrangler/**", "tests/results/**"] },
  js.configs.recommended,
  {
    files: ["**/*.js", "**/*.mjs"],
    languageOptions: { ecmaVersion: "latest", sourceType: "module" },
    rules: { "no-unused-vars": ["error", { caughtErrors: "none", ignoreRestSiblings: true, varsIgnorePattern: "^_" }] },
  },
  { files: ["public/js/**/*.js"], languageOptions: { globals: { ...globals.browser } } },
  { files: ["public/sw.js"], languageOptions: { sourceType: "script", globals: { ...globals.serviceworker } } },
  { files: ["functions/**/*.js"], languageOptions: { globals: { ...globals.worker, HTMLRewriter: "readonly" } } },
  { files: ["tests/**/*.mjs", "tests/**/*.js", "eslint.config.js"], languageOptions: { globals: { ...globals.node, ...globals.browser } } },
];
