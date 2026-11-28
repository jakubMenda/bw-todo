import { nodeConfig } from "@bw-todo/eslint-config"
import { defineConfig } from "eslint/config"

export default defineConfig([
  nodeConfig,
  {
    languageOptions: {
      parserOptions: { tsconfigRootDir: import.meta.dirname },
    },
  },
])
