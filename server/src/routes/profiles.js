import { Router } from "express";
import { Profile } from "../models/Profile.js";

export const profileRouter = Router();

profileRouter.get("/profiles", async (req, res) => {
  try {
    const profiles = await Profile.find()
      .sort({ position: 1, id: 1 })
      .lean();

    res.json(profiles);
  } catch (error) {
    console.error("GET profiles failed:", error.message);

    res.status(500).json({
      error: "Unable to load profiles"
    });
  }
});