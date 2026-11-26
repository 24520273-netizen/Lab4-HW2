import { afterEach, describe, expect, it, vi } from "vitest";
import mongoose from "mongoose";
import { connectDatabase } from "../src/config/database.js";

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
});

describe("Database Connection", () => {
  it("rejects missing MONGODB_URI", async () => {
    vi.stubEnv("MONGODB_URI", "");

    await expect(connectDatabase()).rejects.toThrow(
      "MONGODB_URI missing"
    );
  });

  it("connects using the configured URI", async () => {
    const uri = "mongodb://127.0.0.1:27017/lab4_test";
    vi.stubEnv("MONGODB_URI", uri);

    const spy = vi.spyOn(mongoose, "connect").mockResolvedValue(mongoose);

    await connectDatabase();

    expect(spy).toHaveBeenCalledExactlyOnceWith(uri);
  });

  it("propagates database connection failures", async () => {
    vi.stubEnv("MONGODB_URI", "mongodb://127.0.0.1:27017/test");

    vi.spyOn(mongoose, "connect").mockRejectedValue(
      new Error("Simulated MongoDB failure")
    );

    await expect(connectDatabase()).rejects.toThrow(
      "Simulated MongoDB failure"
    );
  });
});