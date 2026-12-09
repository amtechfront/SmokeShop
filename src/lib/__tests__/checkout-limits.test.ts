import { describe, expect, it } from "vitest";

import { MAX_QTY_PER_ITEM } from "@/lib/checkout-limits";

describe("MAX_QTY_PER_ITEM", () => {
  it("deve ser 10", () => {
    expect(MAX_QTY_PER_ITEM).toBe(10);
  });

  it("quantidade 10 está dentro do limite", () => {
    const qty = 10;
    expect(qty).toBeLessThanOrEqual(MAX_QTY_PER_ITEM);
    expect(qty).toBeGreaterThanOrEqual(1);
  });

  it("quantidade 11 excede o limite", () => {
    const qty = 11;
    expect(qty).toBeGreaterThan(MAX_QTY_PER_ITEM);
  });
});
