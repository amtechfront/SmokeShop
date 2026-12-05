import { describe, expect, it } from "vitest";
import { createHmac } from "node:crypto";
import { mpSignatureIsValid } from "@/lib/mp-signature";

function buildSignature(secret: string, dataId: string, requestId: string, ts: number): string {
  const manifest = `id:${dataId.toLowerCase()};request-id:${requestId};ts:${ts};`;
  const v1 = createHmac("sha256", secret).update(manifest).digest("hex");
  return `ts=${ts},v1=${v1}`;
}

describe("mpSignatureIsValid", () => {
  const secret = "meu_segredo_webhook";
  const dataId = "pay_123456789";
  const requestId = "req_abc123";
  const ts = Math.floor(Date.now() / 1000);

  it("returns true for a valid signature", () => {
    const signature = buildSignature(secret, dataId, requestId, ts);
    expect(
      mpSignatureIsValid({ secret, signature, requestId, dataId })
    ).toBe(true);
  });

  it("returns false for a wrong secret", () => {
    const signature = buildSignature(secret, dataId, requestId, ts);
    expect(
      mpSignatureIsValid({ secret: "errado", signature, requestId, dataId })
    ).toBe(false);
  });

  it("returns false for missing parts", () => {
    expect(mpSignatureIsValid({ secret, signature: "", requestId, dataId })).toBe(false);
    expect(mpSignatureIsValid({ secret, signature: "ts=123", requestId, dataId })).toBe(false);
  });

  it("returns false for tampered dataId", () => {
    const signature = buildSignature(secret, dataId, requestId, ts);
    expect(
      mpSignatureIsValid({ secret, signature, requestId, dataId: "outro_id" })
    ).toBe(false);
  });
});
