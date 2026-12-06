
const mongoose = require("mongoose");

const workoutExerciseSchema = new mongoose.Schema({
  id: String,
  instanceId: String,
  name: { type: String, required: true },
  category: String,
  equipment: String,
  difficulty: String,
  sets: { type: Number, default: 3 },
  reps: { type: Number, default: 10 },
  duration: Number,
  restSeconds: { type: Number, default: 60 },
  instructions: { type: String, default: "" },
  muscleGroups: [String],
  isCustom: { type: Boolean, default: false }
}, { _id: false });

const workoutSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
    index: true
  },
  name: { type: String, required: true, trim: true },
  description: { type: String, default: "" },
  category: { type: String, default: "General" },
  duration: { type: Number, default: 30 },
  exercises: [workoutExerciseSchema]
}, { timestamps: true });

module.exports = mongoose.model("Workout", workoutSchema);
