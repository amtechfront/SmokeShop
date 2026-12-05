import { describe, expect, it, beforeEach, afterEach, vi } from "vitest";

import { passwordMatches } from "@/lib/auth";

describe("auth.passwordMatches", () => {
  beforeEach(() => {
    const { scryptSync, randomBytes } = require("node:crypto");
    const salt = randomBytes(16);
    const key = scryptSync("senha123", salt, 64);
    process.env.ADMIN_PASSWORD_HASH = "scrypt:" + salt.toString("hex") + ":" + key.toString("hex");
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
