import { randomUUID } from "node:crypto";
import mongoose from "mongoose";
import request from "supertest";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { app } from "../src/app.js";
import { Profile } from "../src/models/Profile.js";
import { Swipe } from "../src/models/Swipe.js";

const databaseName = `lab4_swipe_test_${randomUUID().replaceAll("-", "")}`;
const uri = `mongodb://127.0.0.1:27017/${databaseName}`;

const profiles = [
  { id: "p1", name: "Minh Anh", age: 21, avatar: "MA", color: "#db2777", bio: "Coffee and music", interests: ["Coffee"], position: 0 },
  { id: "p2", name: "Thanh Truc", age: 22, avatar: "TT", color: "#7c3aed", bio: "Adventure and travel", interests: ["Travel"], position: 1 },
  { id: "p3", name: "Gia Han", age: 20, avatar: "GH", color: "#0891b2", bio: "Books and movies", interests: ["Books"], position: 2 }
];

beforeAll(async () => {
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
  await Profile.init();
  await Swipe.init();
  await Profile.insertMany([...profiles].reverse());
});

beforeEach(async () => {
  await Swipe.deleteMany({});
});

afterAll(async () => {
  if (mongoose.connection.readyState === 1) {
    if (!mongoose.connection.name.startsWith("lab4_swipe_test_")) {
      throw new Error("Refusing to drop an unexpected database");
    }

    await mongoose.connection.dropDatabase();
  }

  await mongoose.disconnect();
});

describe("Real MongoDB API integration", () => {
  it("GET /api/profiles returns ordered profiles", async () => {
    const response = await request(app).get("/api/profiles");

    expect(response.status).toBe(200);
    expect(response.body.map((profile) => profile.id)).toEqual([
      "p1", "p2", "p3"
    ]);
  });

  it("POST /api/swipe persists a valid action", async () => {
    const response = await request(app)
      .post("/api/swipe")
      .send({ profileId: "p1", type: "LIKE" });

    expect(response.status).toBe(201);
    expect(response.body.profileId).toBe("p1");
    expect(response.body.type).toBe("LIKE");

    const record = await Swipe.findById(response.body._id).lean();

    expect(record).not.toBeNull();
    expect(record.type).toBe("LIKE");
  });

  it("rejects an invalid action and extra fields", async () => {
    const invalid = await request(app)
      .post("/api/swipe")
      .send({ profileId: "p1", type: "INVALID" });

    const extra = await request(app)
      .post("/api/swipe")
      .send({ profileId: "p1", type: "LIKE", score: 999 });

    expect(invalid.status).toBe(400);
    expect(extra.status).toBe(400);
    expect(await Swipe.countDocuments()).toBe(0);
  });

  it("returns 404 for an unknown profile", async () => {
    const response = await request(app)
      .post("/api/swipe")
      .send({ profileId: "missing", type: "LIKE" });

    expect(response.status).toBe(404);
  });

  it("enforces the current card order", async () => {
    const response = await request(app)
      .post("/api/swipe")
      .send({ profileId: "p2", type: "LIKE" });

    expect(response.status).toBe(409);
    expect(await Swipe.countDocuments()).toBe(0);
  });

  it("prevents duplicate active swipes", async () => {
    const payload = { profileId: "p1", type: "LIKE" };

    const first = await request(app).post("/api/swipe").send(payload);
    const second = await request(app).post("/api/swipe").send(payload);

    expect(first.status).toBe(201);
    expect(second.status).toBe(409);
    expect(await Swipe.countDocuments()).toBe(1);
  });

  it("prevents concurrent duplicate requests", async () => {
    const payload = { profileId: "p1", type: "LIKE" };

    const responses = await Promise.all([
      request(app).post("/api/swipe").send(payload),
      request(app).post("/api/swipe").send(payload)
    ]);

    expect(responses.map((item) => item.status).sort()).toEqual([
      201, 409
    ]);
    expect(await Swipe.countDocuments()).toBe(1);
  });

  it("GET /api/swipes returns persisted history", async () => {
    await request(app).post("/api/swipe").send({
      profileId: "p1",
      type: "LIKE"
    });

    await request(app).post("/api/swipe").send({
      profileId: "p2",
      type: "DISLIKE"
    });

    const response = await request(app).get("/api/swipes");

    expect(response.status).toBe(200);
    expect(response.body.map((action) => action.profileId)).toEqual([
      "p1", "p2"
    ]);
  });

  it("Undo follows LIFO and removes the record", async () => {
    const first = await request(app).post("/api/swipe").send({
      profileId: "p1",
      type: "LIKE"
    });

    const second = await request(app).post("/api/swipe").send({
      profileId: "p2",
      type: "DISLIKE"
    });

    const wrongUndo = await request(app)
      .delete(`/api/swipe/${first.body._id}`);

    expect(wrongUndo.status).toBe(409);

    const undo = await request(app)
      .delete(`/api/swipe/${second.body._id}`);

    expect(undo.status).toBe(200);
    expect(await Swipe.countDocuments()).toBe(1);

    const remaining = await Swipe.findOne().lean();

    expect(remaining.profileId).toBe("p1");
  });

  it("allows a restored card to be swiped again", async () => {
    const first = await request(app).post("/api/swipe").send({
      profileId: "p1",
      type: "LIKE"
    });

    await request(app).delete(`/api/swipe/${first.body._id}`);

    const repeated = await request(app).post("/api/swipe").send({
      profileId: "p1",
      type: "DISLIKE"
    });

    expect(repeated.status).toBe(201);
    expect(await Swipe.countDocuments()).toBe(1);
  });

  it("handles Undo with an invalid or missing ID", async () => {
    const invalid = await request(app).delete("/api/swipe/abc");
    const missing = await request(app).delete(
      "/api/swipe/507f1f77bcf86cd799439011"
    );

    expect(invalid.status).toBe(400);
    expect(missing.status).toBe(404);
  });
});