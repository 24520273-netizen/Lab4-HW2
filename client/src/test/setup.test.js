import { describe, expect, it } from "vitest";

describe("Frontend environment", () => {
  it("supports JavaScript execution", () => {
    expect(1 + 1).toBe(2);
  });
});
