import { describe, expect, it, vi, beforeEach } from "vitest";

vi.mock("@/lib/pedido-publico", () => ({
  buscarPedidoPublico: vi.fn(),
}));

import { buscarPedidoPublico } from "@/lib/pedido-publico";
import { GET } from "@/app/api/pedido/[id]/route";

const mockParams = (id: string): Promise<{ id: string }> =>
  Promise.resolve({ id });

describe("GET /api/pedido/[id]", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("retorna 200 quando pedido existe", async () => {
    vi.mocked(buscarPedidoPublico).mockResolvedValue({
      id: "1",
      code: "ABC123",
      status: "pagamento_confirmado",
      totalCents: 10000,
      paidAt: "2024-01-01T00:00:00Z",
      channel: "mercadopago",
      createdAt: "2024-01-01T00:00:00Z",
    });

    const res = await GET(
      new Request("http://localhost:3000/api/pedido/ABC123"),
      { params: mockParams("ABC123") },
    );
    expect(res!.status).toBe(200);
    const data = await res!.json();
    expect(data.code).toBe("ABC123");
  });

  it("retorna 404 quando pedido nao encontrado", async () => {
    vi.mocked(buscarPedidoPublico).mockResolvedValue(null);

    const res = await GET(
      new Request("http://localhost:3000/api/pedido/NAO_EXISTE"),
      { params: mockParams("NAO_EXISTE") },
    );
    expect(res!.status).toBe(404);
    const data = await res!.json();
    expect(data.error).toBe("Pedido não encontrado.");
  });

  it("retorna 500 quando banco falha", async () => {
    vi.mocked(buscarPedidoPublico).mockRejectedValue(new Error("banco fora do ar"));

    const res = await GET(
      new Request("http://localhost:3000/api/pedido/qualquer"),
      { params: mockParams("qualquer") },
    );
    expect(res!.status).toBe(500);
    const data = await res!.json();
    expect(data.error).toBe("Não foi possível buscar o pedido.");
  });
});
