// Dados do cliente para entrega. Sem "server-only": a mesma validação roda no
// navegador (para avisar rápido) e no servidor (que é quem manda de verdade).

export interface CustomerInput {
  nome: string;
  whatsapp: string;
  email: string;
  cep: string;
  rua: string;
  numero: string;
  complemento: string;
  bairro: string;
  cidade: string;
  uf: string;
}

export type CustomerErrors = Partial<Record<keyof CustomerInput, string>>;

export const EMPTY_CUSTOMER: CustomerInput = {
  nome: "", whatsapp: "", email: "", cep: "", rua: "", numero: "", complemento: "", bairro: "", cidade: "", uf: "",
};

export const UFS = [
  "AC", "AL", "AP", "AM", "BA", "CE", "DF", "ES", "GO", "MA", "MT", "MS", "MG", "PA",
  "PB", "PR", "PE", "PI", "RJ", "RN", "RS", "RO", "RR", "SC", "SP", "SE", "TO",
];

const MAX: Record<keyof CustomerInput, number> = {
  nome: 80, whatsapp: 20, email: 120, cep: 9, rua: 120, numero: 10, complemento: 60, bairro: 60, cidade: 60, uf: 2,
};

export const onlyDigits = (v: string) => v.replace(/\D/g, "");

/** Telefone BR com DDD: aceita +55 na frente e devolve só os 10 ou 11 dígitos. */
export function normalizePhone(v: string): string {
  let d = onlyDigits(v);
  if ((d.length === 12 || d.length === 13) && d.startsWith("55")) d = d.slice(2);
  return d;
}

export function formatPhone(v: string): string {
  const d = onlyDigits(v).slice(0, 11);
  if (d.length <= 2) return d;
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
}

export function formatCep(v: string): string {
  const d = onlyDigits(v).slice(0, 8);
  return d.length > 5 ? `${d.slice(0, 5)}-${d.slice(5)}` : d;
}

/** Garante que tudo é texto, sem espaços nas pontas e dentro do tamanho máximo. */
export function cleanCustomer(raw: unknown): CustomerInput {
  const src = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const out = { ...EMPTY_CUSTOMER };
  for (const key of Object.keys(EMPTY_CUSTOMER) as (keyof CustomerInput)[]) {
    const v = src[key];
    out[key] = (typeof v === "string" ? v : "").replace(/\s+/g, " ").trim().slice(0, MAX[key]);
  }
  out.uf = out.uf.toUpperCase();
  return out;
}

export function validateCustomer(c: CustomerInput): CustomerErrors {
  const e: CustomerErrors = {};
  if (c.nome.length < 3 || !/\p{L}/u.test(c.nome)) e.nome = "Informe o seu nome.";

  const tel = normalizePhone(c.whatsapp);
  const dddOk = /^[1-9][1-9]/.test(tel);
  if (!(tel.length === 10 || tel.length === 11) || !dddOk || (tel.length === 11 && tel[2] !== "9")) {
    e.whatsapp = "Informe o WhatsApp com DDD, por exemplo (49) 99999-9999.";
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(c.email)) e.email = "Informe um e-mail válido.";
  if (onlyDigits(c.cep).length !== 8) e.cep = "Informe o CEP com 8 números.";
  if (c.rua.length < 3) e.rua = "Informe a rua.";
  if (c.numero.length < 1) e.numero = "Informe o número (ou s/n).";
  if (c.bairro.length < 2) e.bairro = "Informe o bairro.";
  if (c.cidade.length < 2) e.cidade = "Informe a cidade.";
  if (!UFS.includes(c.uf)) e.uf = "Escolha o estado.";
  return e;
}

/** Endereço em uma linha só, do jeito que aparece no painel do admin. */
export function formatAddress(c: CustomerInput): string {
  const numero = c.complemento ? `${c.numero} (${c.complemento})` : c.numero;
  return `${c.rua}, ${numero} - ${c.bairro} - ${c.cidade}/${c.uf} - CEP ${formatCep(c.cep)}`;
}
