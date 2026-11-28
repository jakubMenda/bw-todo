import { baseConfig } from "@bw-todo/eslint-config"
import { defineConfig } from "eslint/config"

export default defineConfig([
  baseConfig,
  {
    languageOptions: {
      parserOptions: { tsconfigRootDir: import.meta.dirname },
    },
  },
])
