import mongoose from "mongoose";

const profileSchema = new mongoose.Schema(
  {
    id: {
      type: String,
      required: true,
      unique: true,
      trim: true
    },
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 80
    },
    age: {
      type: Number,
      required: true,
      min: 18,
      max: 100,
      validate: Number.isInteger
    },
    avatar: {
      type: String,
      required: true
    },
    color: {
      type: String,
      required: true,
      match: /^#[0-9a-fA-F]{6}$/
    },
    bio: {
      type: String,
      required: true,
      maxlength: 300
    },
    interests: {
      type: [String],
      default: []
    },
    position: {
      type: Number,
      required: true,
      min: 0
    }
  },
  {
    id: false,
    versionKey: false
  }
);

profileSchema.index({ position: 1, id: 1 });

export const Profile = mongoose.model("Profile", profileSchema);