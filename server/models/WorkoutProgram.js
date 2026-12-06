
const mongoose = require("mongoose");

const programExerciseSchema = new mongoose.Schema(
  {
    exercise: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "OfficialExercise",
      required: true
    },
    sets: {
      type: Number,
      default: 3,
      min: 1
    },
    reps: {
      type: Number,
      default: 10,
      min: 1
    },
    duration: {
      type: Number,
      default: 0,
      min: 0
    },
    restSeconds: {
      type: Number,
      default: 60,
      min: 0
    }
  },
  { _id: false }
);

const workoutProgramSchema = new mongoose.Schema(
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
      default: "General"
    },
    difficulty: {
      type: String,
      enum: ["Beginner", "Intermediate", "Advanced"],
      default: "Beginner"
    },
    duration: {
      type: Number,
      default: 30,
      min: 1
    },
    targetDaysPerWeek: {
      type: Number,
      default: 3,
      min: 1,
      max: 7
    },
    exercises: [programExerciseSchema],
    active: {
      type: Boolean,
      default: true
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("WorkoutProgram", workoutProgramSchema);
