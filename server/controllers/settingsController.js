const bcrypt = require("bcryptjs");
const User = require("../models/User");
const UserSettings = require("../models/UserSettings");

const defaultSettings = {
  theme: "light",
  units: "metric",
  weeklyWorkoutGoal: 4,
  notifications: {
    workoutReminders: true,
    achievementAlerts: true,
    coachUpdates: true,
    weeklySummary: true
  },
  privacy: {
    profileVisibility: "public",
    showOnLeaderboard: true
  }
};

exports.getSettings = async (req, res) => {
  try {
    let settings = await UserSettings.findOne({
      user: req.user._id
    });

    if (!settings) {
      settings = await UserSettings.create({
        user: req.user._id,
        ...defaultSettings
      });
    }

    return res.json({
      success: true,
      settings
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Could not load settings."
    });
  }
};

exports.updateSettings = async (req, res) => {
  try {
    const { theme, units, weeklyWorkoutGoal, notifications, privacy } =
      req.body;

    if (
      theme !== undefined &&
      !["light", "dark", "system"].includes(theme)
    ) {
      return res.status(400).json({ message: "Invalid theme." });
    }

    if (
      units !== undefined &&
      !["metric", "imperial"].includes(units)
    ) {
      return res.status(400).json({ message: "Invalid units." });
    }

    if (
      weeklyWorkoutGoal !== undefined &&
      (!Number.isInteger(Number(weeklyWorkoutGoal)) ||
        Number(weeklyWorkoutGoal) < 1 ||
        Number(weeklyWorkoutGoal) > 14)
    ) {
      return res.status(400).json({
        message: "Weekly workout goal must be between 1 and 14."
      });
    }

    if (
      privacy?.profileVisibility !== undefined &&
      !["public", "private"].includes(privacy.profileVisibility)
    ) {
      return res.status(400).json({
        message: "Invalid profile visibility."
      });
    }

    const updates = {};

    if (theme !== undefined) updates.theme = theme;
    if (units !== undefined) updates.units = units;
    if (weeklyWorkoutGoal !== undefined) {
      updates.weeklyWorkoutGoal = Number(weeklyWorkoutGoal);
    }

    const allowedNotificationKeys = [
      "workoutReminders",
      "achievementAlerts",
      "coachUpdates",
      "weeklySummary"
    ];

    for (const key of allowedNotificationKeys) {
      if (typeof notifications?.[key] === "boolean") {
        updates[`notifications.${key}`] = notifications[key];
      }
    }

    if (privacy?.profileVisibility !== undefined) {
      updates["privacy.profileVisibility"] = privacy.profileVisibility;
    }

    if (typeof privacy?.showOnLeaderboard === "boolean") {
      updates["privacy.showOnLeaderboard"] = privacy.showOnLeaderboard;
    }

    const settings = await UserSettings.findOneAndUpdate(
      { user: req.user._id },
      { $set: updates, $setOnInsert: { user: req.user._id } },
      { new: true, upsert: true, runValidators: true }
    );

    return res.json({
      success: true,
      message: "Settings saved successfully.",
      settings
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Could not save settings."
    });
  }
};

exports.changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword, confirmPassword } = req.body;

    if (!currentPassword || !newPassword || !confirmPassword) {
      return res.status(400).json({
        message: "All password fields are required."
      });
    }

    if (newPassword.length < 8) {
      return res.status(400).json({
        message: "New password must contain at least 8 characters."
      });
    }

    if (newPassword !== confirmPassword) {
      return res.status(400).json({
        message: "New passwords do not match."
      });
    }

    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({ message: "User not found." });
    }

    const passwordMatches = await bcrypt.compare(
      currentPassword,
      user.password
    );

    if (!passwordMatches) {
      return res.status(400).json({
        message: "Your current password is incorrect."
      });
    }

    user.password = await bcrypt.hash(newPassword, 12);
    await user.save();

    return res.json({
      success: true,
      message: "Password changed successfully."
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Could not change password."
    });
  }
};