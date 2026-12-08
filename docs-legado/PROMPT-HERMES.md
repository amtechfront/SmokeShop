# Prompt para o Hermes

Você vai aplicar um pacote de ajustes no projeto SmokeShop (Next.js 16, Tailwind 4, libsql). O pacote já foi testado em cima do estado atual do projeto, incluindo o trabalho que você fez (seções em tela cheia, ScrollArrow, BestSellersClient, textos novos do "Como funciona", JSON-LD do FAQ, padrões em `globals.css`). Tudo isso continua. Não refatore nada além do que está descrito aqui e não mexa em `src/data`, no painel admin, na lógica de preço nem em nenhum arquivo que não esteja na lista.

## Passo 1: copiar os arquivos
A pasta `arquivos/` deste pacote espelha a estrutura do projeto. Copie tudo por cima, sobrescrevendo. São 25 arquivos:
- Novos: `src/components/Marquee.tsx` e `src/components/SectionTitle.tsx`.
- Alterados: `globals.css`, `page.tsx` da home, `Hero`, `HowItWorks`, `Faq`, `BestSellers`, `PromocoesSemana`, `ProductCard`, `ProductGrid`, `ScrollArrow`, `Footer`, `AgeGate`, `BrazilMap`, `brazil-map-data`, as páginas `produtos`, `produto/[slug]`, `carrinho`, `checkout`, `confirmacao`, `monte-seu-kit`, e os arquivos do Monte seu kit (`KitBuilderClient`, `KitBuilderContainer`, `types/kit-builder`).

## Passo 2: o que cada ajuste resolve (confira que ficou assim)

1. **Barra de confiança de volta.** Os três avisos (Pedido pelo WhatsApp, Entrega combinada com você, Só para maiores de 18 anos) tinham virado três cards soltos no topo de uma tela vazia. Agora o checklist com ✓ voltou para o Hero e o letreiro `Marquee` fica colado embaixo do Hero, na mesma tela. A seção `confianca` e o `ConfiancaBar` não são mais usados (pode apagar o arquivo se quiser).
2. **Imagens no enquadramento padrão.**
   - Monte seu kit: os cards mostravam só o nome do produto numa faixa baixa. Agora usam a mesma miniatura quadrada com a mesma arte (`ProductArt`) e a mesma cor de categoria dos cards da loja. O tipo `KitCatalogProduct` ganhou o campo `art`.
   - `ProductCard`: altura igual em todos os cards (nome com 2 linhas de altura mínima e `h-full`).
   - Miniaturas: o pontilhado fica por cima do fundo de raios, sem apagar o fundo (`.thumb.dots` no CSS).
3. **Telas em branco.** A seção de promoções só aparece quando existe produto em promoção. O cupom (que é um modal) não tem mais uma tela só para ele. Cada seção centraliza o conteúdo, e o Hero ocupa a tela inteira com os raios de sol.
4. **IDs duplicados.** `mais-vendidos`, `como-funciona`, `promocoes` e `perguntas-frequentes` existiam duas vezes (na `<section>` da home e dentro do componente). Agora o id fica só na home. O `ScrollArrow` foi reescrito para pular seções que não existem e sem ler `window` durante o render.
5. **Páginas que quebravam.** `/produtos` e `/produto/[slug]` davam `Cannot read properties of undefined (reading '$$typeof')` porque `metadata` estava exportado como função. Agora é `generateMetadata`. Também saiu o filtro de categoria duplicado em `/produtos` e os links `/#produtos` e `/#disponiveis` (que não existem mais na home) agora vão para `/produtos`.
6. **Checkout com total errado.** O total somava reais com centavos e dividia por 100 no final. Agora tudo é calculado em reais (o desconto do cupom chega em centavos e é convertido). O checkout também usava classes de outro tema (`hud`, `terra`, `folha`) e foi refeito no estilo da loja.
7. **Visual retrô** em todo o resto: títulos com marca-texto (`SectionTitle`), letreiro, etiqueta de preço, selo de oferta, bilhete com código de barras na sacola e no checkout, faixa de estrada no rodapé e na verificação de idade, perguntas numeradas no FAQ.
8. **Mapa do Brasil** com a paleta toda em tons de verde (sem vermelho) e o container retrô (carimbo, bússola, bilhete da região). O `brazil-map-data.ts` novo substitui o antigo.

## Passo 3: conferir
Rode, nesta ordem, e me diga o resultado de cada um:
1. `npx tsc --noEmit` (sem erros)
2. `npm run lint` (0 erros; avisos antigos podem continuar)
3. `npm test` (16 testes passando)
4. `npm run dev` e abrir `/`, `/produtos`, `/produto/seda-fina-king-size`, `/monte-seu-kit`, `/carrinho` e `/checkout`. Nenhuma pode mostrar erro, e na home o console não pode avisar de id repetido.

## O que NÃO fazer
- Não trocar a cor do Nordeste ou de qualquer região do mapa por vermelho. O mapa é todo verde de propósito.
- Não mexer no preço promocional. Hoje a home mostra o preço de promoção, mas a sacola e o servidor cobram o preço cheio (`orders.ts` usa `p.price`). Isso é decisão do dono da loja. Se ele pedir para corrigir, a mudança é usar `pricePromo` quando for menor que `price` em `CartProvider.addItem` e em `orders.ts`.
- Não recriar a seção do `ConfiancaBar` na home.

## Avisos para você registrar, sem consertar agora
- `BestSellersClient` usa a classe `teleport-active`, que não existe no CSS.
- `.pattern-fib-spiral` e `.pattern-golden-circles` usam vermelho bem fraquinho. Se o dono achar pesado, trocar por verde.
