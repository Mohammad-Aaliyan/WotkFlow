
const PlatformSetting = require("../models/PlatformSetting");

const getSettings = async (req, res) => {
  try {
    const settings = await PlatformSetting.findOneAndUpdate(
      { key: "main" },
      { $setOnInsert: { key: "main" } },
      {
        new: true,
        upsert: true,
        setDefaultsOnInsert: true
      }
    );

    return res.status(200).json({
      success: true,
      settings
    });
  } catch (error) {
    console.error("Get platform settings error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to load platform settings"
    });
  }
};

const updateSettings = async (req, res) => {
  try {
    const {
      platformName,
      registrationEnabled,
      maintenanceMode,
      supportEmail
    } = req.body;

    const updates = {};

    if (platformName !== undefined) {
      if (
        typeof platformName !== "string" ||
        !platformName.trim() ||
        platformName.trim().length > 60
      ) {
        return res.status(400).json({
          success: false,
          message: "Platform name must be between 1 and 60 characters"
        });
      }

      updates.platformName = platformName.trim();
    }

    if (registrationEnabled !== undefined) {
      if (typeof registrationEnabled !== "boolean") {
        return res.status(400).json({
          success: false,
          message: "Registration setting must be true or false"
        });
      }

      updates.registrationEnabled = registrationEnabled;
    }

    if (maintenanceMode !== undefined) {
      if (typeof maintenanceMode !== "boolean") {
        return res.status(400).json({
          success: false,
          message: "Maintenance setting must be true or false"
        });
      }

      updates.maintenanceMode = maintenanceMode;
    }

    if (supportEmail !== undefined) {
      if (
        typeof supportEmail !== "string" ||
        (supportEmail.trim() &&
          !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(supportEmail.trim()))
      ) {
        return res.status(400).json({
          success: false,
          message: "Enter a valid support email address"
        });
      }

      updates.supportEmail = supportEmail.trim().toLowerCase();
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: "No valid settings were provided"
      });
    }

    const settings = await PlatformSetting.findOneAndUpdate(
      { key: "main" },
      {
        $set: updates,
        $setOnInsert: { key: "main" }
      },
      {
        new: true,
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true
      }
    );

    return res.status(200).json({
      success: true,
      message: "Platform settings updated successfully",
      settings
    });
  } catch (error) {
    console.error("Update platform settings error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update platform settings"
    });
  }
};

module.exports = {
  getSettings,
  updateSettings
};
