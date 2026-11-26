import { describe, expect, it } from "vitest";

describe("Backend environment", () => {
  it("supports JavaScript execution", () => {
    expect(1 + 1).toBe(2);
  });
});
