
const mongoose = require("mongoose");

const scanSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },
    scannerType: {
      type: String,
      required: true,
      enum: [
        "food",
        "exercise-form",
        "rep-counter",
        "nutrition-label",
        "barcode",
        "workout-sheet",
        "equipment",
        "supplement",
        "posture",
        "gym-setup"
      ]
    },
    title: {
      type: String,
      trim: true,
      maxlength: 120,
      default: "Scan"
    },
    status: {
      type: String,
      enum: ["completed", "needs-review", "processing", "failed"],
      default: "completed"
    },
    result: {
      type: mongoose.Schema.Types.Mixed,
      default: {}
    },
    source: {
      type: String,
      enum: ["camera", "upload", "manual"],
      default: "upload"
    },
    imageName: {
      type: String,
      maxlength: 255,
      default: ""
    }
  },
  { timestamps: true }
);

scanSchema.index({ user: 1, createdAt: -1 });

module.exports = mongoose.model("Scan", scanSchema);
