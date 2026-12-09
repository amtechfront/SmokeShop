import { describe, expect, it, vi, beforeEach } from "vitest";

vi.mock("@/lib/db", () => ({
  getDb: vi.fn(),
}));

import { getDb } from "@/lib/db";
import { buscarPedidoPublico } from "@/lib/pedido-publico";

const mockExecute = vi.fn();

type DbMock = {
  execute: typeof mockExecute;
};

describe("buscarPedidoPublico", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockExecute.mockClear();
  });

  it("retorna o pedido quando encontrado por id", async () => {
    (getDb as unknown as { mockResolvedValueOnce: (v: DbMock) => void }).mockResolvedValueOnce({
      execute: mockExecute.mockResolvedValue({
        rows: [{ id: "abc123", code: "ABC123", status: "pagamento_confirmado", total_cents: 10000, paid_at: "2024-01-01", channel: "mercadopago", created_at: "2024-01-01" }],
      }),
    } as DbMock);

    const pedido = await buscarPedidoPublico("abc123");
    expect(pedido).not.toBeNull();
    expect(pedido?.code).toBe("ABC123");
    expect(pedido?.status).toBe("pagamento_confirmado");
  });

  it("retorna null quando pedido não encontrado", async () => {
    (getDb as unknown as { mockResolvedValueOnce: (v: DbMock) => void }).mockResolvedValueOnce({
      execute: mockExecute.mockResolvedValue({ rows: [] }),
    } as DbMock);

    const pedido = await buscarPedidoPublico("nao-existe");
    expect(pedido).toBeNull();
  });

  it("retorna null quando codigo invalido", async () => {
    const pedido = await buscarPedidoPublico("abc!");
    expect(pedido).toBeNull();
  });

  it("aceita external_reference com prefixo smokeshop_", async () => {
    (getDb as unknown as { mockResolvedValueOnce: (v: DbMock) => void }).mockResolvedValueOnce({
      execute: mockExecute.mockResolvedValue({
        rows: [{ id: "abc123", code: "ABC123", status: "pagamento_confirmado", total_cents: 10000, paid_at: null, channel: "mercadopago", created_at: "2024-01-01" }],
      }),
    } as DbMock);

    const pedido = await buscarPedidoPublico("smokeshop_abc123");
    expect(pedido).not.toBeNull();
    expect(mockExecute).toHaveBeenCalled();
  });
});
