
const mongoose = require("mongoose");
const Workout = require("../models/Workout");
const WorkoutSession = require("../models/WorkoutSession");
const FoodLog = require("../models/FoodLog");
const TrainingPlan = require("../models/TrainingPlan");
const MealPlan = require("../models/MealPlan");

const { awardXP } = require("../services/xpService");
const {
  getUserAchievementProgress
} = require("../services/achievementService");

const getUserId = (req) => req.user._id;

const sendError = (res, error) => {
  console.error(error);

  if (error.name === "ValidationError") {
    return res.status(400).json({
      message: error.message
    });
  }

  if (error.name === "CastError") {
    return res.status(400).json({
      message: "Invalid data provided."
    });
  }

  return res.status(500).json({
    message: "Something went wrong while processing your request."
  });
};

const updateProgression = async (userId) => {
  try {
    await getUserAchievementProgress(userId);
  } catch (error) {
    console.error("Achievement progress update failed:", error);
  }
};

const awardActivityXP = async ({
  userId,
  amount,
  reason,
  referenceId,
  idempotencyKey
}) => {
  try {
    return await awardXP({
      userId,
      amount,
      reason,
      referenceId,
      idempotencyKey
    });
  } catch (error) {
    console.error("XP reward failed:", error);
    return null;
  }
};

const formatWorkout = (workout) => {
  const item = workout.toObject();

  return {
    ...item,
    id: item._id.toString()
  };
};

/* WORKOUTS */

exports.getWorkouts = async (req, res) => {
  try {
    const workouts = await Workout.find({
      user: getUserId(req)
    }).sort({ updatedAt: -1 });

    res.json(workouts.map(formatWorkout));
  } catch (error) {
    sendError(res, error);
  }
};

exports.getWorkout = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        message: "Invalid workout ID."
      });
    }

    const workout = await Workout.findOne({
      _id: req.params.id,
      user: getUserId(req)
    });

    if (!workout) {
      return res.status(404).json({
        message: "Workout not found."
      });
    }

    res.json(formatWorkout(workout));
  } catch (error) {
    sendError(res, error);
  }
};

exports.createWorkout = async (req, res) => {
  try {
    const {
      name,
      description,
      category,
      duration,
      exercises
    } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({
        message: "Workout name is required."
      });
    }

    if (exercises !== undefined && !Array.isArray(exercises)) {
      return res.status(400).json({
        message: "Exercises must be an array."
      });
    }

    const workout = await Workout.create({
      user: getUserId(req),
      name: name.trim(),
      description: description || "",
      category: category || "General",
      duration: Number(duration) || 30,
      exercises: Array.isArray(exercises) ? exercises : []
    });

    res.status(201).json(formatWorkout(workout));
  } catch (error) {
    sendError(res, error);
  }
};

exports.updateWorkout = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        message: "Invalid workout ID."
      });
    }

    const allowed = [
      "name",
      "description",
      "category",
      "duration",
      "exercises"
    ];

    const updates = {};

    allowed.forEach((field) => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    if (
      updates.name !== undefined &&
      (!updates.name || !updates.name.trim())
    ) {
      return res.status(400).json({
        message: "Workout name is required."
      });
    }

    if (
      updates.exercises !== undefined &&
      !Array.isArray(updates.exercises)
    ) {
      return res.status(400).json({
        message: "Exercises must be an array."
      });
    }

    const workout = await Workout.findOneAndUpdate(
      {
        _id: req.params.id,
        user: getUserId(req)
      },
      updates,
      {
        new: true,
        runValidators: true
      }
    );

    if (!workout) {
      return res.status(404).json({
        message: "Workout not found."
      });
    }

    res.json(formatWorkout(workout));
  } catch (error) {
    sendError(res, error);
  }
};

exports.deleteWorkout = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        message: "Invalid workout ID."
      });
    }

    const workout = await Workout.findOneAndDelete({
      _id: req.params.id,
      user: getUserId(req)
    });

    if (!workout) {
      return res.status(404).json({
        message: "Workout not found."
      });
    }

    res.json({
      message: "Workout deleted successfully."
    });
  } catch (error) {
    sendError(res, error);
  }
};

/* WORKOUT HISTORY AND XP */

exports.getWorkoutHistory = async (req, res) => {
  try {
    const history = await WorkoutSession.find({
      user: getUserId(req)
    }).sort({ completedAt: -1 });

    res.json(history);
  } catch (error) {
    sendError(res, error);
  }
};

