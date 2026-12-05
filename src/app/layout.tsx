import type { Metadata } from "next";
import { Orbitron, Rajdhani, Playfair_Display } from "next/font/google";
import { CartProvider } from "@/components/CartProvider";
import { CatalogProvider } from "@/components/CatalogProvider";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { getProducts } from "@/lib/catalog";

export const dynamic = "force-dynamic";

const orbitron = Orbitron({ subsets: ["latin"], variable: "--font-orbitron", weight: ["500", "700", "800"] });
const rajdhani = Rajdhani({ subsets: ["latin"], variable: "--font-rajdhani", weight: ["500", "600", "700"] });
const playfair = Playfair_Display({ subsets: ["latin"], variable: "--font-playfair", weight: ["400", "600", "700", "900"] });

export const metadata: Metadata = {
  title: "Tabacaria Roots - Sedas, Piteiras e Acessórios Artesanais",
  description: "Sedas, piteiras, dichavadores, isqueiros, cinzeiros e acessórios artesanais para seu rolê.",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const products = await getProducts();

  return (
    <html lang="pt-BR" className={`${orbitron.variable} ${rajdhani.variable} ${playfair.variable}`}>
      <head>
        <link rel="stylesheet" href="/css/style.css" />
      </head>
      <body className="flex min-h-screen flex-col antialiased">
        <a href="#conteudo" className="skip-link">
          Pular para o conteúdo
        </a>
        <CatalogProvider products={products}>
          <CartProvider>
            <Header />
            <main id="conteudo" tabIndex={-1} className="flex-1 outline-none">
              {children}
            </main>
            <Footer />
          </CartProvider>
        </CatalogProvider>
      </body>
    </html>
  );
}
