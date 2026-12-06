
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const PlatformSetting = require("../models/PlatformSetting");

const maintenanceMiddleware = async (req, res, next) => {
  const allowedPaths = [
    "/auth/login",
    "/auth/logout",
    "/auth/me",
    "/platform/status",
    "/health"
  ];

  if (allowedPaths.includes(req.path)) {
    return next();
  }

  try {
    const settings = await PlatformSetting.findOne({ key: "main" }).lean();

    if (!settings?.maintenanceMode) {
      return next();
    }

    let token = req.cookies?.wotkflow_token;

    if (!token && req.headers.authorization?.startsWith("Bearer ")) {
      token = req.headers.authorization.split(" ")[1];
    }

    if (token && process.env.JWT_SECRET) {
      try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        const user = await User.findById(decoded.id)
          .select("role isActive")
          .lean();

        if (user && user.isActive && user.role === "admin") {
          return next();
        }
      } catch (error) {
        return res.status(503).json({
          success: false,
          maintenanceMode: true,
          message: "WotkFlow is temporarily unavailable while we perform maintenance."
        });
      }
    }

    return res.status(503).json({
      success: false,
      maintenanceMode: true,
      message: "WotkFlow is temporarily unavailable while we perform maintenance."
    });
  } catch (error) {
    console.error("Maintenance middleware error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to check platform availability."
    });
  }
};

module.exports = maintenanceMiddleware;
