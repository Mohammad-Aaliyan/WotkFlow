
const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");

const {
  getConversations,
  getConversation,
  sendMessage,
  deleteConversation
} = require("../controllers/coachController");

router.use(protect);

router.get("/conversations", getConversations);
router.get("/conversations/:id", getConversation);
router.post("/message", sendMessage);
router.delete("/conversations/:id", deleteConversation);

module.exports = router;
