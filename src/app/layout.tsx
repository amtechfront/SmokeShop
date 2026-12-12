import type { Metadata, Viewport } from "next";
import { cookies } from "next/headers";
import { Rubik, Shrikhand } from "next/font/google";
import "./globals.css";
import { AgeGate } from "@/components/AgeGate";
import { CartProvider } from "@/components/CartProvider";
import { CatalogProvider } from "@/components/CatalogProvider";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { getStoreConfig } from "@/lib/store-config";
import { getProducts } from "@/lib/catalog";

// O catálogo vem do banco e muda pelo painel, então a página não pode ficar guardada pronta.
export const dynamic = "force-dynamic";

const shrikhand = Shrikhand({ subsets: ["latin"], variable: "--font-shrikhand", weight: "400" });
const rubik = Rubik({ subsets: ["latin"], variable: "--font-rubik", weight: ["400", "500", "700", "800"] });

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f4e8c8" },
    { media: "(prefers-color-scheme: dark)", color: "#17110b" },
  ],
};

export async function generateMetadata(): Promise<Metadata> {
  const config = await getStoreConfig();
  return {
    metadataBase: new URL(process.env.NEXT_PUBLIC_BASE_URL ?? "http://localhost:3000"),
    title: {
      template: `%s | ${config.siteTitle}`,
      default: config.siteTitle,
    },
    description: config.siteDescription,
    keywords: config.siteKeywords.split(",").map((k) => k.trim()),
    authors: [{ name: config.name }],
    creator: config.name,
    publisher: config.name,
    viewport: {
      width: "device-width",
      initialScale: 1,
      viewportFit: "cover",
      interactiveWidget: "resizes-content",
    },
    colorScheme: "light dark",
    openGraph: {
      title: config.siteTitle,
      description: config.siteDescription,
      type: "website",
      locale: "pt_BR",
      siteName: config.siteTitle,
    },
    twitter: {
      card: "summary_large_image",
      title: config.siteTitle,
      description: config.siteDescription,
    },
    robots: { index: true, follow: true },
  };
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [products, store, config] = await Promise.all([
    getProducts(),
    cookies(),
    getStoreConfig(),
  ]);
  const confirmedAge = store.get("maior18")?.value === "1";

  return (
    <html lang="pt-BR" className={`${shrikhand.variable} ${rubik.variable}`}>
      <body className="min-h-screen antialiased">
        <noscript>
          <style>{".reveal, .reveal-text { opacity: 1 !important; transform: none !important; }"}</style>
        </noscript>
        <link rel="manifest" href="/manifest.json" />
        <link rel="icon" type="image/svg+xml" href={config.favicon} />
        <link rel="apple-touch-icon" href={config.favicon} />
        <link rel="preconnect" href="https://api.mercadopago.com" />
        <link rel="preconnect" href="https://*.mercadopago.com" crossOrigin="anonymous" />
        <CatalogProvider products={products}>
          <CartProvider>
            <div id="app-root" className="flex min-h-screen flex-col">
              <a href="#conteudo" className="skip-link">Pular para o conteúdo</a>
              <Header
                brandName={config.name}
                brandSuffix={config.suffix}
                headerAlert={config.ageGateEnabled ? config.headerAlert : null}
              />
              <main id="conteudo" tabIndex={-1} className="flex-1 outline-none">{children}</main>
              <Footer
                brandName={config.name}
                brandSuffix={config.suffix}
                footerText={config.footerText}
                ageGateEnabled={config.ageGateEnabled}
              />
            </div>
            {config.ageGateEnabled && <AgeGate confirmed={confirmedAge} ageGateText={config.ageGateText} ageGateTitle={config.ageGateTitle} ageGateBadgeText={config.ageGateBadgeText} ageGateDeniedTitle={config.ageGateDeniedTitle} ageGateDeniedText={config.ageGateDeniedText} />}
          </CartProvider>
        </CatalogProvider>
      </body>
    </html>
  );
}
