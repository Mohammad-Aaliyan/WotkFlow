const Notification = require("../models/Notification");

exports.createNotification = async ({
  user,
  title,
  message,
  type = "general",
  link = ""
}) => {
  try {
    if (!user || !title || !message) return null;

    return await Notification.create({
      user,
      title,
      message,
      type,
      link
    });
  } catch (error) {
    console.error("Notification creation failed:", error.message);
    return null;
  }
};