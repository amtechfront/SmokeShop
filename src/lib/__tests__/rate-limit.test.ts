import { describe, expect, it, vi, beforeEach } from "vitest";

vi.mock("next/headers", () => ({ headers: vi.fn(() => new Headers()) }));
vi.mock("@/lib/db", () => ({ getDb: vi.fn() }));
vi.mock("@/lib/ip-ban", () => ({
  isIpBanned: vi.fn().mockResolvedValue({ banned: false }),
  recordFailedAttempt: vi.fn().mockResolvedValue({ banned: false }),
}));
vi.mock("@/lib/client-ip", () => ({
  getClientIp: vi.fn((headers: Headers) => {
    const ip = headers.get("x-forwarded-for");
    return ip || "local";
  }),
}));

import { rateLimit } from "@/lib/rate-limit";

function headers(ip: string): Headers {
  return new Headers({ "x-forwarded-for": ip });
}

describe("rateLimit", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("allows requests under the limit", async () => {
    const rl = await rateLimit(headers("1.2.3.4"));
    expect(rl.ok).toBe(true);
    expect(rl.remaining).toBe(59);
  });

  it("rejects after MAX_REQUESTS", async () => {
    const ip = "9.9.9.9";
    for (let i = 0; i < 60; i++) {
      await rateLimit(headers(ip));
    }
    const rl = await rateLimit(headers(ip));
    expect(rl.ok).toBe(false);
    expect(rl.remaining).toBe(0);
  });

  it("tracks different IPs separately", async () => {
    await rateLimit(headers("10.0.0.1"));
    await rateLimit(headers("10.0.0.1"));
    const rl = await rateLimit(headers("10.0.0.2"));
    expect(rl.ok).toBe(true);
    expect(rl.remaining).toBe(59);
  });

  it("returns local for missing ip", async () => {
    const rl = await rateLimit(new Headers());
    expect(rl.ip).toBe("local");
  });
});
