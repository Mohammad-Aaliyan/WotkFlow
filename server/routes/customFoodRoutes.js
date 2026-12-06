
const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");

const {
  createFood,
  getFoods,
  updateFood,
  deleteFood,
  suggestFoodWithAI
} = require("../controllers/customDataController");

router.use(protect);

router.get("/", getFoods);
router.post("/", createFood);
router.post("/analyze", suggestFoodWithAI);
router.put("/:id", updateFood);
router.delete("/:id", deleteFood);

module.exports = router;
