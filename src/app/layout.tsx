import type { Metadata } from "next";
import { cookies } from "next/headers";
import { Rubik, Shrikhand } from "next/font/google";
import "./globals.css";
import { AgeGate } from "@/components/AgeGate";
import { CartProvider } from "@/components/CartProvider";
import { CatalogProvider } from "@/components/CatalogProvider";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { BRAND } from "@/lib/brand";
import { getProducts } from "@/lib/catalog";

// O catálogo vem do banco e muda pelo painel, então a página não pode ficar guardada pronta.
export const dynamic = "force-dynamic";

const shrikhand = Shrikhand({ subsets: ["latin"], variable: "--font-shrikhand", weight: "400" });
const rubik = Rubik({ subsets: ["latin"], variable: "--font-rubik", weight: ["400", "500", "700", "800"] });

export const metadata: Metadata = {
  title: `${BRAND.name}${BRAND.suffix}`,
  description: "Sedas, filtros e artigos de tabacaria com estilo roots. Monte a sacola e finalize o pedido pelo WhatsApp.",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [products, store] = await Promise.all([getProducts(), cookies()]);
  const confirmedAge = store.get("maior18")?.value === "1";

  return (
    <html lang="pt-BR" className={`${shrikhand.variable} ${rubik.variable}`}>
      <body className="min-h-screen antialiased">
        <noscript>
          <style>{".reveal, .reveal-text { opacity: 1 !important; transform: none !important; }"}</style>
        </noscript>
        <CatalogProvider products={products}>
          <CartProvider>
            <div id="app-root" className="flex min-h-screen flex-col">
              <a href="#conteudo" className="skip-link">Pular para o conteúdo</a>
              <Header />
              <main id="conteudo" tabIndex={-1} className="flex-1 outline-none">{children}</main>
              <Footer />
            </div>
            <AgeGate confirmed={confirmedAge} />
          </CartProvider>
        </CatalogProvider>
      </body>
    </html>
  );
}