exports.createWorkoutSession = async (req, res) => {
  try {
    const userId = getUserId(req);

    const {
      workoutId,
      workoutName,
      duration,
      durationSeconds,
      totalExercises,
      completedExercises,
      completionRate,
      caloriesBurned,
      exercises
    } = req.body;

    if (!workoutName || !workoutName.trim()) {
      return res.status(400).json({
        message: "Workout name is required."
      });
    }

    if (exercises !== undefined && !Array.isArray(exercises)) {
      return res.status(400).json({
        message: "Exercises must be an array."
      });
    }

    let ownedWorkout = null;

    if (workoutId) {
      if (!mongoose.isValidObjectId(workoutId)) {
        return res.status(400).json({
          message: "Invalid workout ID."
        });
      }

      ownedWorkout = await Workout.findOne({
        _id: workoutId,
        user: userId
      });

      if (!ownedWorkout) {
        return res.status(404).json({
          message: "Workout not found."
        });
      }
    }

    const sessionDuration = Math.max(
      0,
      Number(
        durationSeconds !== undefined
          ? durationSeconds
          : duration
      ) || 0
    );

    const sessionExercises = Array.isArray(exercises)
      ? exercises
      : [];

    const calculatedTotal = sessionExercises.length;

    const calculatedCompleted = sessionExercises.filter(
      (exercise) => exercise.completed === true
    ).length;

    const total = totalExercises !== undefined
      ? Math.max(0, Number(totalExercises) || 0)
      : calculatedTotal;

    const completed = completedExercises !== undefined
      ? Math.max(0, Number(completedExercises) || 0)
      : calculatedCompleted;

    const safeCompleted = Math.min(completed, total);

    const calculatedRate = total > 0
      ? Math.round((safeCompleted / total) * 100)
      : 0;

    const safeCompletionRate = completionRate !== undefined
      ? Math.max(0, Math.min(100, Number(completionRate) || 0))
      : calculatedRate;

    const session = await WorkoutSession.create({
      user: userId,
      workoutId: ownedWorkout ? ownedWorkout._id : null,
      workoutName: workoutName.trim(),
      duration: sessionDuration,
      durationSeconds: sessionDuration,
      totalExercises: total,
      completedExercises: safeCompleted,
      completionRate: safeCompletionRate,
      caloriesBurned: Math.max(0, Number(caloriesBurned) || 0),
      exercises: sessionExercises
    });

    let xpResult = null;

    const fullyCompleted =
      total > 0 && safeCompleted >= total;

    if (ownedWorkout && fullyCompleted) {
      xpResult = await awardActivityXP({
        userId,
        amount: 25,
        reason: "Completed a workout",
        referenceId: session._id.toString(),
        idempotencyKey: `workout-session:${session._id}`
      });
    }

    await updateProgression(userId);

    res.status(201).json({
      ...session.toObject(),
      xpReward: xpResult?.awarded ? 25 : 0,
      totalXP: xpResult?.totalXP
    });
  } catch (error) {
    sendError(res, error);
  }
};

/* FOOD DIARY AND XP */

exports.getFoodLogs = async (req, res) => {
  try {
    const filter = {
      user: getUserId(req)
    };

    if (req.query.date) {
      filter.date = req.query.date;
    }

    const logs = await FoodLog.find(filter).sort({
      loggedAt: 1
    });

    res.json(logs);
  } catch (error) {
    sendError(res, error);
  }
};

exports.createFoodLog = async (req, res) => {
  try {
    const {
      foodId,
      name,
      category,
      serving,
      meal,
      servings,
      calories,
      protein,
      carbs,
      fat,
      date
    } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({
        message: "Food name is required."
      });
    }

    const validMeals = [
      "Breakfast",
      "Lunch",
      "Dinner",
      "Snacks"
    ];

    const selectedMeal = validMeals.includes(meal)
      ? meal
      : "Breakfast";

    const logDate = date || new Date().toISOString().slice(0, 10);

    if (!/^\d{4}-\d{2}-\d{2}$/.test(logDate)) {
      return res.status(400).json({
        message: "Invalid food diary date."
      });
    }

    const log = await FoodLog.create({
      user: getUserId(req),
      foodId: foodId || "",
      name: name.trim(),
      category: category || "",
      serving: serving || "",
      meal: selectedMeal,
      servings: Math.max(0.01, Number(servings) || 1),
      calories: Math.max(0, Number(calories) || 0),
      protein: Math.max(0, Number(protein) || 0),
      carbs: Math.max(0, Number(carbs) || 0),
      fat: Math.max(0, Number(fat) || 0),
      date: logDate
    });

    const serverDate = new Date().toISOString().slice(0, 10);

    let xpResult = null;

    if (logDate === serverDate) {
      xpResult = await awardActivityXP({
        userId: getUserId(req),
        amount: 5,
        reason: "First food diary entry of the day",
        referenceId: log._id.toString(),
        idempotencyKey: `food-diary:${serverDate}`
      });
    }

    await updateProgression(getUserId(req));

    res.status(201).json({
      ...log.toObject(),
      logId: log._id.toString(),
      xpReward: xpResult?.awarded ? 5 : 0,
      totalXP: xpResult?.totalXP
    });
  } catch (error) {
    sendError(res, error);
  }
};

