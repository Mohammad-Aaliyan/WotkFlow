
const WorkoutSession = require("../models/WorkoutSession");
const FoodLog = require("../models/FoodLog");
const FitnessGoal = require("../models/FitnessGoal");

const getDateKey = (date) => {
  const value = new Date(date);

  if (Number.isNaN(value.getTime())) return null;

  return [
    value.getFullYear(),
    String(value.getMonth() + 1).padStart(2, "0"),
    String(value.getDate()).padStart(2, "0")
  ].join("-");
};

const getStartDate = (period) => {
  const today = new Date();
  const start = new Date(today);

  if (period === "year") {
    start.setDate(1);
    start.setMonth(start.getMonth() - 11);
  } else if (period === "month") {
    start.setDate(start.getDate() - 29);
  } else {
    start.setDate(start.getDate() - 6);
  }

  start.setHours(0, 0, 0, 0);
  return start;
};

const getSessionDate = (session) =>
  session.completedAt || session.createdAt;

const getSessionMinutes = (session) => {
  if (Number(session.durationSeconds) > 0) {
    return Number(session.durationSeconds) / 60;
  }

  if (Number(session.duration) > 0) {
    return Number(session.duration);
  }

  return 0;
};

exports.getAnalytics = async (req, res) => {
  try {
    const userId = req.user._id;
    const period = ["week", "month", "year"].includes(req.query.period)
      ? req.query.period
      : "week";

    const startDate = getStartDate(period);
    const endDate = new Date();
    endDate.setHours(23, 59, 59, 999);

    const [sessions, foodLogs, goals] = await Promise.all([
      WorkoutSession.find({
        user: userId,
        completedAt: { $gte: startDate, $lte: endDate }
      }).sort({ completedAt: 1 }),

      FoodLog.find({
        user: userId,
        date: {
          $gte: getDateKey(startDate),
          $lte: getDateKey(endDate)
        }
      }).sort({ date: 1 }),

      FitnessGoal.find({ user: userId }).sort({ createdAt: -1 })
    ]);

    const dailyData = {};
    const categoryTotals = {};

    const bucketCount = period === "year" ? 12 : period === "month" ? 30 : 7;

    for (let i = 0; i < bucketCount; i++) {
      const date = new Date(startDate);

      if (period === "year") {
        date.setMonth(startDate.getMonth() + i);
      } else {
        date.setDate(startDate.getDate() + i);
      }

      const key = period === "year"
        ? `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`
        : getDateKey(date);

      dailyData[key] = {
        date: key,
        label: period === "year"
          ? date.toLocaleDateString("en", { month: "short" })
          : date.toLocaleDateString("en", { day: "numeric", month: "short" }),
        workouts: 0,
        minutes: 0,
        caloriesBurned: 0,
        foodCalories: 0,
        protein: 0,
        carbs: 0,
        fat: 0
      };
    }

    let totalMinutes = 0;
    let totalCaloriesBurned = 0;
    let totalCompletedExercises = 0;
    let totalExercises = 0;
    let completionTotal = 0;

    sessions.forEach((session) => {
      const sessionDate = getSessionDate(session);
      if (!sessionDate) return;

      const key = period === "year"
        ? `${new Date(sessionDate).getFullYear()}-${String(new Date(sessionDate).getMonth() + 1).padStart(2, "0")}`
        : getDateKey(sessionDate);

      const bucket = dailyData[key];
      if (!bucket) return;

      const minutes = getSessionMinutes(session);
      const burned = Number(session.caloriesBurned) || 0;

      bucket.workouts += 1;
      bucket.minutes += minutes;
      bucket.caloriesBurned += burned;

      totalMinutes += minutes;
      totalCaloriesBurned += burned;

      const exercises = Array.isArray(session.exercises) ? session.exercises : [];
      const completed = Number(session.completedExercises) || 0;
      const total = Number(session.totalExercises) || exercises.length;

      totalCompletedExercises += completed;
      totalExercises += total;

      if (Number.isFinite(Number(session.completionRate))) {
        completionTotal += Number(session.completionRate);
      }

      const category = session.category || session.workoutName || "Other";
      categoryTotals[category] = (categoryTotals[category] || 0) + 1;
    });

    let totalFoodCalories = 0;
    let totalProtein = 0;
    let totalCarbs = 0;
    let totalFat = 0;

    foodLogs.forEach((food) => {
      const rawDate = food.date || food.loggedAt;
      if (!rawDate) return;

      const date = new Date(rawDate);
      if (Number.isNaN(date.getTime())) return;

      const key = period === "year"
        ? `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`
        : getDateKey(date);

      const bucket = dailyData[key];
      if (!bucket) return;

      const calories = Number(food.calories) || 0;
      const protein = Number(food.protein) || 0;
      const carbs = Number(food.carbs) || 0;
      const fat = Number(food.fat) || 0;

      bucket.foodCalories += calories;
      bucket.protein += protein;
      bucket.carbs += carbs;
      bucket.fat += fat;

      totalFoodCalories += calories;
      totalProtein += protein;
      totalCarbs += carbs;
      totalFat += fat;
    });

    const activity = Object.values(dailyData);
    const activeDays = activity.filter((day) => day.workouts > 0).length;

    const averageCompletion = sessions.length
      ? Math.round(
          sessions.reduce((sum, session) => {
            const rate = Number(session.completionRate);
            return sum + (Number.isFinite(rate) ? rate : 0);
          }, 0) / sessions.length
        )
      : 0;

    const completedGoals = goals.filter(
      (goal) => goal.status === "completed"
    ).length;

    const goalProgress = goals.map((goal) => {
      const target = Number(goal.targetValue) || 0;
      const current = Number(goal.currentValue) || 0;

      return {
        id: goal._id,
        title: goal.title,
        category: goal.category,
        currentValue: current,
        targetValue: target,
        unit: goal.unit || "",
        status: goal.status,
        progress: target > 0
          ? Math.min(100, Math.max(0, Math.round((current / target) * 100)))
          : 0,
        targetDate: goal.targetDate
      };
    });

    res.json({
      period,
      summary: {
        totalWorkouts: sessions.length,
        totalMinutes: Math.round(totalMinutes),
        totalCaloriesBurned: Math.round(totalCaloriesBurned),
        averageCompletion,
        activeDays,
        totalFoodCalories: Math.round(totalFoodCalories),
        averageDailyFoodCalories: activity.length
          ? Math.round(totalFoodCalories / activity.length)
          : 0,
        protein: Math.round(totalProtein),
        carbs: Math.round(totalCarbs),
        fat: Math.round(totalFat),
        completedExercises: totalCompletedExercises,
        totalExercises,
        totalGoals: goals.length,
        completedGoals
      },
      activity,
      workoutCategories: Object.entries(categoryTotals).map(
        ([name, count]) => ({ name, count })
      ),
      goals: goalProgress
    });
  } catch (error) {
    console.error("Analytics error:", error);
    res.status(500).json({
      message: "Unable to load analytics.",
      error: error.message
    });
  }
};
