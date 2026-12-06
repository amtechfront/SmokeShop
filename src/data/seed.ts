import type { Product } from "@/types";

// Dados de exemplo (preços fictícios, só para treino). Só entram no banco na primeira vez.
// Depois disso, tudo se muda pelo painel (/admin).
export const seedProducts: Product[] = [
  { id: "prod_001", slug: "seda-fina-king-size", name: "Seda Fina King Size", category: "sedas", description: "Livreto de seda fina, tamanho king size, com goma natural e tira de fechamento.", unit: "1 livreto", price: 5.9, stock: 120, art: "seda", image: "", available: true },
  { id: "prod_002", slug: "seda-ultrafina-slim", name: "Seda Ultrafina Slim", category: "sedas", description: "Livreto de seda ultrafina, formato slim. Queima devagar e é bem leve.", unit: "1 livreto", price: 6.5, stock: 90, art: "seda", image: "", available: true },
  { id: "prod_003", slug: "display-sedas-king-size", name: "Display de Sedas King Size", category: "sedas", description: "Caixa fechada com 50 livretos de seda king size, para quem compra em quantidade.", unit: "caixa com 50", price: 219, stock: 8, art: "seda", image: "", available: true },
  { id: "prod_004", slug: "filtro-slim-6mm", name: "Filtro Slim 6 mm", category: "filtros", description: "Filtros de algodão slim de 6 mm, em pacote com 150 unidades.", unit: "pacote com 150", price: 8.9, stock: 60, art: "filtro", image: "", available: true },
  { id: "prod_005", slug: "filtro-regular-8mm", name: "Filtro Regular 8 mm", category: "filtros", description: "Filtros de algodão regular de 8 mm, em pacote com 120 unidades.", unit: "pacote com 120", price: 7.9, stock: 45, art: "filtro", image: "", available: true },
  { id: "prod_006", slug: "filtro-extra-slim-57mm", name: "Filtro Extra Slim 5,7 mm", category: "filtros", description: "Filtros extra slim de 5,7 mm, em pacote com 180 unidades.", unit: "pacote com 180", price: 9.9, stock: 4, art: "filtro", image: "", available: true },
  { id: "prod_007", slug: "isqueiro-recarregavel-colorido", name: "Isqueiro Recarregável Colorido", category: "isqueiros", description: "Isqueiro recarregável com corpo colorido e trava de segurança.", unit: "1 unidade", price: 12.9, stock: 30, art: "isqueiro", image: "", available: true },
  { id: "prod_008", slug: "isqueiro-de-bolso-metal", name: "Isqueiro de Bolso Metal", category: "isqueiros", description: "Isqueiro de bolso em metal escovado, para usar no dia a dia.", unit: "1 unidade", price: 24.9, stock: 12, art: "isqueiro", image: "", available: true },
  { id: "prod_009", slug: "bandeja-para-enrolar-media", name: "Bandeja para Enrolar Média", category: "acessorios", description: "Bandeja de metal média, com bordas altas para não deixar escapar nada.", unit: "1 unidade", price: 29.9, stock: 15, art: "bandeja", image: "", available: true },
  { id: "prod_010", slug: "dichavador-4-partes", name: "Dichavador 4 Partes", category: "acessorios", description: "Triturador de metal com 4 partes e compartimento coletor.", unit: "1 unidade", price: 39.9, stock: 20, art: "grinder", image: "", available: true },
  { id: "prod_011", slug: "piteira-de-vidro", name: "Piteira de Vidro", category: "acessorios", description: "Piteira de vidro resistente, fácil de limpar.", unit: "1 unidade", price: 14.9, stock: 0, art: "piteira", image: "", available: true },
  { id: "prod_012", slug: "estojo-porta-seda", name: "Estojo Porta-Seda", category: "acessorios", description: "Estojo rígido que protege o livreto de seda e cabe no bolso.", unit: "1 unidade", price: 18.9, stock: 25, art: "estojo", image: "", available: true },
];
