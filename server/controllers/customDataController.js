
const mongoose = require("mongoose");

const CustomFood = require("../models/CustomFood");
const CustomExercise = require("../models/CustomExercise");
const FitnessGoal = require("../models/FitnessGoal");

const {
  analyzeFood,
  analyzeExercise,
  analyzeFitnessGoal
} = require("../services/aiService");

const { awardXP } = require("../services/xpService");

const {
  getUserAchievementProgress
} = require("../services/achievementService");

const getUserId = (req) => req.user._id;

const handleError = (res, error) => {
  console.error(error);

  if (error.name === "ValidationError") {
    return res.status(400).json({
      success: false,
      message: error.message
    });
  }

  if (error.name === "CastError") {
    return res.status(400).json({
      success: false,
      message: "Invalid data provided."
    });
  }

  return res.status(500).json({
    success: false,
    message: error.message || "Something went wrong."
  });
};

const pickFields = (body, fields) => {
  const result = {};

  fields.forEach((field) => {
    if (body[field] !== undefined) {
      result[field] = body[field];
    }
  });

  return result;
};

const awardGoalXP = async (userId, goal) => {
  try {
    const reward = await awardXP({
      userId,
      amount: 50,
      reason: `Completed fitness goal: ${goal.title}`,
      referenceId: goal._id.toString(),
      idempotencyKey: `fitness-goal:${goal._id}`
    });

    return reward;
  } catch (error) {
    console.error("Fitness goal XP reward failed:", error);
    return null;
  }
};

const refreshAchievements = async (userId) => {
  try {
    await getUserAchievementProgress(userId);
  } catch (error) {
    console.error("Achievement progress update failed:", error);
  }
};

const foodFields = [
  "name",
  "description",
  "category",
  "servingSize",
  "servingUnit",
  "calories",
  "protein",
  "carbohydrates",
  "fat"
];

const exerciseFields = [
  "name",
  "description",
  "category",
  "equipment",
  "muscleGroups",
  "difficulty",
  "defaultSets",
  "defaultReps",
  "defaultDuration",
  "estimatedCaloriesPerMinute"
];

const goalFields = [
  "title",
  "description",
  "category",
  "startingValue",
  "targetValue",
  "currentValue",
  "unit",
  "targetDate",
  "status"
];

const createFood = async (req, res) => {
  try {
    const values = pickFields(req.body, foodFields);

    if (!values.name?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Food name is required."
      });
    }

    const food = await CustomFood.create({
      ...values,
      user: getUserId(req),
      source: "manual",
      verified: false
    });

    return res.status(201).json({
      success: true,
      data: food
    });
  } catch (error) {
    return handleError(res, error);
  }
};

const getFoods = async (req, res) => {
  try {
    const foods = await CustomFood.find({
      user: getUserId(req)
    }).sort({ createdAt: -1 });

    return res.json({
      success: true,
      count: foods.length,
      data: foods
    });
  } catch (error) {
    return handleError(res, error);
  }
};

const updateFood = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid food ID."
      });
    }

    const values = pickFields(req.body, foodFields);

    const food = await CustomFood.findOneAndUpdate(
      {
        _id: req.params.id,
        user: getUserId(req)
      },
      values,
      {
        new: true,
        runValidators: true
      }
    );

    if (!food) {
      return res.status(404).json({
        success: false,
        message: "Food not found."
      });
    }

    return res.json({
      success: true,
      data: food
    });
  } catch (error) {
    return handleError(res, error);
  }
};

const deleteFood = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid food ID."
      });
    }

    const food = await CustomFood.findOneAndDelete({
      _id: req.params.id,
      user: getUserId(req)
    });

    if (!food) {
      return res.status(404).json({
        success: false,
        message: "Food not found."
      });
    }

    return res.json({
      success: true,
      message: "Food deleted successfully."
    });
  } catch (error) {
    return handleError(res, error);
  }
};

const suggestFoodWithAI = async (req, res) => {
  try {
    const { name, description, servingSize, servingUnit } = req.body;

    if (!name && !description) {
      return res.status(400).json({
        success: false,
        message: "Enter a food name or description."
      });
    }

    const result = await analyzeFood({
      name,
      description,
      servingSize,
      servingUnit
    });

    return res.json({
      success: true,
      saved: false,
      message: "AI analysis completed. Review the estimates before saving.",
      data: result
    });
  } catch (error) {
    return handleError(res, error);
  }
};

const createExercise = async (req, res) => {
  try {
    const values = pickFields(req.body, exerciseFields);

    if (!values.name?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Exercise name is required."
      });
    }

    const exercise = await CustomExercise.create({
      ...values,
      user: getUserId(req),
      source: "manual"
    });

    return res.status(201).json({
      success: true,
      data: exercise
    });
  } catch (error) {
    return handleError(res, error);
  }
};

const getExercises = async (req, res) => {
  try {
    const exercises = await CustomExercise.find({
      user: getUserId(req)
    }).sort({ createdAt: -1 });

    return res.json({
      success: true,
      count: exercises.length,
      data: exercises
    });
  } catch (error) {
    return handleError(res, error);
  }
};

