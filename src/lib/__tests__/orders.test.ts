import { describe, expect, it } from "vitest";

import { orderMessage } from "@/lib/orders";

describe("orders.orderMessage", () => {
  it("monta mensagem com itens e total", () => {
    const lines = [
      { productId: "prod_001", productName: "Seda King Size Slim", unit: "livreto", quantity: 2, unitCents: 980 },
    ];
    const msg = orderMessage("ABC123", lines, 1960);
    expect(msg).toContain("ABC123");
    expect(msg).toContain("Seda King Size Slim");
    expect(msg).toContain("19,60");
  });
});
