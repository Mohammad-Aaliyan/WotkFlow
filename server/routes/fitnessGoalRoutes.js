
const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");

const {
  createGoal,
  getGoals,
  updateGoal,
  deleteGoal,
  suggestGoalWithAI
} = require("../controllers/customDataController");

router.use(protect);

router.get("/", getGoals);
router.post("/", createGoal);
router.post("/analyze", suggestGoalWithAI);
router.put("/:id", updateGoal);
router.delete("/:id", deleteGoal);

module.exports = router;
