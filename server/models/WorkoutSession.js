
const mongoose = require("mongoose");

const workoutSessionSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
    index: true
  },
  workoutId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Workout",
    default: null
  },
  workoutName: { type: String, required: true },
  duration: { type: Number, default: 0 },
  durationSeconds: { type: Number, default: 0 },
  totalExercises: { type: Number, default: 0 },
  completedExercises: { type: Number, default: 0 },
  completionRate: { type: Number, default: 0 },
  caloriesBurned: { type: Number, default: 0 },
  exercises: [{
    name: String,
    sets: Number,
    reps: Number,
    completed: { type: Boolean, default: true }
  }],
  completedAt: { type: Date, default: Date.now }
}, { timestamps: true });

module.exports = mongoose.model("WorkoutSession", workoutSessionSchema);
