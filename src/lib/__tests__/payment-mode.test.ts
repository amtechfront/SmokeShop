import { describe, it, expect } from "vitest";
import { getPaymentMode, isMercadoPagoMode, isWhatsappMode } from "@/lib/payment-mode";

// Simula variáveis de ambiente para cada teste
function comEnv(valor: string | undefined) {
  const original = process.env.PAYMENT_MODE;
  if (valor === undefined) {
    delete process.env.PAYMENT_MODE;
  } else {
    process.env.PAYMENT_MODE = valor;
  }
  return () => {
    if (original === undefined) delete process.env.PAYMENT_MODE;
    else process.env.PAYMENT_MODE = original;
  };
}

describe("getPaymentMode", () => {
  it("retorna mercadopago quando PAYMENT_MODE não está definida", () => {
    const restore = comEnv(undefined);
    try {
      expect(getPaymentMode()).toBe("mercadopago");
    } finally {
      restore();
    }
  });

  it("retorna mercadopago quando PAYMENT_MODE está vazia", () => {
    const restore = comEnv("");
    try {
      expect(getPaymentMode()).toBe("mercadopago");
    } finally {
      restore();
    }
  });

  it("retorna mercadopago quando PAYMENT_MODE é um valor inválido", () => {
    const restore = comEnv("qualquer_coisa");
    try {
      expect(getPaymentMode()).toBe("mercadopago");
    } finally {
      restore();
    }
  });

  it("retorna mercadopago quando PAYMENT_MODE é 'mercadopago'", () => {
    const restore = comEnv("mercadopago");
    try {
      expect(getPaymentMode()).toBe("mercadopago");
    } finally {
      restore();
    }
  });

  it("retorna whatsapp quando PAYMENT_MODE é 'whatsapp'", () => {
    const restore = comEnv("whatsapp");
    try {
      expect(getPaymentMode()).toBe("whatsapp");
    } finally {
      restore();
    }
  });

  it("ignora maiúsculas/minúsculas e espaços", () => {
    const restore = comEnv("  WhatsApp  ");
    try {
      expect(getPaymentMode()).toBe("whatsapp");
    } finally {
      restore();
    }
  });
});

describe("isMercadoPagoMode / isWhatsappMode", () => {
  it("isMercadoPagoMode é true quando não definida", () => {
    const restore = comEnv(undefined);
    try {
      expect(isMercadoPagoMode()).toBe(true);
      expect(isWhatsappMode()).toBe(false);
    } finally {
      restore();
    }
  });

  it("isWhatsappMode é true quando whatsapp", () => {
    const restore = comEnv("whatsapp");
    try {
      expect(isWhatsappMode()).toBe(true);
      expect(isMercadoPagoMode()).toBe(false);
    } finally {
      restore();
    }
  });
});
