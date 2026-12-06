
const mongoose = require("mongoose");

const customFoodSchema = new mongoose.Schema(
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
      default: "Other"
    },
    servingSize: {
      type: Number,
      default: 100,
      min: 0
    },
    servingUnit: {
      type: String,
      default: "g"
    },
    calories: {
      type: Number,
      default: 0,
      min: 0
    },
    protein: {
      type: Number,
      default: 0,
      min: 0
    },
    carbohydrates: {
      type: Number,
      default: 0,
      min: 0
    },
    fat: {
      type: Number,
      default: 0,
      min: 0
    },
    source: {
      type: String,
      enum: ["manual", "ai", "api"],
      default: "manual"
    },
    verified: {
      type: Boolean,
      default: false
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("CustomFood", customFoodSchema);
