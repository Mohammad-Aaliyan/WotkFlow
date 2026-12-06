
const WorkoutSession = require("../models/WorkoutSession");
const FoodLog = require("../models/FoodLog");
const User = require("../models/User");

const getDateKey = (date) => {
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0")
  ].join("-");
};

const getMinutes = (session) => {
  if (Number(session.duration) > 0) {
    return Number(session.duration);
  }

  if (Number(session.durationSeconds) > 0) {
    return Number(session.durationSeconds) / 60;
  }

  return 0;
};

exports.getDashboard = async (req, res) => {
  try {
    const userId = req.user._id;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const weekStart = new Date(today);
    weekStart.setDate(weekStart.getDate() - 6);

    const todayKey = getDateKey(today);
    const startKey = getDateKey(weekStart);

    const [user, weeklySessions, todayFoodLogs, recentWorkouts] =
      await Promise.all([
        User.findById(userId).select("name xp level fitnessLevel"),

        WorkoutSession.find({
          user: userId,
          completedAt: {
            $gte: weekStart,
            $lt: tomorrow
          }
        }).sort({ completedAt: 1 }),

        FoodLog.find({
          user: userId,
          date: todayKey
        }).sort({ loggedAt: 1 }),

        WorkoutSession.find({
          user: userId
        })
          .sort({ completedAt: -1 })
          .limit(5)
          .select("workoutName duration durationSeconds caloriesBurned completedAt completionRate")
      ]);

    if (!user) {
      return res.status(404).json({
        message: "User not found."
      });
    }

    const activity = [];

    for (let i = 0; i < 7; i++) {
      const date = new Date(weekStart);
      date.setDate(weekStart.getDate() + i);

      activity.push({
        date: getDateKey(date),
        day: date.toLocaleDateString("en-US", {
          weekday: "short"
        }),
        workouts: 0,
        minutes: 0,
        caloriesBurned: 0
      });
    }

    const activityByDate = new Map(
      activity.map((item) => [item.date, item])
    );

    let totalMinutes = 0;
    let totalCaloriesBurned = 0;

    weeklySessions.forEach((session) => {
      if (!session.completedAt) return;

      const key = getDateKey(new Date(session.completedAt));
      const day = activityByDate.get(key);

      if (!day) return;

      const minutes = getMinutes(session);
      const calories = Number(session.caloriesBurned) || 0;

      day.workouts += 1;
      day.minutes += minutes;
      day.caloriesBurned += calories;

      totalMinutes += minutes;
      totalCaloriesBurned += calories;
    });

    const nutrition = todayFoodLogs.reduce(
      (totals, food) => {
        totals.calories += Number(food.calories) || 0;
        totals.protein += Number(food.protein) || 0;
        totals.carbs += Number(food.carbs) || 0;
        totals.fat += Number(food.fat) || 0;

        return totals;
      },
      {
        calories: 0,
        protein: 0,
        carbs: 0,
        fat: 0
      }
    );

    const todayWorkouts = weeklySessions.filter((session) => {
      if (!session.completedAt) return false;

      return getDateKey(new Date(session.completedAt)) === todayKey;
    });

    const xp = Number(user.xp) || 0;
    const level = Number(user.level) || 1;
    const xpInCurrentLevel = xp % 500;

    res.json({
      user: {
        name: user.name,
        fitnessLevel: user.fitnessLevel,
        xp,
        level,
        xpInCurrentLevel,
        xpToNextLevel: 500 - xpInCurrentLevel,
        xpProgress: (xpInCurrentLevel / 500) * 100
      },

      summary: {
        workouts: weeklySessions.length,
        activeMinutes: Math.round(totalMinutes),
        caloriesBurned: Math.round(totalCaloriesBurned),
        activeDays: activity.filter((day) => day.workouts > 0).length
      },

      today: {
        workouts: todayWorkouts.length,
        foodEntries: todayFoodLogs.length,
        nutrition: {
          calories: Math.round(nutrition.calories),
          protein: Math.round(nutrition.protein * 10) / 10,
          carbs: Math.round(nutrition.carbs * 10) / 10,
          fat: Math.round(nutrition.fat * 10) / 10
        }
      },

      activity,

      recentWorkouts: recentWorkouts.map((session) => ({
        id: session._id,
        name: session.workoutName,
        duration: Math.round(getMinutes(session)),
        caloriesBurned: Number(session.caloriesBurned) || 0,
        completionRate: Number(session.completionRate) || 0,
        completedAt: session.completedAt
      }))
    });
  } catch (error) {
    console.error("Dashboard error:", error);

    res.status(500).json({
      message: "Unable to load dashboard data."
    });
  }
};
