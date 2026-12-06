
const express = require("express");

const {
  getExercises,
  getFoods,
  getPrograms
} = require("../controllers/officialLibraryController");

const router = express.Router();

router.get("/exercises", getExercises);
router.get("/foods", getFoods);
router.get("/programs", getPrograms);

module.exports = router;
