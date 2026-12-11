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
    // Código antigo zipado (backup/área de clientes legada) — não faz parte
    // da aplicação Next.js ativa (src/) e gera erros de lint pré-existentes
    // que bloqueiam o build do Vercel.
    "zip_cliente/**",
  ]),
]);

export default eslintConfig;
