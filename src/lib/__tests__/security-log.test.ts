import { describe, expect, it } from "vitest";

import { sanitize } from "@/lib/security-log";

describe("security-log.sanitize", () => {
  it("removes line breaks and tabs", () => {
    expect(sanitize("a\nb\rc\td")).toBe("a b c d");
  });

  it("truncates long strings", () => {
    const long = "x".repeat(1000);
    expect(sanitize(long).length).toBe(500);
  });

  it("handles undefined and null", () => {
    expect(sanitize(undefined)).toBe("");
    expect(sanitize(null)).toBe("");
  });

  it("removes newlines that could break JSON log structure", () => {
    const injection = '{"eventType":"x"\n"injected":true}';
    expect(sanitize(injection)).not.toContain("\n");
    expect(sanitize(injection)).not.toContain("\r");
  });
});
