import "dotenv/config";
import mongoose from "mongoose";
import { app } from "./app.js";
import { connectDatabase } from "./config/database.js";
import { Profile } from "./models/Profile.js";
import { Swipe } from "./models/Swipe.js";

const port = Number(process.env.PORT || 3001);

async function startServer() {
  try {
    await connectDatabase();
    await Profile.init();
    await Swipe.init();

    const server = app.listen(port, () => {
      console.log(`Express API running at http://localhost:${port}`);
      console.log(`MongoDB connected: ${mongoose.connection.name}`);
    });

    async function shutdown() {
      server.close(async () => {
        try {
          await mongoose.disconnect();
          console.log("MongoDB disconnected");
        } catch (error) {
          console.error("Shutdown error:", error.message);
          process.exitCode = 1;
        }
      });
    }

    process.once("SIGINT", shutdown);
    process.once("SIGTERM", shutdown);
  } catch (error) {
    console.error("Backend startup failed:", error.message);
    process.exitCode = 1;
  }
}

await startServer();