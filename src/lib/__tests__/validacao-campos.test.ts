import { describe, it, expect } from "vitest";
import {
  validarCampo,
  coletarErros,
  ehUrlValida,
} from "@/lib/validacao-campos";

describe("validarCampo", () => {
  it("deve retornar null para campo válido", () => {
    expect(validarCampo("nome", "Smoke", { max: 200 })).toBeNull();
  });

  it("deve retornar erro para campo obrigatório vazio", () => {
    expect(validarCampo("nome", "", { obrigatorio: true })).toBe(
      "nome: campo obrigatório.",
    );
  });

  it("deve retornar erro para campo excedendo tamanho máximo", () => {
    expect(validarCampo("nome", "a".repeat(201), { max: 200 })).toBe(
      "nome: excede 200 caracteres.",
    );
  });

  it("deve retornar erro para WhatsApp com letras", () => {
    expect(validarCampo("whatsapp", "55a1199999999", { digitos: true })).toBe(
      "whatsapp: use apenas dígitos.",
    );
  });

  it("deve aceitar WhatsApp com apenas dígitos", () => {
    expect(validarCampo("whatsapp", "5511999999999", { digitos: true })).toBeNull();
  });

  it("deve retornar erro para e-mail inválido", () => {
    expect(validarCampo("email", "nao-e-um-email", { email: true })).toBe(
      "email: e-mail inválido.",
    );
  });

  it("deve aceitar e-mail válido", () => {
    expect(validarCampo("email", "contato@loja.com", { email: true })).toBeNull();
  });

  it("deve retornar erro para URL inválida", () => {
    expect(validarCampo("url", "ftp://x.com", { url: true })).toBe(
      "url: URL inválida.",
    );
  });

  it("deve aceitar URL http e https", () => {
    expect(validarCampo("url", "https://loja.com", { url: true })).toBeNull();
    expect(validarCampo("url", "http://loja.com", { url: true })).toBeNull();
  });

  it("deve aceitar URL vazia (opcional)", () => {
    expect(validarCampo("url", "", { url: true })).toBeNull();
  });

  it("deve retornar erro para cor hex inválida", () => {
    expect(validarCampo("cor", "azul", { hex: true })).toBe(
      "cor: cor inválida (use #RRGGBB).",
    );
  });

  it("deve aceitar cor hex válida", () => {
    expect(validarCampo("cor", "#17110b", { hex: true })).toBeNull();
    expect(validarCampo("cor", "#F2B705", { hex: true })).toBeNull();
  });
});

describe("ehUrlValida", () => {
  it("deve retornar true para http e https", () => {
    expect(ehUrlValida("https://loja.com")).toBe(true);
    expect(ehUrlValida("http://loja.com")).toBe(true);
  });

  it("deve retornar false para outros protocolos", () => {
    expect(ehUrlValida("ftp://x.com")).toBe(false);
    expect(ehUrlValida("mailto:x@y.com")).toBe(false);
  });

  it("deve retornar true para string vazia", () => {
    expect(ehUrlValida("")).toBe(true);
  });

  it("deve retornar false para texto que não é URL", () => {
    expect(ehUrlValida("não é uma url")).toBe(false);
  });
});

describe("coletarErros", () => {
  it("deve retornar objeto vazio quando não há erros", () => {
    expect(
      coletarErros([
        { key: "nome", valor: "Smoke", opts: { max: 200 } },
        { key: "email", valor: "a@b.com", opts: { email: true } },
      ]),
    ).toEqual({});
  });

  it("deve retornar todos os erros encontrados", () => {
    const erros = coletarErros([
      { key: "nome", valor: "", opts: { obrigatorio: true } },
      { key: "email", valor: "invalido", opts: { email: true } },
      { key: "cor", valor: "vermelho", opts: { hex: true } },
    ]);
    expect(erros).toEqual({
      nome: "nome: campo obrigatório.",
      email: "email: e-mail inválido.",
      cor: "cor: cor inválida (use #RRGGBB).",
    });
  });
});
