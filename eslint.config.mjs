import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // The original skins' 2000s JScript, kept for reference (not this project's code).
    "skins-src/**",
    // Static and generated files (public/lite-sw.js is written by `npm run lite:build`).
    "public/**",
  ]),
]);

export default eslintConfig;
