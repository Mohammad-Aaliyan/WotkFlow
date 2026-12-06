
const mongoose = require("mongoose");

const platformSettingSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      default: "main",
      unique: true,
      immutable: true
    },
    platformName: {
      type: String,
      default: "WotkFlow",
      trim: true,
      maxlength: 60
    },
    registrationEnabled: {
      type: Boolean,
      default: true
    },
    maintenanceMode: {
      type: Boolean,
      default: false
    },
    supportEmail: {
      type: String,
      default: "",
      trim: true,
      lowercase: true
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model("PlatformSetting", platformSettingSchema);
