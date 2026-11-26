import mongoose from "mongoose";

const swipeSchema = new mongoose.Schema(
  {
    profileId: {
      type: String,
      required: true,
      trim: true,
      unique: true
    },
    type: {
      type: String,
      required: true,
      enum: ["LIKE", "DISLIKE", "SUPER_LIKE"]
    }
  },
  {
    timestamps: true,
    versionKey: false
  }
);

export const Swipe = mongoose.model("Swipe", swipeSchema);