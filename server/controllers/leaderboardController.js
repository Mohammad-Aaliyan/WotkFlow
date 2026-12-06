const User = require("../models/User");
const XpTransaction = require("../models/XpTransaction");

const getPeriodStart = (period) => {
  const now = new Date();

  if (period === "weekly") {
    const start = new Date(now);
    start.setDate(start.getDate() - 7);
    return start;
  }

  if (period === "monthly") {
    return new Date(now.getFullYear(), now.getMonth(), 1);
  }

  return null;
};

const getLeaderboard = async (req, res) => {
  try {
    const period = ["all-time", "weekly", "monthly"].includes(req.query.period)
      ? req.query.period
      : "all-time";

    const users = await User.find({
      active: true,
      role: "user"
    })
      .select("name username avatar xp level")
      .lean();

    let xpMap = new Map();

    if (period === "all-time") {
      users.forEach((user) => {
        xpMap.set(String(user._id), Number(user.xp) || 0);
      });
    } else {
      const startDate = getPeriodStart(period);

      const transactions = await XpTransaction.aggregate([
        {
          $match: {
            createdAt: { $gte: startDate },
            amount: { $gt: 0 }
          }
        },
        {
          $group: {
            _id: "$user",
            totalXP: { $sum: "$amount" }
          }
        }
      ]);

      transactions.forEach((item) => {
        xpMap.set(String(item._id), Number(item.totalXP) || 0);
      });
    }

    const rankedUsers = users
      .map((user) => ({
        id: String(user._id),
        name: user.name || user.username || "Member",
        username: user.username || "",
        avatar: user.avatar || "",
        level: Number(user.level) || 1,
        xp: xpMap.get(String(user._id)) || 0
      }))
      .sort((a, b) => {
        if (b.xp !== a.xp) return b.xp - a.xp;
        return a.username.localeCompare(b.username);
      });

    let previousXP = null;
    let currentRank = 0;

    const ranked = rankedUsers.map((user, index) => {
      if (user.xp !== previousXP) {
        currentRank = index + 1;
        previousXP = user.xp;
      }

      return {
        ...user,
        rank: currentRank
      };
    });

    const currentUserId = String(req.user._id);
    const myEntry = ranked.find((user) => user.id === currentUserId) || null;

    res.json({
      success: true,
      period,
      totalMembers: ranked.length,
      leaderboard: ranked.slice(0, 100),
      currentUser: myEntry
        ? {
            ...myEntry,
            inTop100: myEntry.rank <= 100
          }
        : null
    });
  } catch (error) {
    console.error("Leaderboard error:", error);
    res.status(500).json({
      success: false,
      message: "Unable to load the leaderboard"
    });
  }
};

module.exports = {
  getLeaderboard
};