import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // O cliente do banco tem uma parte nativa e precisa ficar fora do pacote do Next.
  serverExternalPackages: ["@libsql/client", "libsql"],
  turbopack: { root: process.cwd() },
  async headers() {
    // 'unsafe-eval' só é necessário em desenvolvimento com Turbopack
    // (React compile/eval). Em produção é removido para fortalecer o CSP contra XSS.
    const isDev = process.env.NODE_ENV === "development";
    const scriptSrc = isDev ? "'self' 'unsafe-inline' 'unsafe-eval'" : "'self' 'unsafe-inline'";
    return [
      {
        source: "/:path*",
        headers: [
          {
            key: "Content-Security-Policy",
            value: `default-src 'self'; script-src ${scriptSrc}; style-src 'self' 'unsafe-inline'; img-src 'self' data: https://*.mercadopago.com https://*.mercadolibre.com; connect-src 'self' https://api.mercadopago.com https://*.mercadopago.com; font-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'self';`,
          },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "geolocation=(), microphone=(), camera=(), payment=()" },
        ],
      },
    ];
  },
};

export default nextConfig;
