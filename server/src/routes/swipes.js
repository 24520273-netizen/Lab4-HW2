import { Router } from "express";
import mongoose from "mongoose";
import { Profile } from "../models/Profile.js";
import { Swipe } from "../models/Swipe.js";

export const swipeRouter = Router();

const types = new Set(["LIKE", "DISLIKE", "SUPER_LIKE"]);

let mutationPending = false;

function validPayload(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return false;
  }

  const keys = Object.keys(body);

  return keys.length === 2 &&
    keys.includes("profileId") &&
    keys.includes("type") &&
    typeof body.profileId === "string" &&
    /^[A-Za-z0-9_-]{1,64}$/.test(body.profileId) &&
    types.has(body.type);
}

async function runMutation(res, operation) {
  if (mutationPending) {
    return res.status(409).json({
      error: "Another swipe operation is in progress"
    });
  }

  mutationPending = true;

  try {
    await operation();
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        error: "Profile already swiped"
      });
    }

    if (error.name === "ValidationError" || error.name === "CastError") {
      return res.status(400).json({
        error: "Invalid swipe data"
      });
    }

    console.error("Swipe operation failed:", error.message);

    return res.status(500).json({
      error: "Unable to complete swipe operation"
    });
  } finally {
    mutationPending = false;
  }
}

swipeRouter.get("/swipes", async (req, res) => {
  try {
    const history = await Swipe.find()
      .sort({ createdAt: 1, _id: 1 })
      .lean();

    res.json(history);
  } catch (error) {
    console.error("GET history failed:", error.message);

    res.status(500).json({
      error: "Unable to load swipe history"
    });
  }
});

swipeRouter.post("/swipe", async (req, res) => {
  if (!validPayload(req.body)) {
    return res.status(400).json({
      error: "Invalid swipe payload"
    });
  }

  return runMutation(res, async () => {
    const { profileId, type } = req.body;

    const [profiles, records] = await Promise.all([
      Profile.find().sort({ position: 1, id: 1 }).lean(),
      Swipe.find().select("profileId").lean()
    ]);

    const profile = profiles.find((item) => item.id === profileId);

    if (!profile) {
      res.status(404).json({ error: "Profile not found" });
      return;
    }

    const swipedIds = new Set(records.map((record) => record.profileId));

    if (swipedIds.has(profileId)) {
      res.status(409).json({ error: "Profile already swiped" });
      return;
    }

    const current = profiles.find((item) => !swipedIds.has(item.id));

    if (!current || current.id !== profileId) {
      res.status(409).json({ error: "Not the current card" });
      return;
    }

    const record = await Swipe.create({ profileId, type });

    res.status(201).json(record);
  });
});

swipeRouter.delete("/swipe/:id", async (req, res) => {
  if (!mongoose.isObjectIdOrHexString(req.params.id)) {
    return res.status(400).json({
      error: "Invalid swipe ID"
    });
  }

  return runMutation(res, async () => {
    const latest = await Swipe.findOne()
      .sort({ createdAt: -1, _id: -1 })
      .lean();

    if (!latest) {
      res.status(404).json({ error: "Swipe history is empty" });
      return;
    }

    if (String(latest._id) !== req.params.id) {
      res.status(409).json({ error: "Only the latest swipe can be undone" });
      return;
    }

    const result = await Swipe.deleteOne({ _id: latest._id });

    if (result.deletedCount !== 1) {
      res.status(409).json({ error: "Swipe changed during Undo" });
      return;
    }

    res.status(200).json({ undone: latest });
  });
});