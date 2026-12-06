
const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");

const {
  createExercise,
  getExercises,
  updateExercise,
  deleteExercise,
  suggestExerciseWithAI
} = require("../controllers/customDataController");

router.use(protect);

router.get("/", getExercises);
router.post("/", createExercise);
router.post("/analyze", suggestExerciseWithAI);
router.put("/:id", updateExercise);
router.delete("/:id", deleteExercise);

module.exports = router;
