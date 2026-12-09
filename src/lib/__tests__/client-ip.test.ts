import { describe, expect, it } from "vitest";

import { getClientIp } from "@/lib/client-ip";

function headers(map: Record<string, string>): Headers {
  const h = new Headers();
  for (const [k, v] of Object.entries(map)) {
    h.set(k, v);
  }
  return h;
}

describe("getClientIp", () => {
  it("deve ler x-vercel-forwarded-for primeiro", () => {
    const ip = getClientIp(
      headers({
        "x-vercel-forwarded-for": "1.2.3.4",
        "x-real-ip": "5.6.7.8",
        "x-forwarded-for": "9.10.11.12",
      }),
    );
    expect(ip).toBe("1.2.3.4");
  });

  it("deve ler x-real-ip quando x-vercel-forwarded-for nao existe", () => {
    const ip = getClientIp(
      headers({
        "x-real-ip": "5.6.7.8",
        "x-forwarded-for": "9.10.11.12",
      }),
    );
    expect(ip).toBe("5.6.7.8");
  });

  it("deve ler o primeiro valor de x-forwarded-for", () => {
    const ip = getClientIp(
      headers({
        "x-forwarded-for": "9.10.11.12, 13.14.15.16",
      }),
    );
    expect(ip).toBe("9.10.11.12");
  });

  it("deve retornar 'local' quando nao ha nenhum cabeçalho", () => {
    const ip = getClientIp(new Headers());
    expect(ip).toBe("local");
  });

  it("deve ignorar cf-connecting-ip forjado", () => {
    const ip = getClientIp(
      headers({
        "cf-connecting-ip": "99.99.99.99",
      }),
    );
    expect(ip).toBe("local");
  });

  it("deve ignorar x-vercel-ip forjado", () => {
    const ip = getClientIp(
      headers({
        "x-vercel-ip": "88.88.88.88",
      }),
    );
    expect(ip).toBe("local");
  });
});
