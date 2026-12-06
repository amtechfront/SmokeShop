import "server-only";
import { createClient, type Client, type InArgs } from "@libsql/client";
import { getDb } from "@/lib/db";
import type { SiteSettings } from "@/types";
import type { KitConfig } from "@/types/kit-builder";
import { DEFAULT_KIT_CONFIG } from "@/types/kit-builder";

const KIT_CONFIG_KEY = "kit_config";

const DEFAULTS: SiteSettings = {
  freeShippingMinCents: 29900,
  ageGateEnabled: true,
  ageGateText: "Você tem 18 anos ou mais?",
  topBarText: "Frete grátis acima de R$ 299,00 · Envio para todo o Brasil",
  whatsappNumber: "5511999999999",
  instagramUrl: "",
  supportEmail: "",
  cnpj: "",
  couponModalCode: "PRIMEIRACOMPRA",
  couponModalDiscount: 5,
  couponModalMinSubtotal: 10000,
};

const KEYS = Object.keys(DEFAULTS) as (keyof SiteSettings)[];

export async function getSiteSettings(): Promise<SiteSettings> {
  const db = await getDb();
  const res = await db.execute("SELECT key, value FROM site_settings", [] as InArgs);
  const map = new Map<string, string>();
  for (const r of res.rows as unknown[]) {
    const x = r as unknown as Record<string, unknown>;
    map.set(String(x.key), String(x.value));
  }
  const result: Record<string, string> = {};
  for (const key of KEYS) {
    const v = map.get(key);
    if (v !== undefined) result[key] = v;
  }
  return { ...DEFAULTS, ...result } as SiteSettings;
}

export async function setSiteSetting(key: keyof SiteSettings, value: string) {
  const db = await getDb();
  await db.execute(`INSERT INTO site_settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value`, [key, value] as InArgs);
}

export async function getSiteSetting(key: keyof SiteSettings): Promise<string> {
  const db = await getDb();
  const res = await db.execute("SELECT value FROM site_settings WHERE key = ?", [key] as InArgs);
  if (res.rows.length === 0) {
    return String(DEFAULTS[key] ?? "");
  }
  const x = res.rows[0] as unknown as Record<string, unknown>;
  return String(x.value);
}

/**
 * Configuração do "Monte o seu kit" persistida em site_settings (chave kit_config),
 * serializada como JSON. Retorna DEFAULT_KIT_CONFIG quando não houver valor salvo
 * ou o JSON estiver inválido.
 */
export async function getKitConfig(): Promise<KitConfig> {
  const db = await getDb();
  const res = await db.execute("SELECT value FROM site_settings WHERE key = ?", [KIT_CONFIG_KEY] as InArgs);
  if (res.rows.length === 0) return DEFAULT_KIT_CONFIG ?? ({} as KitConfig);
  const x = res.rows[0] as unknown as Record<string, unknown>;
  const raw = String(x.value ?? "");
  try {
    const parsed = JSON.parse(raw) as Partial<KitConfig>;
    return { ...(DEFAULT_KIT_CONFIG ?? ({} as KitConfig)), ...parsed };
  } catch {
    return DEFAULT_KIT_CONFIG ?? ({} as KitConfig);
  }
}

export async function setKitConfig(config: KitConfig): Promise<void> {
  const db = await getDb();
  await db.execute(
    `INSERT INTO site_settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value`,
    [KIT_CONFIG_KEY, JSON.stringify(config)] as InArgs,
  );
}

