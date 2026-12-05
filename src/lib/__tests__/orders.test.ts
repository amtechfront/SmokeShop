import { describe, expect, it } from "vitest";

import { statusFromPayment, orderMessage } from "@/lib/orders";

describe("orders.statusFromPayment", () => {
  it("approved -> pago", () => {
    expect(statusFromPayment("approved")).toBe("pago");
  });
  it("rejected -> recusado", () => {
    expect(statusFromPayment("rejected")).toBe("recusado");
  });
  it("cancelled/refunded/charged_back -> cancelado", () => {
    expect(statusFromPayment("cancelled")).toBe("cancelado");
    expect(statusFromPayment("refunded")).toBe("cancelado");
    expect(statusFromPayment("charged_back")).toBe("cancelado");
  });
  it("pending/in_process/authorized -> null", () => {
    expect(statusFromPayment("pending")).toBeNull();
    expect(statusFromPayment("in_process")).toBeNull();
    expect(statusFromPayment("authorized")).toBeNull();
    expect(statusFromPayment(undefined)).toBeNull();
  });
});

describe("orders.orderMessage", () => {
  it("monta mensagem com itens e total", () => {
    const lines = [
      { key: "custom:seda-king-slim:estampa:preta:frente:P", variantId: "v1", productName: "Seda King Size Slim", size: "P" as const, quantity: 2, unitCents: 980, details: "" },
    ];
    const msg = orderMessage("ABC123", lines, 1960);
    expect(msg).toContain("ABC123");
    expect(msg).toContain("Seda King Size Slim");
    expect(msg).toContain("19,60");
  });
});
