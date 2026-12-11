export const MAX_CURTO = 200;
export const MAX_LONGO = 1000;

export const RE_DIGITOS = /^\d+$/;
export const RE_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const RE_HEX = /^#[0-9A-Fa-f]{6}$/;

export function ehUrlValida(v: string): boolean {
  if (!v) return true;
  try {
    const u = new URL(v);
    return u.protocol === "http:" || u.protocol === "https:";
  } catch {
    return false;
  }
}

export function validarCampo(
  key: string,
  valor: string,
  opts: {
    max?: number;
    digitos?: boolean;
    email?: boolean;
    url?: boolean;
    hex?: boolean;
    obrigatorio?: boolean;
  },
): string | null {
  const { max, digitos, email, url, hex, obrigatorio } = opts;
  if (obrigatorio && !valor.trim()) return `${key}: campo obrigatório.`;
  if (!valor) return null;
  if (max && valor.length > max) return `${key}: excede ${max} caracteres.`;
  if (digitos && !RE_DIGITOS.test(valor)) return `${key}: use apenas dígitos.`;
  if (email && !RE_EMAIL.test(valor)) return `${key}: e-mail inválido.`;
  if (url && !ehUrlValida(valor)) return `${key}: URL inválida.`;
  if (hex && !RE_HEX.test(valor)) return `${key}: cor inválida (use #RRGGBB).`;
  return null;
}

export function coletarErros(
  regras: Array<{
    key: string;
    valor: string;
    opts: {
      max?: number;
      digitos?: boolean;
      email?: boolean;
      url?: boolean;
      hex?: boolean;
      obrigatorio?: boolean;
    };
  }>,
): Record<string, string> {
  const erros: Record<string, string> = {};
  for (const { key, valor, opts } of regras) {
    const e = validarCampo(key, valor, opts);
    if (e) erros[key] = e;
  }
  return erros;
}
