import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // O cliente do banco tem uma parte nativa e precisa ficar fora do pacote do Next.
  serverExternalPackages: ["@libsql/client", "libsql"],
  turbopack: { root: process.cwd() },
  async headers() {
    const isDev = process.env.NODE_ENV === "development";
    // Produção: 'unsafe-inline' em script-src mantido para não quebrar
    // scripts inline do mapa do Brasil e cards numerados. 'unsafe-eval'
    // permanece removido em produção (React/Turbopack não usam eval lá).
    // style-src mantém 'unsafe-inline' para estilos inline do Tailwind/React.
    const scriptSrc = isDev
      ? "'self' 'unsafe-inline' 'unsafe-eval'"
      : "'self' 'unsafe-inline'";
    const styleSrc = isDev ? "'self' 'unsafe-inline'" : "'self' 'unsafe-inline'";
    return [
      {
        source: "/:path*",
        headers: [
          {
            key: "Content-Security-Policy",
            value: `default-src 'self'; script-src ${scriptSrc}; style-src ${styleSrc}; img-src 'self' data: https://*.mercadopago.com https://*.mercadolibre.com; connect-src 'self' https://api.mercadopago.com https://*.mercadopago.com; font-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'self';`,
          },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "geolocation=(), microphone=(), camera=(), payment=()" },
          // HSTS apenas em produção (HTTPS obrigatório na Vercel)
          ...(isDev
            ? []
            : [{ key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains" }]),
        ],
      },
    ];
  },
};

export default nextConfig;
