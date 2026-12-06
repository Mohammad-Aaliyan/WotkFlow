
const User = require("../models/User");
const Workout = require("../models/Workout");
const WorkoutSession = require("../models/WorkoutSession");
const CustomFood = require("../models/CustomFood");
const FoodLog = require("../models/FoodLog");
const Scan = require("../models/Scan");
const Achievement = require("../models/Achievement");

const getAdminAnalytics = async (req, res) => {
  try {
    const now = new Date();
    const sixMonthsAgo = new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 5, 1)
    );

    const [
      totalUsers,
      activeUsers,
      disabledUsers,
      totalWorkouts,
      totalWorkoutSessions,
      totalCustomFoods,
      totalFoodLogs,
      totalScans,
      totalAchievements,
      registrations
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ isActive: true }),
      User.countDocuments({ isActive: false }),
      Workout.countDocuments(),
      WorkoutSession.countDocuments(),
      CustomFood.countDocuments(),
      FoodLog.countDocuments(),
      Scan.countDocuments(),
      Achievement.countDocuments(),
      User.aggregate([
        {
          $match: {
            createdAt: { $gte: sixMonthsAgo }
          }
        },
        {
          $group: {
            _id: {
              year: { $year: "$createdAt" },
              month: { $month: "$createdAt" }
            },
            count: { $sum: 1 }
          }
        },
        {
          $sort: {
            "_id.year": 1,
            "_id.month": 1
          }
        }
      ])
    ]);

    const monthlyRegistrations = [];

    for (let i = 0; i < 6; i++) {
      const date = new Date(
        Date.UTC(
          sixMonthsAgo.getUTCFullYear(),
          sixMonthsAgo.getUTCMonth() + i,
          1
        )
      );

      const year = date.getUTCFullYear();
      const month = date.getUTCMonth() + 1;

      const entry = registrations.find(
        (item) => item._id.year === year && item._id.month === month
      );

      monthlyRegistrations.push({
        month: date.toLocaleString("en-US", {
          month: "short",
          timeZone: "UTC"
        }),
        count: entry ? entry.count : 0
      });
    }

    return res.status(200).json({
      success: true,
      analytics: {
        users: {
          total: totalUsers,
          active: activeUsers,
          disabled: disabledUsers,
          monthlyRegistrations
        },
        workouts: {
          libraryItems: totalWorkouts,
          completedSessions: totalWorkoutSessions
        },
        nutrition: {
          customFoods: totalCustomFoods,
          foodLogs: totalFoodLogs
        },
        scans: {
          total: totalScans
        },
        achievements: {
          total: totalAchievements
        }
      }
    });
  } catch (error) {
    console.error("Admin analytics error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to load analytics"
    });
  }
};

module.exports = { getAdminAnalytics };