exports.deleteFoodLog = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        message: "Invalid food log ID."
      });
    }

    const log = await FoodLog.findOneAndDelete({
      _id: req.params.id,
      user: getUserId(req)
    });

    if (!log) {
      return res.status(404).json({
        message: "Food log not found."
      });
    }

    res.json({
      message: "Food log deleted successfully."
    });
  } catch (error) {
    sendError(res, error);
  }
};

/* TRAINING PLAN */

exports.getTrainingPlan = async (req, res) => {
  try {
    const trainingPlan = await TrainingPlan.findOne({
      user: getUserId(req)
    });

    res.json({
      plan: trainingPlan ? trainingPlan.plan : {}
    });
  } catch (error) {
    sendError(res, error);
  }
};

exports.saveTrainingPlan = async (req, res) => {
  try {
    if (
      !req.body.plan ||
      typeof req.body.plan !== "object" ||
      Array.isArray(req.body.plan)
    ) {
      return res.status(400).json({
        message: "A valid weekly training plan is required."
      });
    }

    const trainingPlan = await TrainingPlan.findOneAndUpdate(
      {
        user: getUserId(req)
      },
      {
        user: getUserId(req),
        plan: req.body.plan
      },
      {
        new: true,
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true
      }
    );

    res.json({
      message: "Training plan saved successfully.",
      plan: trainingPlan.plan
    });
  } catch (error) {
    sendError(res, error);
  }
};

/* MEAL PLAN */

exports.getMealPlan = async (req, res) => {
  try {
    const mealPlan = await MealPlan.findOne({
      user: getUserId(req)
    });

    res.json({
      plan: mealPlan ? mealPlan.plan : {}
    });
  } catch (error) {
    sendError(res, error);
  }
};

exports.saveMealPlan = async (req, res) => {
  try {
    if (
      !req.body.plan ||
      typeof req.body.plan !== "object" ||
      Array.isArray(req.body.plan)
    ) {
      return res.status(400).json({
        message: "A valid meal plan is required."
      });
    }

    const mealPlan = await MealPlan.findOneAndUpdate(
      {
        user: getUserId(req)
      },
      {
        user: getUserId(req),
        plan: req.body.plan
      },
      {
        new: true,
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true
      }
    );

    res.json({
      message: "Meal plan saved successfully.",
      plan: mealPlan.plan
    });
  } catch (error) {
    sendError(res, error);
  }
};

/* LOG PLANNED MEALS */

exports.logPlannedMeals = async (req, res) => {
  try {
    const userId = getUserId(req);
    const logDate = req.body.date || new Date().toISOString().slice(0, 10);

    if (!/^\d{4}-\d{2}-\d{2}$/.test(logDate)) {
      return res.status(400).json({
        message: "Invalid food diary date."
      });
    }

    const mealPlan = await MealPlan.findOne({
      user: userId
    });

    if (!mealPlan || !mealPlan.plan) {
      return res.status(404).json({
        message: "No saved meal plan was found."
      });
    }

    const validMeals = [
      "Breakfast",
      "Lunch",
      "Dinner",
      "Snacks"
    ];

    const operations = [];

    validMeals.forEach((mealName) => {
      const foods = mealPlan.plan[mealName];

      if (!Array.isArray(foods)) return;

      foods.forEach((food) => {
        if (!food.name || !food.planId) return;

        const servings = Math.max(
          0.01,
          Number(food.servings) || 1
        );

        const plannedLogId = `${logDate}:${food.planId}`;

        operations.push({
          updateOne: {
            filter: {
              user: userId,
              plannedLogId
            },
            update: {
              $setOnInsert: {
                user: userId,
                foodId: food.foodId || "",
                name: food.name,
                category: food.category || "",
                serving: food.serving || "",
                meal: mealName,
                servings,
                calories: Math.max(0, Number(food.calories) || 0),
                protein: Math.max(0, Number(food.protein) || 0),
                carbs: Math.max(0, Number(food.carbs) || 0),
                fat: Math.max(0, Number(food.fat) || 0),
                date: logDate,
                plannedLogId
              }
            },
            upsert: true
          }
        });
      });
    });

    if (operations.length === 0) {
      return res.status(400).json({
        message: "Your saved meal plan does not contain any foods."
      });
    }

    const result = await FoodLog.bulkWrite(operations, {
      ordered: false
    });

    await updateProgression(userId);

    const createdCount = result.upsertedCount || 0;
    const alreadyLoggedCount = operations.length - createdCount;

    res.json({
      message:
        createdCount > 0
          ? `${createdCount} planned food entries added to your Food Diary.`
          : "These planned meals have already been logged for this date.",
      createdCount,
      alreadyLoggedCount,
      date: logDate
    });
  } catch (error) {
    sendError(res, error);
  }
};
