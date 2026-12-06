const Notification = require("../models/Notification");

exports.getNotifications = async (req, res) => {
  try {
    const notifications = await Notification.find({
      user: req.user._id
    })
      .sort({ createdAt: -1 })
      .limit(100);

    const unreadCount = await Notification.countDocuments({
      user: req.user._id,
      read: false
    });

    return res.json({
      success: true,
      notifications,
      unreadCount
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Could not load notifications."
    });
  }
};

exports.markNotificationRead = async (req, res) => {
  try {
    const notification = await Notification.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      { read: true },
      { new: true }
    );

    if (!notification) {
      return res.status(404).json({
        message: "Notification not found."
      });
    }

    return res.json({ success: true, notification });
  } catch (error) {
    return res.status(500).json({
      message: "Could not update notification."
    });
  }
};

exports.markAllNotificationsRead = async (req, res) => {
  try {
    await Notification.updateMany(
      { user: req.user._id, read: false },
      { $set: { read: true } }
    );

    return res.json({
      success: true,
      message: "All notifications marked as read."
    });
  } catch (error) {
    return res.status(500).json({
      message: "Could not update notifications."
    });
  }
};

exports.deleteNotification = async (req, res) => {
  try {
    const notification = await Notification.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id
    });

    if (!notification) {
      return res.status(404).json({
        message: "Notification not found."
      });
    }

    return res.json({
      success: true,
      message: "Notification deleted."
    });
  } catch (error) {
    return res.status(500).json({
      message: "Could not delete notification."
    });
  }
};

exports.clearNotifications = async (req, res) => {
  try {
    await Notification.deleteMany({ user: req.user._id });

    return res.json({
      success: true,
      message: "Notifications cleared."
    });
  } catch (error) {
    return res.status(500).json({
      message: "Could not clear notifications."
    });
  }
};