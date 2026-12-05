import { createHmac, timingSafeEqual } from "node:crypto";

const TS_TOLERANCE_MS = 5 * 60 * 1000;

export function mpSignatureIsValid(opts: {
  secret: string;
  signature: string;
  requestId: string;
  dataId: string;
}): boolean {
  const parts = Object.fromEntries(
    opts.signature.split(",").map((p) => {
      const [k, ...v] = p.trim().split("=");
      return [k, v.join("=")];
    })
  );
  if (!parts.ts || !parts.v1) return false;
  const ts = Number(parts.ts);
  if (!Number.isFinite(ts)) return false;
  const now = Date.now();
  const tsMs = ts * 1000;
  if (Math.abs(now - tsMs) > TS_TOLERANCE_MS) return false;
  const manifest = `id:${opts.dataId.toLowerCase()};request-id:${opts.requestId};ts:${parts.ts};`;
  const expected = createHmac("sha256", opts.secret).update(manifest).digest("hex");
  const a = Buffer.from(expected);
  const b = Buffer.from(parts.v1);
  return a.length === b.length && timingSafeEqual(a, b);
}
