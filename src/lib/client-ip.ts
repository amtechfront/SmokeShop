// Identificação confiável do IP do cliente.
// Ordem de precedência:
// 1. x-vercel-forwarded-for - injetado pela Vercel, confiável
// 2. x-real-ip - injetado por proxies confiáveis
// 3. x-forwarded-for - primeiro valor (pode ser spoofado, usado como fallback)
// 4. "local" - desenvolvimento local sem headers
const TRUSTED_HEADERS = ["x-vercel-forwarded-for", "x-real-ip"];

export function getClientIp(reqHeaders: Headers): string {
  // 1. Headers injetados por proxies confiáveis (não spoofáveis pelo cliente)
  for (const header of TRUSTED_HEADERS) {
    const value = reqHeaders.get(header);
    if (value) {
      const first = value.split(",")[0]?.trim();
      if (first) return first;
    }
  }

  // 2. x-forwarded-for é spoofável pelo cliente. Usado apenas como fallback.
  const forwarded = reqHeaders.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0]?.trim();
  }

  // 3. Desenvolvimento local sem nenhum cabeçalho de proxy
  return "local";
}
