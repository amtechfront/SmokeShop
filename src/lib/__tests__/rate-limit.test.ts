import { describe, expect, it, vi } from "vitest";

vi.mock("next/headers", () => ({ headers: vi.fn(() => new Headers()) }));

import { rateLimit } from "@/lib/rate-limit";

function headers(ip: string): Headers {
  return new Headers({ "x-forwarded-for": ip });
}

describe("rateLimit", () => {
  it("allows requests under the limit", () => {
    const rl = rateLimit(headers("1.2.3.4"));
    expect(rl.ok).toBe(true);
    expect(rl.remaining).toBe(59);
  });

  it("rejects after MAX_REQUESTS", () => {
    const ip = "9.9.9.9";
    for (let i = 0; i < 60; i++) {
      rateLimit(headers(ip));
    }
    const rl = rateLimit(headers(ip));
    expect(rl.ok).toBe(false);
    expect(rl.remaining).toBe(0);
  });

  it("tracks different IPs separately", () => {
    rateLimit(headers("10.0.0.1"));
    rateLimit(headers("10.0.0.1"));
    const rl = rateLimit(headers("10.0.0.2"));
    expect(rl.ok).toBe(true);
    expect(rl.remaining).toBe(59);
  });

  it("returns unknown for missing ip", () => {
    const rl = rateLimit(new Headers());
    expect(rl.ip).toBe("unknown");
  });
});
