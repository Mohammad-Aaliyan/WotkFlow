
const Achievement = require("../models/Achievement");
const UserAchievement = require("../models/UserAchievement");
const WorkoutSession = require("../models/WorkoutSession");
const FoodLog = require("../models/FoodLog");
const FitnessGoal = require("../models/FitnessGoal");
const XpTransaction = require("../models/XpTransaction");
const { awardXP } = require("./xpService");

const achievementDefinitions = [
  {
    key: "first_workout",
    title: "First Steps",
    description: "Complete your first workout.",
    category: "workout",
    icon: "dumbbell",
    xpReward: 50,
    requirement: 1,
    metric: "workouts"
  },
  {
    key: "workout_five",
    title: "Finding Your Rhythm",
    description: "Complete 5 workouts.",
    category: "workout",
    icon: "activity",
    xpReward: 100,
    requirement: 5,
    metric: "workouts"
  },
  {
    key: "workout_twenty_five",
    title: "Training Regular",
    description: "Complete 25 workouts.",
    category: "workout",
    icon: "trophy",
    xpReward: 250,
    requirement: 25,
    metric: "workouts"
  },
  {
    key: "first_food_log",
    title: "Mindful Choices",
    description: "Record your first food entry.",
    category: "nutrition",
    icon: "apple",
    xpReward: 30,
    requirement: 1,
    metric: "foodLogs"
  },
  {
    key: "food_logs_ten",
    title: "Nutrition Tracker",
    description: "Record 10 food entries.",
    category: "nutrition",
    icon: "utensils",
    xpReward: 100,
    requirement: 10,
    metric: "foodLogs"
  },
  {
    key: "active_three_days",
    title: "Building Consistency",
    description: "Work out on 3 different days.",
    category: "consistency",
    icon: "calendar-check",
    xpReward: 100,
    requirement: 3,
    metric: "activeDays"
  },
  {
    key: "active_seven_days",
    title: "Weekly Commitment",
    description: "Work out on 7 different days.",
    category: "consistency",
    icon: "flame",
    xpReward: 200,
    requirement: 7,
    metric: "activeDays"
  },
  {
    key: "first_goal",
    title: "Goal Setter",
    description: "Complete your first fitness goal.",
    category: "goals",
    icon: "target",
    xpReward: 75,
    requirement: 1,
    metric: "completedGoals"
  },
  {
    key: "five_goals",
    title: "Goal Achiever",
    description: "Complete 5 fitness goals.",
    category: "goals",
    icon: "medal",
    xpReward: 200,
    requirement: 5,
    metric: "completedGoals"
  },
  {
    key: "xp_500",
    title: "Rising Star",
    description: "Earn 500 total XP.",
    category: "milestone",
    icon: "star",
    xpReward: 100,
    requirement: 500,
    metric: "totalXp"
  },
  {
    key: "xp_1000",
    title: "Dedicated Athlete",
    description: "Earn 1,000 total XP.",
    category: "milestone",
    icon: "award",
    xpReward: 200,
    requirement: 1000,
    metric: "totalXp"
  }
];

const syncAchievementDefinitions = async () => {
  for (const definition of achievementDefinitions) {
    await Achievement.findOneAndUpdate(
      { key: definition.key },
      { $set: definition },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
  }
};

const getUserAchievementProgress = async (userId) => {
  await syncAchievementDefinitions();

  const [
    workouts,
    foodLogs,
    completedGoals,
    xpTransactions,
    existingProgress
  ] = await Promise.all([
    WorkoutSession.find({ user: userId }).select("completedAt"),
    FoodLog.countDocuments({ user: userId }),
    FitnessGoal.countDocuments({
      user: userId,
      status: "completed"
    }),
    XpTransaction.aggregate([
      { $match: { user: userId } },
      { $group: { _id: null, total: { $sum: "$amount" } } }
    ]),
    UserAchievement.find({ user: userId })
  ]);

  const activeDays = new Set(
    workouts
      .filter((session) => session.completedAt)
      .map((session) => {
        const date = new Date(session.completedAt);
        return [
          date.getFullYear(),
          date.getMonth(),
          date.getDate()
        ].join("-");
      })
  ).size;

  const metrics = {
    workouts: workouts.length,
    foodLogs,
    activeDays,
    completedGoals,
    totalXp: xpTransactions[0]?.total || 0
  };

  const achievements = await Achievement.find({ active: true }).sort({
    category: 1,
    requirement: 1
  });

  const progressMap = new Map(
    existingProgress.map((item) => [
      String(item.achievement),
      item
    ])
  );

  const results = [];

  for (const achievement of achievements) {
    const currentValue = Number(metrics[achievement.metric]) || 0;
    const requirement = Number(achievement.requirement) || 1;
    const progress = Math.min(
      100,
      Math.round((currentValue / requirement) * 100)
    );

    let userAchievement = progressMap.get(String(achievement._id));

    if (!userAchievement) {
      userAchievement = await UserAchievement.create({
        user: userId,
        achievement: achievement._id,
        progress: currentValue,
        unlocked: false
      });
    } else if (!userAchievement.unlocked) {
      userAchievement.progress = currentValue;
      await userAchievement.save();
    }

    if (currentValue >= requirement && !userAchievement.unlocked) {
      const unlockedAt = new Date();

      userAchievement.unlocked = true;
      userAchievement.progress = currentValue;
      userAchievement.unlockedAt = unlockedAt;
      await userAchievement.save();

      await awardXP({
        userId,
        amount: achievement.xpReward,
        reason: `Achievement unlocked: ${achievement.title}`,
        referenceId: String(achievement._id),
        idempotencyKey: `achievement:${achievement.key}`
      });
    }

    results.push({
      id: achievement._id,
      key: achievement.key,
      title: achievement.title,
      description: achievement.description,
      category: achievement.category,
      icon: achievement.icon,
      xpReward: achievement.xpReward,
      requirement,
      currentValue,
      progress,
      unlocked: userAchievement.unlocked,
      unlockedAt: userAchievement.unlockedAt
    });
  }

  return results;
};

module.exports = {
  getUserAchievementProgress
};
