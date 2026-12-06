
const mongoose = require("mongoose");

const customExerciseSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },
    name: {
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
        "Strength",
        "Cardio",
        "Flexibility",
        "Core",
        "Balance",
        "Plyometric",
        "Other"
      ],
      default: "Other"
    },
    equipment: [{
      type: String
    }],
    muscleGroups: [{
      type: String
    }],
    difficulty: {
      type: String,
      enum: ["Beginner", "Intermediate", "Advanced"],
      default: "Beginner"
    },
    defaultSets: {
      type: Number,
      default: 3,
      min: 1
    },
    defaultReps: {
      type: Number,
      default: 10,
      min: 1
    },
    defaultDuration: {
      type: Number,
      default: 0,
      min: 0
    },
    estimatedCaloriesPerMinute: {
      type: Number,
      default: 0,
      min: 0
    },
    source: {
      type: String,
      enum: ["manual", "ai", "api"],
      default: "manual"
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("CustomExercise", customExerciseSchema);
