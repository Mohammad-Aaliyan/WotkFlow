
const mongoose = require("mongoose");

const foodLogSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
    index: true
  },
  foodId: String,
  plannedLogId: {
    type: String,
    default: undefined
  },
  name: {
    type: String,
    required: true
  },
  category: String,
  serving: String,
  meal: {
    type: String,
    enum: ["Breakfast", "Lunch", "Dinner", "Snacks"],
    default: "Breakfast"
  },
  servings: {
    type: Number,
    default: 1,
    min: 0.01
  },
  calories: {
    type: Number,
    default: 0
  },
  protein: {
    type: Number,
    default: 0
  },
  carbs: {
    type: Number,
    default: 0
  },
  fat: {
    type: Number,
    default: 0
  },
  date: {
    type: String,
    required: true,
    index: true
  },
  loggedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

foodLogSchema.index(
  { user: 1, plannedLogId: 1 },
  {
    unique: true,
    partialFilterExpression: {
      plannedLogId: { $type: "string" }
    }
  }
);

module.exports = mongoose.model("FoodLog", foodLogSchema);
