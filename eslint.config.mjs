import { defineConfig, globalIgnores } from "eslint/config";
import boundaries from "eslint-plugin-boundaries";
import prettier from "eslint-config-prettier/flat";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTypescript from "eslint-config-next/typescript";

/**
 * Dependency direction: app → features → entities → shared.
 * Features and entities are only reachable from outside through their index.ts.
 * See ARCHITECTURE.md.
 */
const architecture = {
  files: ["src/**/*.{ts,tsx}"],
  plugins: { boundaries },
  settings: {
    "import/resolver": { typescript: { project: "./tsconfig.json" } },
    "boundaries/include": ["src/**/*"],
    "boundaries/elements": [
      { type: "app", pattern: "src/app" },
      { type: "feature", pattern: "src/features/*", capture: ["name"] },
      { type: "entity", pattern: "src/entities/*", capture: ["name"] },
      { type: "shared", pattern: "src/shared" },
      { type: "test", pattern: "src/test" },
    ],
  },
  rules: {
    "boundaries/no-unknown-files": "error",
    "boundaries/dependencies": [
      "error",
      {
        default: "disallow",
        policies: [
          {
            from: { element: { type: "app" } },
            allow: { to: { element: { types: ["app", "shared"] } } },
          },
          {
            from: { element: { types: ["app", "feature"] } },
            allow: {
              to: {
                element: { types: ["feature", "entity"], fileInternalPath: "index.ts" },
              },
            },
          },
          {
            from: { element: { type: "feature" } },
            allow: { to: { element: { type: "shared" } } },
          },
          {
            from: { element: { type: "entity" } },
            allow: { to: { element: { type: "shared" } } },
          },
          {
            from: { element: { type: "entity" } },
            allow: { to: { element: { type: "entity", fileInternalPath: "index.ts" } } },
          },
          {
            from: { element: { type: "shared" } },
            allow: { to: { element: { type: "shared" } } },
          },
        ],
      },
    ],
  },
};

export default defineConfig([
  globalIgnores([".next/**", "out/**", "next-env.d.ts", "design/**", "playwright-report/**"]),
  ...nextVitals,
  ...nextTypescript,
  {
    files: ["**/*.{ts,tsx}"],
    rules: {
      "@typescript-eslint/no-explicit-any": "error",
      "@typescript-eslint/ban-ts-comment": "error",
      "@typescript-eslint/consistent-type-imports": "error",
      "@typescript-eslint/no-unused-vars": ["error", { argsIgnorePattern: "^_" }],
    },
  },
  architecture,
  prettier,
]);
