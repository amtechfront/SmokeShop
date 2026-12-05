import type { Metadata } from "next";
import { Bungee_Shade, Bebas_Neue, Space_Grotesk, Special_Elite, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { CartProvider } from "@/components/CartProvider";
import { CatalogProvider } from "@/components/CatalogProvider";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { getProducts } from "@/lib/catalog";

export const dynamic = "force-dynamic";

const bungeeShade = Bungee_Shade({ subsets: ["latin"], weight: ["400"] });
const bebasNeue = Bebas_Neue({ subsets: ["latin"], weight: ["400"] });
const spaceGrotesk = Space_Grotesk({ subsets: ["latin"], weight: ["400", "500", "700"] });
const specialElite = Special_Elite({ subsets: ["latin"], weight: ["400"] });
const jetBrainsMono = JetBrains_Mono({ subsets: ["latin"], weight: ["400", "700"] });

export const metadata: Metadata = {
  title: "SmokeShop - Sedas, Piteiras e Acessórios Artesanais",
  description: "Sedas, piteiras, dichavadores, isqueiros, cinzeiros e acessórios artesanais para seu rolê.",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const products = await getProducts();

  return (
    <html lang="pt-BR" className={`${bungeeShade.className} ${bebasNeue.className} ${spaceGrotesk.className} ${specialElite.className} ${jetBrainsMono.className}`}>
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
