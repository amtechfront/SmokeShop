import { vi } from "vitest";

vi.mock("server-only", () => ({ default: {} }));
vi.mock("next/headers", () => ({
  cookies: vi.fn(() => ({ get: () => ({ value: undefined }) })),
  headers: vi.fn(() => new Headers()),
}));
vi.mock("next/navigation", () => ({ redirect: vi.fn() }));
