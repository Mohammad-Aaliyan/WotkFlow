
const mongoose = require("mongoose");

const xpTransactionSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
    index: true
  },
  amount: {
    type: Number,
    required: true,
    min: 1
  },
  reason: {
    type: String,
    required: true
  },
  referenceId: {
    type: String,
    default: ""
  },
  idempotencyKey: {
    type: String,
    required: true
  }
}, { timestamps: true });

xpTransactionSchema.index(
  { user: 1, idempotencyKey: 1 },
  { unique: true }
);

module.exports = mongoose.model("XpTransaction", xpTransactionSchema);
