
const mongoose = require("mongoose");

const officialFoodSchema = new mongoose.Schema(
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
    verified: {
      type: Boolean,
      default: true
    },
    active: {
      type: Boolean,
      default: true
    }
  },
  { timestamps: true }
);

officialFoodSchema.index({ name: 1 });

module.exports = mongoose.model("OfficialFood", officialFoodSchema);
