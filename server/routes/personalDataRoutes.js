
const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");

const {
  getWorkouts,
  getWorkout,
  createWorkout,
  updateWorkout,
  deleteWorkout,
  getWorkoutHistory,
  createWorkoutSession,
  getFoodLogs,
  createFoodLog,
  deleteFoodLog,
  getTrainingPlan,
  saveTrainingPlan,
  getMealPlan,
  saveMealPlan,
  logPlannedMeals
} = require("../controllers/personalDataController");

router.use(protect);

router.get("/workouts", getWorkouts);
router.get("/workouts/:id", getWorkout);
router.post("/workouts", createWorkout);
router.put("/workouts/:id", updateWorkout);
router.delete("/workouts/:id", deleteWorkout);

router.get("/workout-history", getWorkoutHistory);
router.post("/workout-history", createWorkoutSession);

router.get("/food-logs", getFoodLogs);
router.post("/food-logs", createFoodLog);
router.post("/food-logs/log-planned", logPlannedMeals);
router.delete("/food-logs/:id", deleteFoodLog);

router.get("/training-plan", getTrainingPlan);
router.put("/training-plan", saveTrainingPlan);

router.get("/meal-plan", getMealPlan);
router.put("/meal-plan", saveMealPlan);

module.exports = router;
