import "dotenv/config";
import mongoose from "mongoose";
import { connectDatabase } from "./config/database.js";
import { Profile } from "./models/Profile.js";
import { Swipe } from "./models/Swipe.js";
import { seedProfiles } from "./data/seedProfiles.js";

async function seed() {
  try {
    await connectDatabase();
    await Profile.init();
    await Swipe.init();

    let inserted = 0;

    for (const profile of seedProfiles) {
      const result = await Profile.updateOne(
        { id: profile.id },
        { $setOnInsert: profile },
        { upsert: true, runValidators: true }
      );

      inserted += result.upsertedCount;
    }

    const total = await Profile.countDocuments();

    console.log(`MongoDB database: ${mongoose.connection.name}`);
    console.log(`New profiles inserted: ${inserted}`);
    console.log(`Total profiles: ${total}`);
  } finally {
    await mongoose.disconnect();
  }
}

seed().catch((error) => {
  console.error("Seed failed:", error.message);
  process.exitCode = 1;
});