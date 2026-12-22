import { defineConfig, globalIgnores } from "eslint/config";
import tseslint from "typescript-eslint";

// Covers packages/* and apps/api. apps/web has its own config.
export default defineConfig([
  globalIgnores(["**/dist/**", "**/.wrangler/**", "**/worker-configuration.d.ts", "apps/web/**"]),
  {
    files: ["**/*.ts"],
    extends: [tseslint.configs.recommendedTypeChecked],
    languageOptions: {
      parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname },
    },
    rules: { "@typescript-eslint/consistent-type-imports": "error" },
  },
]);
