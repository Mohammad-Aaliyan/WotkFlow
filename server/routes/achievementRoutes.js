
const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");
const {
  getAchievements,
  getXPHistory
} = require("../controllers/achievementController");

router.use(protect);

router.get("/", getAchievements);
router.get("/xp-history", getXPHistory);

module.exports = router;
