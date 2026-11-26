import cors from "cors";
import express from "express";
import mongoose from "mongoose";
import { profileRouter } from "./routes/profiles.js";
import { swipeRouter } from "./routes/swipes.js";

export const app = express();

app.disable("x-powered-by");

app.use(cors({
  origin: process.env.CLIENT_ORIGIN || "http://localhost:5173"
}));

app.use(express.json({ limit: "32kb" }));

app.get("/api/health", (req, res) => {
  const connected = mongoose.connection.readyState === 1;

  res.status(connected ? 200 : 503).json({
    status: connected ? "ok" : "unavailable",
    database: connected ? "connected" : "disconnected"
  });
});

app.use("/api", profileRouter);
app.use("/api", swipeRouter);
app.use((req, res) => {
  res.status(404).json({
    error: "Route not found"
  });
});