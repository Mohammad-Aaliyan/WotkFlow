
const mongoose = require("mongoose");

const achievementSchema = new mongoose.Schema({
  key: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true
  },
  category: {
    type: String,
    enum: ["workout", "nutrition", "consistency", "goals", "milestone"],
    required: true
  },
  icon: {
    type: String,
    default: "trophy"
  },
  xpReward: {
    type: Number,
    default: 50,
    min: 0
  },
  requirement: {
    type: Number,
    required: true,
    min: 1
  },
  metric: {
    type: String,
    enum: ["workouts", "foodLogs", "activeDays", "completedGoals", "totalXp"],
    required: true
  },
  active: {
    type: Boolean,
    default: true
  }
}, { timestamps: true });

module.exports = mongoose.model("Achievement", achievementSchema);
