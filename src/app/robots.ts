import { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/admin/", "/api/", "/carrinho", "/checkout", "/confirmacao"],
    },
    sitemap: "https://smokeshop.example.com/sitemap.xml",
  };
}
