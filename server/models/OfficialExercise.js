
const mongoose = require("mongoose");

const officialExerciseSchema = new mongoose.Schema(
  {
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
    equipment: [String],
    muscleGroups: [String],
    difficulty: {
      type: String,
      enum: ["Beginner", "Intermediate", "Advanced"],
      default: "Beginner"
    },
    instructions: [String],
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
    active: {
      type: Boolean,
      default: true
    }
  },
  { timestamps: true }
);

officialExerciseSchema.index({ name: 1 });

module.exports = mongoose.model("OfficialExercise", officialExerciseSchema);