const updateExercise = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid exercise ID."
      });
    }

    const values = pickFields(req.body, exerciseFields);

    const exercise = await CustomExercise.findOneAndUpdate(
      {
        _id: req.params.id,
        user: getUserId(req)
      },
      values,
      {
        new: true,
        runValidators: true
      }
    );

    if (!exercise) {
      return res.status(404).json({
        success: false,
        message: "Exercise not found."
      });
    }

    return res.json({
      success: true,
      data: exercise
    });
  } catch (error) {
    return handleError(res, error);
  }
};

const deleteExercise = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid exercise ID."
      });
    }

    const exercise = await CustomExercise.findOneAndDelete({
      _id: req.params.id,
      user: getUserId(req)
    });

    if (!exercise) {
      return res.status(404).json({
        success: false,
        message: "Exercise not found."
      });
    }

    return res.json({
      success: true,
      message: "Exercise deleted successfully."
    });
  } catch (error) {
    return handleError(res, error);
  }
};

const suggestExerciseWithAI = async (req, res) => {
  try {
    const { name, description, equipment, category } = req.body;

    if (!name && !description) {
      return res.status(400).json({
        success: false,
        message: "Enter an exercise name or description."
      });
    }

    const result = await analyzeExercise({
      name,
      description,
      equipment,
      category
    });

    return res.json({
      success: true,
      saved: false,
      message: "AI suggestions are ready for review.",
      data: result
    });
  } catch (error) {
    return handleError(res, error);
  }
};

const createGoal = async (req, res) => {
  try {
    const values = pickFields(req.body, goalFields);

    if (!values.title?.trim() || values.targetValue === undefined) {
      return res.status(400).json({
        success: false,
        message: "Goal title and target value are required."
      });
    }

    const goal = await FitnessGoal.create({
      ...values,
      user: getUserId(req)
    });

    let xpReward = null;

    if (goal.status === "completed") {
      xpReward = await awardGoalXP(getUserId(req), goal);
    }

    await refreshAchievements(getUserId(req));

    return res.status(201).json({
      success: true,
      data: goal,
      xpReward: xpReward?.awarded ? 50 : 0,
      totalXP: xpReward?.totalXP
    });
  } catch (error) {
    return handleError(res, error);
  }
};

const getGoals = async (req, res) => {
  try {
    const goals = await FitnessGoal.find({
      user: getUserId(req)
    }).sort({ createdAt: -1 });

    return res.json({
      success: true,
      count: goals.length,
      data: goals
    });
  } catch (error) {
    return handleError(res, error);
  }
};

const updateGoal = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid goal ID."
      });
    }

    const values = pickFields(req.body, goalFields);

    const existingGoal = await FitnessGoal.findOne({
      _id: req.params.id,
      user: getUserId(req)
    });

    if (!existingGoal) {
      return res.status(404).json({
        success: false,
        message: "Goal not found."
      });
    }

    const wasCompleted = existingGoal.status === "completed";

    const goal = await FitnessGoal.findOneAndUpdate(
      {
        _id: req.params.id,
        user: getUserId(req)
      },
      values,
      {
        new: true,
        runValidators: true
      }
    );

    let xpReward = null;

    if (!wasCompleted && goal.status === "completed") {
      xpReward = await awardGoalXP(getUserId(req), goal);
    }

    await refreshAchievements(getUserId(req));

    return res.json({
      success: true,
      data: goal,
      xpReward: xpReward?.awarded ? 50 : 0,
      totalXP: xpReward?.totalXP
    });
  } catch (error) {
    return handleError(res, error);
  }
};

const deleteGoal = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid goal ID."
      });
    }

    const goal = await FitnessGoal.findOneAndDelete({
      _id: req.params.id,
      user: getUserId(req)
    });

    if (!goal) {
      return res.status(404).json({
        success: false,
        message: "Goal not found."
      });
    }

    return res.json({
      success: true,
      message: "Goal deleted successfully."
    });
  } catch (error) {
    return handleError(res, error);
  }
};

const suggestGoalWithAI = async (req, res) => {
  try {
    const {
      title,
      description,
      category,
      startingValue,
      targetValue,
      unit,
      targetDate
    } = req.body;

    if (!title && !description) {
      return res.status(400).json({
        success: false,
        message: "Enter a goal title or description."
      });
    }

    const result = await analyzeFitnessGoal({
      title,
      description,
      category,
      startingValue,
      targetValue,
      unit,
      targetDate
    });

    return res.json({
      success: true,
      saved: false,
      message: "AI goal suggestions are ready for review.",
      data: result
    });
  } catch (error) {
    return handleError(res, error);
  }
};

module.exports = {
  createFood,
  getFoods,
  updateFood,
  deleteFood,
  suggestFoodWithAI,
  createExercise,
  getExercises,
  updateExercise,
  deleteExercise,
  suggestExerciseWithAI,
  createGoal,
  getGoals,
  updateGoal,
  deleteGoal,
  suggestGoalWithAI
};
