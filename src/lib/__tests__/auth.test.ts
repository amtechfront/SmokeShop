import { describe, expect, it, beforeEach, afterEach } from "vitest";

import { generateScryptHash } from "@/lib/auth";
import { passwordMatches } from "@/lib/auth";

describe("auth.passwordMatches", () => {
  beforeEach(() => {
    process.env.ADMIN_PASSWORD_HASH = generateScryptHash("senha123");
  });

  afterEach(() => {
    delete process.env.ADMIN_PASSWORD_HASH;
  });

  it("returns true for the correct password", () => {
    expect(passwordMatches("senha123")).toBe(true);
  });

  it("returns false for a wrong password", () => {
    expect(passwordMatches("senhaErrada")).toBe(false);
  });

  it("returns false when ADMIN_PASSWORD_HASH is not set", () => {
    delete process.env.ADMIN_PASSWORD_HASH;
    expect(passwordMatches("qualquer")).toBe(false);
  });
});
