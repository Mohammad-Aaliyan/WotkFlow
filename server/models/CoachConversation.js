
const mongoose = require("mongoose");

const coachMessageSchema = new mongoose.Schema(
  {
    role: {
      type: String,
      enum: ["user", "assistant"],
      required: true
    },
    content: {
      type: String,
      required: true,
      trim: true
    }
  },
  { timestamps: true }
);

const coachConversationSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },
    title: {
      type: String,
      default: "New conversation",
      trim: true
    },
    messages: {
      type: [coachMessageSchema],
      default: []
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("CoachConversation", coachConversationSchema);
