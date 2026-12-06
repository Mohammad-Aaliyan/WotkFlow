
const express = require("express");
const PlatformSetting = require("../models/PlatformSetting");

const router = express.Router();

router.get("/status", async (req, res) => {
  try {
    const settings = await PlatformSetting.findOne({ key: "main" }).lean();

    return res.status(200).json({
      success: true,
      maintenanceMode: settings?.maintenanceMode || false,
      platformName: settings?.platformName || "WotkFlow",
      registrationEnabled: settings?.registrationEnabled ?? true
    });
  } catch (error) {
    console.error("Platform status error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve platform status."
    });
  }
});

module.exports = router;
