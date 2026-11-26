import { describe, expect, it } from "vitest";
import { Profile } from "../src/models/Profile.js";
import { Swipe } from "../src/models/Swipe.js";

const validProfile = {
  id: "p1",
  name: "Minh Anh",
  age: 21,
  avatar: "MA",
  color: "#db2777",
  bio: "Coffee and music.",
  interests: ["Coffee", "Music"],
  position: 0
};

describe("Mongoose Models", () => {
  it("validates a valid Profile", async () => {
    const profile = new Profile(validProfile);

    await expect(profile.validate()).resolves.toBeUndefined();
    expect(profile.id).toBe("p1");
  });

  it("rejects an invalid Profile", async () => {
    const profile = new Profile({
      ...validProfile,
      name: "",
      age: 17
    });

    await expect(profile.validate()).rejects.toThrow();
  });

  it("requires a stable unique Profile ID", () => {
    const path = Profile.schema.path("id");

    expect(path.options.required).toBe(true);
    expect(path.options.unique).toBe(true);
  });

  it("validates a valid Swipe", async () => {
    const swipe = new Swipe({
      profileId: "p1",
      type: "LIKE"
    });

    await expect(swipe.validate()).resolves.toBeUndefined();
  });

  it("rejects invalid Swipe actions", async () => {
    const swipe = new Swipe({
      profileId: "p1",
      type: "INVALID"
    });

    await expect(swipe.validate()).rejects.toThrow();
  });

  it("defines a unique index for active swipes", () => {
    const path = Swipe.schema.path("profileId");

    expect(path.options.required).toBe(true);
    expect(path.options.unique).toBe(true);
  });
});