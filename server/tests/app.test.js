import { describe, expect, it } from "vitest";
import request from "supertest";
import { app } from "../src/app.js";

describe("Express Application", () => {
  it("reports disconnected database status", async () => {
    const response = await request(app).get("/api/health");

    expect(response.status).toBe(503);
    expect(response.body.database).toBe("disconnected");
  });

  it("returns 404 for an unknown endpoint", async () => {
    const response = await request(app).get("/api/unknown");

    expect(response.status).toBe(404);
    expect(response.body).toHaveProperty("error");
  });
});