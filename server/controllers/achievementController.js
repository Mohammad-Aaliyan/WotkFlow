
const User = require("../models/User");
const UserAchievement = require("../models/UserAchievement");
const { getUserAchievementProgress } = require("../services/achievementService");
const { getLevelProgress } = require("../services/xpService");

exports.getAchievements = async (req, res) => {
  try {
    const userId = req.user._id;

    const [achievements, user] = await Promise.all([
      getUserAchievementProgress(userId),
      User.findById(userId).select("xp level")
    ]);

    if (!user) {
      return res.status(404).json({
        message: "User not found."
      });
    }

    const unlocked = achievements.filter((item) => item.unlocked);
    const locked = achievements.filter((item) => !item.unlocked);

    const totalXP = Number(user.xp) || 0;
    const levelProgress = getLevelProgress(totalXP);

    res.json({
      summary: {
        total: achievements.length,
        unlocked: unlocked.length,
        locked: locked.length,
        totalXP,
        level: levelProgress.level,
        currentLevelXP: levelProgress.currentLevelXP,
        nextLevelXP: levelProgress.nextLevelXP,
        xpRemaining: levelProgress.xpRemaining,
        levelProgress: levelProgress.progress
      },
      achievements
    });
  } catch (error) {
    console.error("Get achievements error:", error);

    res.status(500).json({
      message: "Unable to load achievements."
    });
  }
};

exports.getXPHistory = async (req, res) => {
  try {
    const XpTransaction = require("../models/XpTransaction");

    const transactions = await XpTransaction.find({
      user: req.user._id
    })
      .sort({ createdAt: -1 })
      .limit(50)
      .select("amount reason referenceId createdAt");

    res.json({ transactions });
  } catch (error) {
    console.error("XP history error:", error);

    res.status(500).json({
      message: "Unable to load XP history."
    });
  }
};
