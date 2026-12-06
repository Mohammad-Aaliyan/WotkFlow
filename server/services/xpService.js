
const User = require("../models/User");
const XpTransaction = require("../models/XpTransaction");

const XP_PER_LEVEL = 500;

const getLevelFromXP = (xp) => {
  return Math.floor(Math.max(0, xp) / XP_PER_LEVEL) + 1;
};

const getLevelProgress = (xp) => {
  const safeXP = Math.max(0, Number(xp) || 0);
  const currentLevelXP = safeXP % XP_PER_LEVEL;

  return {
    level: getLevelFromXP(safeXP),
    totalXP: safeXP,
    currentLevelXP,
    nextLevelXP: XP_PER_LEVEL,
    xpRemaining: XP_PER_LEVEL - currentLevelXP,
    progress: (currentLevelXP / XP_PER_LEVEL) * 100
  };
};

const awardXP = async ({
  userId,
  amount,
  reason,
  referenceId = "",
  idempotencyKey
}) => {
  if (!userId || !idempotencyKey) {
    throw new Error("User ID and idempotency key are required.");
  }

  const xpAmount = Math.floor(Number(amount));

  if (!Number.isFinite(xpAmount) || xpAmount <= 0) {
    throw new Error("XP amount must be a positive number.");
  }

  try {
    const transaction = await XpTransaction.create({
      user: userId,
      amount: xpAmount,
      reason,
      referenceId: String(referenceId || ""),
      idempotencyKey
    });

    const user = await User.findByIdAndUpdate(
      userId,
      { $inc: { xp: xpAmount } },
      { new: true }
    ).select("xp level");

    if (!user) {
      await XpTransaction.findByIdAndDelete(transaction._id);
      throw new Error("User not found.");
    }

    const level = getLevelFromXP(user.xp);

    if (user.level !== level) {
      user.level = level;
      await user.save();
    }

    return {
      awarded: true,
      amount: xpAmount,
      totalXP: user.xp,
      level: user.level,
      progress: getLevelProgress(user.xp)
    };
  } catch (error) {
    if (error.code === 11000) {
      const user = await User.findById(userId).select("xp level");

      return {
        awarded: false,
        amount: 0,
        totalXP: user?.xp || 0,
        level: user?.level || 1,
        progress: getLevelProgress(user?.xp || 0)
      };
    }

    throw error;
  }
};

module.exports = {
  XP_PER_LEVEL,
  getLevelFromXP,
  getLevelProgress,
  awardXP
};
