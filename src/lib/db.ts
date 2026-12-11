import "server-only";
import fs from "node:fs";
import path from "node:path";
import { createClient, type Client, type InStatement } from "@libsql/client";
import { seedProducts } from "@/data/seed";
import { CATEGORIES } from "@/data/categories";

const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS products (
    id TEXT PRIMARY KEY,
    slug TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL,
    category TEXT NOT NULL,
    description TEXT NOT NULL,
    unit TEXT NOT NULL,
    price_cents INTEGER NOT NULL,
    price_promo_cents INTEGER DEFAULT NULL,
    sku TEXT DEFAULT '',
    stock INTEGER NOT NULL DEFAULT 0,
    weight_g INTEGER DEFAULT NULL,
    width_cm INTEGER DEFAULT NULL,
    height_cm INTEGER DEFAULT NULL,
    depth_cm INTEGER DEFAULT NULL,
    category_id TEXT DEFAULT NULL,
    art TEXT NOT NULL,
    image TEXT NOT NULL DEFAULT '',
    images_json TEXT NOT NULL DEFAULT '[]',
    variants_json TEXT NOT NULL DEFAULT '[]',
    available INTEGER NOT NULL DEFAULT 1,
    position INTEGER NOT NULL DEFAULT 0,
    featured INTEGER NOT NULL DEFAULT 0
  )`,
  `CREATE TABLE IF NOT EXISTS categories (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    slug TEXT NOT NULL UNIQUE,
    parent_id TEXT DEFAULT NULL,
    position INTEGER NOT NULL DEFAULT 0
  )`,
  `CREATE TABLE IF NOT EXISTS config (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL DEFAULT ''
  )`,
  `CREATE TABLE IF NOT EXISTS site_settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL DEFAULT ''
  )`,
  `CREATE TABLE IF NOT EXISTS coupons (
    code TEXT PRIMARY KEY,
    type TEXT NOT NULL CHECK (type IN ('percent','fixed')),
    value_cents INTEGER NOT NULL,
    min_subtotal_cents INTEGER NOT NULL DEFAULT 0,
    max_uses INTEGER DEFAULT NULL,
    used_count INTEGER NOT NULL DEFAULT 0,
    expires_at TEXT DEFAULT NULL,
    active INTEGER NOT NULL DEFAULT 1
  )`,
  `CREATE TABLE IF NOT EXISTS banners (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL DEFAULT '',
    image_desktop TEXT NOT NULL DEFAULT '',
    image_mobile TEXT NOT NULL DEFAULT '',
    link_url TEXT NOT NULL DEFAULT '',
    position INTEGER NOT NULL DEFAULT 0,
    active INTEGER NOT NULL DEFAULT 1
  )`,
  `CREATE TABLE IF NOT EXISTS orders (
      id TEXT PRIMARY KEY,
      code TEXT DEFAULT '',
      channel TEXT NOT NULL,
      status TEXT NOT NULL,
      total_cents INTEGER NOT NULL,
      tracking_code TEXT DEFAULT '',
      customer_name TEXT DEFAULT '',
      customer_phone TEXT DEFAULT '',
      customer_email TEXT DEFAULT '',
      shipping_address TEXT DEFAULT '',
      stock_applied INTEGER NOT NULL DEFAULT 0,
      stock_restored INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      paid_at TEXT,
      mp_payment_id TEXT DEFAULT ''
    )`,
  `CREATE TABLE IF NOT EXISTS order_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_id TEXT NOT NULL REFERENCES orders(id),
    product_id TEXT NOT NULL,
    product_name TEXT NOT NULL,
    unit TEXT NOT NULL,
    quantity INTEGER NOT NULL,
    unit_cents INTEGER NOT NULL,
    variant_label TEXT DEFAULT ''
  )`,
  `CREATE INDEX IF NOT EXISTS idx_orders_created ON orders (created_at)`,
  `CREATE INDEX IF NOT EXISTS idx_items_order ON order_items (order_id)`,
  `CREATE TABLE IF NOT EXISTS audit_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    action TEXT NOT NULL,
    target_id TEXT DEFAULT '',
    details TEXT DEFAULT '',
    ip TEXT DEFAULT '',
    created_at TEXT NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS idx_audit_created ON audit_logs (created_at)`,
  `CREATE INDEX IF NOT EXISTS idx_audit_action ON audit_logs (action)`,
  `CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    whatsapp TEXT DEFAULT '',
    password_hash TEXT NOT NULL,
    created_at TEXT NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS idx_users_email ON users (email)`,
  `CREATE TABLE IF NOT EXISTS support_tickets (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES users(id),
    subject TEXT NOT NULL,
    message TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'aberto',
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS idx_support_tickets_user ON support_tickets (user_id)`,
  `CREATE INDEX IF NOT EXISTS idx_support_tickets_status ON support_tickets (status)`,
  `CREATE TABLE IF NOT EXISTS ticket_replies (
    id TEXT PRIMARY KEY,
    ticket_id TEXT NOT NULL REFERENCES support_tickets(id),
    author TEXT NOT NULL,
    message TEXT NOT NULL,
    created_at TEXT NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS idx_ticket_replies_ticket ON ticket_replies (ticket_id)`,
  `CREATE TABLE IF NOT EXISTS user_addresses (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES users(id),
    label TEXT NOT NULL DEFAULT 'Casa',
    rua TEXT NOT NULL,
    numero TEXT NOT NULL,
    complemento TEXT DEFAULT '',
    bairro TEXT NOT NULL,
    cidade TEXT NOT NULL,
    uf TEXT NOT NULL,
    cep TEXT NOT NULL,
    is_default INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS idx_user_addresses_user ON user_addresses (user_id)`,
  `CREATE TABLE IF NOT EXISTS user_favorites (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES users(id),
    product_id TEXT NOT NULL,
    created_at TEXT NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS idx_user_favorites_user ON user_favorites (user_id)`,
  `CREATE TABLE IF NOT EXISTS user_notifications (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES users(id),
    title TEXT NOT NULL,
    message TEXT NOT NULL,
    read INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS idx_user_notifications_user ON user_notifications (user_id)`,
  `CREATE TABLE IF NOT EXISTS user_coupons (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES users(id),
    coupon_code TEXT NOT NULL,
    used INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS idx_user_coupons_user ON user_coupons (user_id)`
];

// ALTER TABLEs para bancos existentes (bancos criados antes desta migration)
const MIGRATE_EXISTING = [
  `ALTER TABLE products ADD COLUMN price_promo_cents INTEGER DEFAULT NULL`,
  `ALTER TABLE products ADD COLUMN sku TEXT DEFAULT ''`,
  `ALTER TABLE products ADD COLUMN weight_g INTEGER DEFAULT NULL`,
  `ALTER TABLE products ADD COLUMN width_cm INTEGER DEFAULT NULL`,
  `ALTER TABLE products ADD COLUMN height_cm INTEGER DEFAULT NULL`,
  `ALTER TABLE products ADD COLUMN depth_cm INTEGER DEFAULT NULL`,
  `ALTER TABLE products ADD COLUMN category_id TEXT DEFAULT NULL`,
  `ALTER TABLE products ADD COLUMN images_json TEXT NOT NULL DEFAULT '[]'`,
  `ALTER TABLE products ADD COLUMN variants_json TEXT NOT NULL DEFAULT '[]'`,
  `ALTER TABLE order_items ADD COLUMN variant_label TEXT DEFAULT ''`,
  `ALTER TABLE orders ADD COLUMN tracking_code TEXT DEFAULT ''`,
  `ALTER TABLE orders ADD COLUMN customer_name TEXT DEFAULT ''`,
  `ALTER TABLE orders ADD COLUMN customer_phone TEXT DEFAULT ''`,
  `ALTER TABLE orders ADD COLUMN customer_email TEXT DEFAULT ''`,
  `ALTER TABLE orders ADD COLUMN shipping_address TEXT DEFAULT ''`,
  `ALTER TABLE orders ADD COLUMN stock_restored INTEGER NOT NULL DEFAULT 0`,
  `ALTER TABLE orders ADD COLUMN mp_payment_id TEXT DEFAULT ''`,
  `ALTER TABLE orders ADD COLUMN code TEXT DEFAULT ''`,
];

// Uma conexão só por processo.
//
// Em produção (Vercel + Turso) defina LIBSQL_URL e LIBSQL_AUTH_TOKEN.
// Quando LIBSQL_URL não estiver definida, cai de volta para o arquivo SQLite
// local (data/smokeshop.db), usado apenas em desenvolvimento.
//
// DATABASE_URL / DATABASE_AUTH_TOKEN são mantidos como aliases legados.
const globalForDb = globalThis as unknown as { __db?: Promise<Client> };

export function getDb(): Promise<Client> {
  if (!globalForDb.__db) globalForDb.__db = init();
  return globalForDb.__db;
}

async function init(): Promise<Client> {
  try {
    const url =
      process.env.LIBSQL_URL ||
      process.env.DATABASE_URL ||
      "file:data/smokeshop.db";
    if (url.startsWith("file:")) {
      fs.mkdirSync(path.dirname(path.resolve(url.slice("file:".length))), { recursive: true });
    }
    const db = createClient({
      url,
      authToken: process.env.LIBSQL_AUTH_TOKEN || process.env.DATABASE_AUTH_TOKEN,
    });
    await db.execute("PRAGMA foreign_keys = ON");
    await db.batch(SCHEMA, "write");

    // Aplica ALTER TABLEs em bancos existentes (ignora erro se coluna já existir)
    await Promise.all(MIGRATE_EXISTING.map(async (stmt) => {
      try {
        await db.execute({ sql: stmt, args: [] });
      } catch {
        // coluna já existe — ignora
      }
    }));

    const { rows } = await db.execute("SELECT COUNT(*) AS n FROM products");
    // Só popula automaticamente em desenvolvimento local. No Turso (LIBSQL_URL
    // definido) o schema e os dados iniciais são aplicados via
    // scripts/push-to-turso.mjs antes do deploy, para não depender de
    // comportamento implícito no serverless.
    const isTurso = Boolean(process.env.LIBSQL_URL);
    if (Number(rows[0].n) === 0 && (!isTurso || process.env.AUTO_SEED === "1")) {
      await seed(db);
    }

    // Pré-popular site_settings com valores padrão (não sobrescreve se já existir)
    await db.batch([
      { sql: "INSERT INTO site_settings (key, value) VALUES ('free_shipping_min_cents', '29900') ON CONFLICT(key) DO NOTHING", args: [] },
      { sql: "INSERT INTO site_settings (key, value) VALUES ('age_gate_enabled', '1') ON CONFLICT(key) DO NOTHING", args: [] },
      { sql: "INSERT INTO site_settings (key, value) VALUES ('age_gate_text', 'Este site vende artigos de tabacaria e é só para maiores de 18 anos.') ON CONFLICT(key) DO NOTHING", args: [] },
      { sql: "INSERT INTO site_settings (key, value) VALUES ('age_gate_title', 'Você tem 18 anos ou mais?') ON CONFLICT(key) DO NOTHING", args: [] },
      { sql: "INSERT INTO site_settings (key, value) VALUES ('top_bar_text', 'Frete grátis acima de R$ 299,00 · Envio para todo o Brasil') ON CONFLICT(key) DO NOTHING", args: [] },
      { sql: "INSERT INTO site_settings (key, value) VALUES ('whatsapp_number', '5511999999999') ON CONFLICT(key) DO NOTHING", args: [] },
      { sql: "INSERT INTO site_settings (key, value) VALUES ('instagram_url', '') ON CONFLICT(key) DO NOTHING", args: [] },
      { sql: "INSERT INTO site_settings (key, value) VALUES ('support_email', '') ON CONFLICT(key) DO NOTHING", args: [] },
      { sql: "INSERT INTO site_settings (key, value) VALUES ('cnpj', '') ON CONFLICT(key) DO NOTHING", args: [] },
      { sql: "INSERT INTO site_settings (key, value) VALUES ('coupon_modal_code', 'PRIMEIRACOMPRA') ON CONFLICT(key) DO NOTHING", args: [] },
      { sql: "INSERT INTO site_settings (key, value) VALUES ('coupon_modal_discount', '5') ON CONFLICT(key) DO NOTHING", args: [] },
      { sql: "INSERT INTO site_settings (key, value) VALUES ('coupon_modal_min_subtotal', '10000') ON CONFLICT(key) DO NOTHING", args: [] },
      // Marca / identidade visual
      { sql: "INSERT INTO site_settings (key, value) VALUES ('store_name', 'Smoke') ON CONFLICT(key) DO NOTHING", args: [] },
      { sql: "INSERT INTO site_settings (key, value) VALUES ('store_suffix', 'Shop') ON CONFLICT(key) DO NOTHING", args: [] },
      { sql: "INSERT INTO site_settings (key, value) VALUES ('store_slogan', '') ON CONFLICT(key) DO NOTHING", args: [] },
      { sql: "INSERT INTO site_settings (key, value) VALUES ('store_logo', '') ON CONFLICT(key) DO NOTHING", args: [] },
      { sql: "INSERT INTO site_settings (key, value) VALUES ('store_favicon', '/favicon.svg') ON CONFLICT(key) DO NOTHING", args: [] },
      { sql: "INSERT INTO site_settings (key, value) VALUES ('store_primary_color', '#17110b') ON CONFLICT(key) DO NOTHING", args: [] },
      { sql: "INSERT INTO site_settings (key, value) VALUES ('store_accent_color', '#f2b705') ON CONFLICT(key) DO NOTHING", args: [] },
      // Contato / redes
      { sql: "INSERT INTO site_settings (key, value) VALUES ('store_contact_email', '') ON CONFLICT(key) DO NOTHING", args: [] },
      { sql: "INSERT INTO site_settings (key, value) VALUES ('store_facebook', '') ON CONFLICT(key) DO NOTHING", args: [] },
      // SEO / metadados
      { sql: "INSERT INTO site_settings (key, value) VALUES ('site_title', 'Smoke Shop') ON CONFLICT(key) DO NOTHING", args: [] },
      { sql: "INSERT INTO site_settings (key, value) VALUES ('site_description', 'Sedas, filtros e artigos de tabacaria com estilo roots. Monte a sacola e finalize o pedido pelo WhatsApp.') ON CONFLICT(key) DO NOTHING", args: [] },
      { sql: "INSERT INTO site_settings (key, value) VALUES ('site_keywords', 'seda, filtro, piteira, dichavador, isqueiro, cinzeiro, tabacaria, artigos de fumo') ON CONFLICT(key) DO NOTHING", args: [] },
      // Textos legais / rodapé / header
      { sql: "INSERT INTO site_settings (key, value) VALUES ('footer_text', 'Venda proibida para menores de 18 anos. © 2026 {store_name}{store_suffix}.') ON CONFLICT(key) DO NOTHING", args: [] },
      { sql: "INSERT INTO site_settings (key, value) VALUES ('header_alert', 'Somente maiores de 18 anos. Venda de produtos de tabacaria proibida para menores.') ON CONFLICT(key) DO NOTHING", args: [] },
      // Hero / seções públicas
      { sql: "INSERT INTO site_settings (key, value) VALUES ('hero_title', 'Tudo para a sua sessão em um só lugar.') ON CONFLICT(key) DO NOTHING", args: [] },
      { sql: "INSERT INTO site_settings (key, value) VALUES ('hero_subtitle', 'Sedas, filtros e muito mais.') ON CONFLICT(key) DO NOTHING", args: [] },
      // Perguntas frequentes (JSON)
      { sql: `INSERT INTO site_settings (key, value) VALUES ('faqs_json', '[{"id":"kit","question":"Como funciona o Monte o seu kit?","answer":"No Monte o seu kit você escolhe os produtos que quer (seda, filtro, isqueiro, piteira e outros acessórios) e monta a sua sacola personalizada. Quando chegar ao valor do desconto ou brinde válido para o seu estado, o benefício é aplicado automaticamente. Atenção: os descontos do kit não acumulam com cupons de desconto extras — valide qual oferece mais vantagem antes de finalizar o pedido."},{"id":"frete","question":"Como é o cálculo de frete e o prazo de entrega?","answer":"O frete é calculado pelo seu CEP no checkout, com base nas faixas de região (Norte, Nordeste, Centro-Oeste, Sudeste, Sul). O prazo varia conforme a região e a transportadora. Em compras dentro do estado quando aplicável, o frete pode ser grátis — confira a regra no carrinho antes de finalizar. O pagamento é feito pelo Mercado Pago (Pix ou Cartão) e o rastreio é liberado após o envio."},{"id":"pagamento","question":"Posso pagar com Pix ou Cartão?","answer":"Sim. O pagamento é processado pelo Mercado Pago, aceitando Pix à vista ou cartão de crédito (com parcelamento, quando disponível). Após a confirmação do pagamento, seu pedido entra em produção e você recebe o código de rastreio por e-mail/WhatsApp."},{"id":"idade","question":"Preciso ter 18 anos para comprar?","answer":"Sim. Este site vende produtos de tabacaria e o acesso é restrito a maiores de 18 anos. Na primeira visita, você é perguntado se tem 18 anos ou mais. Se não tiver, não poderá navegar pela loja nem finalizar compras."},{"id":"estoque","question":"O que acontece se um produto esgotar enquanto estou comprando?","answer":"O estoque é atualizado em tempo real. Se um produto esgotar enquanto você preenche a sacola, ele será removido automaticamente no checkout e você será avisado. Produtos com estoque baixo (últimas unidades) são sinalizados com o selo “Últimas X”."},{"id":"trocas","question":"Posso trocar ou devolver um produto?","answer":"Sim. Você tem 30 dias para solicitar a primeira troca, grátis, desde que o produto esteja em condições originais de uso. Entre em contato pelo WhatsApp ou e-mail de suporte para iniciar a troca. O atendimento combina a coleta ou devolução com você."},{"id":"sacola","question":"Como monto a sacola e finalizo o pedido?","answer":"Escolha os produtos nas páginas de categoria ou no Monte o seu kit, adicione à sacola com a quantidade desejada e revise o resumo. No carrinho, você vê o total, o frete calculado pelo CEP e as opções de pagamento. Para finalizar, toque em “Pedir pelo WhatsApp” ou “Pagar com Pix ou Cartão” — o pedido sai pronto com um código e a entrega é combinada com você."}]') ON CONFLICT(key) DO NOTHING`, args: [] },
      // Textos de maioridade (configuráveis)
      { sql: "INSERT INTO site_settings (key, value) VALUES ('age_gate_badge_text', 'Só para maiores de 18 anos') ON CONFLICT(key) DO NOTHING", args: [] },
      { sql: "INSERT INTO site_settings (key, value) VALUES ('age_gate_denied_title', 'Entrada só para maiores de 18 anos') ON CONFLICT(key) DO NOTHING", args: [] },
      { sql: "INSERT INTO site_settings (key, value) VALUES ('age_gate_denied_text', 'Sentimos muito, mas este site é só para quem tem 18 anos ou mais.') ON CONFLICT(key) DO NOTHING", args: [] },
      // Itens de confiança (JSON)
      { sql: `INSERT INTO site_settings (key, value) VALUES ('trust_items_json', '[{"label":"Pedido pelo WhatsApp","icon":"💬"},{"label":"Entrega combinada com você","icon":"🚚"},{"label":"Só para maiores de 18 anos","icon":"🔞"}]') ON CONFLICT(key) DO NOTHING`, args: [] },
      // Itens do letreiro (JSON)
      { sql: `INSERT INTO site_settings (key, value) VALUES ('marquee_items_json', '[\"Sedas\",\"Filtros\",\"Isqueiros\",\"Acessórios\",\"Pedido pelo WhatsApp\",\"Entrega combinada com você\",\"Só para maiores de 18 anos\"]') ON CONFLICT(key) DO NOTHING`, args: [] },
      // Passo 3 do "Como funciona"
      { sql: "INSERT INTO site_settings (key, value) VALUES ('how_it_works_step3_text', 'Frete para todos os CEPs do Brasil, entrega combinada com você. Maiores de 18 anos.') ON CONFLICT(key) DO NOTHING", args: [] },
    ], "write");
    return db;
  } catch (err) {
    throw err;
  }
}

async function seed(db: Client) {
  // 1. Popular categorias (idempotente)
  const catStmts: InStatement[] = CATEGORIES.map((c, i) => ({
    sql: `INSERT INTO categories (id, name, slug, parent_id, position) VALUES (?, ?, ?, NULL, ?)
          ON CONFLICT(id) DO NOTHING`,
    args: [`cat_${c.id}`, c.label, c.id, i],
  }));
  await db.batch(catStmts, "write");

  const catBySlug: Record<string, string> = {};
  for (const c of CATEGORIES) catBySlug[c.id] = `cat_${c.id}`;

  // 2. Popular produtos
  const stmts: InStatement[] = seedProducts.map((p, i) => ({
    sql: `INSERT INTO products (id, slug, name, category, description, unit, price_cents, stock, art, image, available, position, featured, category_id)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    args: [p.id, p.slug, p.name, p.category, p.description, p.unit, Math.round(p.price * 100), p.stock, p.art, p.image, p.available ? 1 : 0, i, p.featured ? 1 : 0, catBySlug[p.category] ?? null],
  }));
  await db.batch(stmts, "write");

  // 3. Vincular produtos existentes a categorias (bancos já criados)
  for (const [slug, catId] of Object.entries(catBySlug)) {
    try {
      await db.execute({
        sql: `UPDATE products SET category_id = ? WHERE category = ? AND (category_id IS NULL OR category_id = '')`,
        args: [catId, slug],
      });
    } catch {
      // ignora se coluna não existir em bancos muito antigos
    }
  }
}
