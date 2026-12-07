import { describe, expect, it } from "vitest";
import { cleanCustomer, EMPTY_CUSTOMER, formatAddress, formatPhone, normalizePhone, validateCustomer } from "@/lib/customer";

const ok = {
  nome: "Maria da Silva", whatsapp: "(49) 99999-1234", email: "maria@exemplo.com", cep: "89801-000",
  rua: "Rua Brasília", numero: "120", complemento: "ap 3", bairro: "Jardim Itália", cidade: "Chapecó", uf: "SC",
};

describe("customer", () => {
  it("aceita dados completos", () => {
    expect(validateCustomer(ok)).toEqual({});
  });

  it("aceita telefone fixo e +55", () => {
    expect(validateCustomer({ ...ok, whatsapp: "(49) 3322-1234" })).toEqual({});
    expect(normalizePhone("+55 49 99999-1234")).toBe("49999991234");
  });

  it("recusa campos vazios ou inválidos", () => {
    const erros = validateCustomer(EMPTY_CUSTOMER);
    expect(Object.keys(erros).sort()).toEqual(["bairro", "cep", "cidade", "email", "nome", "numero", "rua", "uf", "whatsapp"]);
    expect(validateCustomer({ ...ok, email: "maria@" }).email).toBeTruthy();
    expect(validateCustomer({ ...ok, whatsapp: "12345" }).whatsapp).toBeTruthy();
    expect(validateCustomer({ ...ok, whatsapp: "(49) 89999-1234" }).whatsapp).toBeTruthy();
    expect(validateCustomer({ ...ok, uf: "XX" }).uf).toBeTruthy();
    expect(validateCustomer({ ...ok, cep: "123" }).cep).toBeTruthy();
  });

  it("limpa entrada estranha vinda do navegador", () => {
    const c = cleanCustomer({ nome: "  Ana   Paula ", uf: "sc", cep: 123, extra: "x", rua: "a".repeat(500) });
    expect(c.nome).toBe("Ana Paula");
    expect(c.uf).toBe("SC");
    expect(c.cep).toBe("");
    expect(c.rua.length).toBe(120);
    expect("extra" in c).toBe(false);
  });

  it("formata telefone e endereço", () => {
    expect(formatPhone("49999991234")).toBe("(49) 99999-1234");
    expect(formatAddress(ok)).toBe("Rua Brasília, 120 (ap 3) - Jardim Itália - Chapecó/SC - CEP 89801-000");
  });
});
