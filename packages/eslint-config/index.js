import js from "@eslint/js"
import prettierConfig from "eslint-config-prettier"
import unicorn from "eslint-plugin-unicorn"
import { defineConfig } from "eslint/config"
import globals from "globals"
import tseslint from "typescript-eslint"

export const baseConfig = defineConfig([
  js.configs.recommended,
  tseslint.configs.strictTypeChecked,
  {
    languageOptions: {
      parserOptions: { projectService: true },
    },
    plugins: { unicorn },
    rules: {
      "@typescript-eslint/no-unused-vars": [
        "error",
        { argsIgnorePattern: "^_", varsIgnorePattern: "^_", caughtErrorsIgnorePattern: "^_" },
      ],
      "no-nested-ternary": "error",
      "no-param-reassign": ["error", { props: true }],
      "unicorn/no-array-sort": "error",
      "unicorn/no-array-reverse": "error",
    },
  },
  {
    files: ["**/*.{js,mjs,cjs}"],
    extends: [tseslint.configs.disableTypeChecked],
  },
  prettierConfig,
])

export const nodeConfig = defineConfig([
  baseConfig,
  {
    languageOptions: { globals: globals.node },
  },
])
