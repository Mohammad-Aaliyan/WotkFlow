
const mongoose = require("mongoose");

const User = require("../models/User");
const Workout = require("../models/Workout");
const WorkoutSession = require("../models/WorkoutSession");
const CustomExercise = require("../models/CustomExercise");
const CustomFood = require("../models/CustomFood");
const FoodLog = require("../models/FoodLog");
const MealPlan = require("../models/MealPlan");
const Scan = require("../models/Scan");
const Achievement = require("../models/Achievement");
const Notification = require("../models/Notification");

const getAdminDashboard = async (req, res) => {
  try {
    const [
      totalUsers,
      activeUsers,
      inactiveUsers,
      adminUsers,
      totalWorkouts,
      totalWorkoutSessions,
      totalExercises,
      totalFoods,
      totalFoodLogs,
      totalMealPlans,
      totalScans,
      totalAchievements,
      totalNotifications,
      recentUsers
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ isActive: true }),
      User.countDocuments({ isActive: false }),
      User.countDocuments({ role: "admin" }),
      Workout.countDocuments(),
      WorkoutSession.countDocuments(),
      CustomExercise.countDocuments(),
      CustomFood.countDocuments(),
      FoodLog.countDocuments(),
      MealPlan.countDocuments(),
      Scan.countDocuments(),
      Achievement.countDocuments(),
      Notification.countDocuments(),
      User.find()
        .select("name username email role isActive createdAt")
        .sort({ createdAt: -1 })
        .limit(6)
        .lean()
    ]);

    return res.status(200).json({
      success: true,
      stats: {
        users: {
          total: totalUsers,
          active: activeUsers,
          inactive: inactiveUsers,
          admins: adminUsers
        },
        workouts: totalWorkouts,
        workoutSessions: totalWorkoutSessions,
        exercises: totalExercises,
        foods: totalFoods,
        foodLogs: totalFoodLogs,
        mealPlans: totalMealPlans,
        scans: totalScans,
        achievements: totalAchievements,
        notifications: totalNotifications
      },
      recentUsers
    });
  } catch (error) {
    console.error("Admin dashboard error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to load admin dashboard statistics."
    });
  }
};

const getUsers = async (req, res) => {
  try {
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(
      Math.max(parseInt(req.query.limit, 10) || 10, 1),
      100
    );

    const search = (req.query.search || "").trim();
    const role = req.query.role;
    const status = req.query.status;
    const fitnessLevel = req.query.fitnessLevel;

    const filter = {};

    if (search) {
      const escapedSearch = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

      filter.$or = [
        { name: { $regex: escapedSearch, $options: "i" } },
        { username: { $regex: escapedSearch, $options: "i" } },
        { email: { $regex: escapedSearch, $options: "i" } }
      ];
    }

    if (["user", "admin"].includes(role)) {
      filter.role = role;
    }

    if (status === "active") {
      filter.isActive = true;
    } else if (status === "inactive") {
      filter.isActive = false;
    }

    if (["beginner", "intermediate", "advanced"].includes(fitnessLevel)) {
      filter.fitnessLevel = fitnessLevel;
    }

    const [users, totalUsers] = await Promise.all([
      User.find(filter)
        .select("-password")
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      User.countDocuments(filter)
    ]);

    return res.status(200).json({
      success: true,
      users,
      pagination: {
        page,
        limit,
        totalUsers,
        totalPages: Math.ceil(totalUsers / limit)
      }
    });
  } catch (error) {
    console.error("Get users error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve users."
    });
  }
};

const getUserDetails = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID."
      });
    }

    const user = await User.findById(req.params.id)
      .select("-password")
      .lean();

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found."
      });
    }

    return res.status(200).json({
      success: true,
      user
    });
  } catch (error) {
    console.error("Get user details error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve user details."
    });
  }
};

const updateUserRole = async (req, res) => {
  try {
    const { role } = req.body;
    const userId = req.params.id;

    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID."
      });
    }

    if (!["user", "admin"].includes(role)) {
      return res.status(400).json({
        success: false,
        message: "Role must be either user or admin."
      });
    }

    if (userId === req.user._id.toString()) {
      return res.status(400).json({
        success: false,
        message: "You cannot change your own role."
      });
    }

    const user = await User.findByIdAndUpdate(
      userId,
      { role },
      { new: true, runValidators: true }
    ).select("-password");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found."
      });
    }

    return res.status(200).json({
      success: true,
      message: "User role updated successfully.",
      user
    });
  } catch (error) {
    console.error("Update user role error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update user role."
    });
  }
};

const updateUserStatus = async (req, res) => {
  try {
    const { isActive } = req.body;
    const userId = req.params.id;

    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID."
      });
    }

    if (typeof isActive !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "isActive must be true or false."
      });
    }

    if (userId === req.user._id.toString() && !isActive) {
      return res.status(400).json({
        success: false,
        message: "You cannot deactivate your own account."
      });
    }

    const user = await User.findByIdAndUpdate(
      userId,
      { isActive },
      { new: true, runValidators: true }
    ).select("-password");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found."
      });
    }

    return res.status(200).json({
      success: true,
      message: `User ${isActive ? "activated" : "deactivated"} successfully.`,
      user
    });
  } catch (error) {
    console.error("Update user status error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update account status."
    });
  }
};

module.exports = {
  getAdminDashboard,
  getUsers,
  getUserDetails,
  updateUserRole,
  updateUserStatus
};
