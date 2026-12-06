const mongoose = require("mongoose");

const userSettingsSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true
    },
    theme: {
      type: String,
      enum: ["light", "dark", "system"],
      default: "light"
    },
    units: {
      type: String,
      enum: ["metric", "imperial"],
      default: "metric"
    },
    weeklyWorkoutGoal: {
      type: Number,
      min: 1,
      max: 14,
      default: 4
    },
    notifications: {
      workoutReminders: { type: Boolean, default: true },
      achievementAlerts: { type: Boolean, default: true },
      coachUpdates: { type: Boolean, default: true },
      weeklySummary: { type: Boolean, default: true }
    },
    privacy: {
      profileVisibility: {
        type: String,
        enum: ["public", "private"],
        default: "public"
      },
      showOnLeaderboard: {
        type: Boolean,
        default: true
      }
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("UserSettings", userSettingsSchema);