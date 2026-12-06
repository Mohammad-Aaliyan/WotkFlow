
const mongoose = require("mongoose");

const fitnessGoalSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },
    title: {
      type: String,
      required: true,
      trim: true
    },
    description: {
      type: String,
      default: ""
    },
    category: {
      type: String,
      enum: [
        "Weight",
        "Strength",
        "Endurance",
        "Nutrition",
        "Activity",
        "Other"
      ],
      default: "Other"
    },
    startingValue: {
      type: Number,
      default: 0
    },
    targetValue: {
      type: Number,
      required: true
    },
    currentValue: {
      type: Number,
      default: 0
    },
    unit: {
      type: String,
      default: ""
    },
    targetDate: {
      type: Date
    },
    aiSuggestions: [{
      type: String
    }],
    status: {
      type: String,
      enum: ["active", "completed", "paused"],
      default: "active"
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("FitnessGoal", fitnessGoalSchema);
