
const mongoose = require("mongoose");
const User = require("../models/User");

const allowedFitnessLevels = [
  "beginner",
  "intermediate",
  "advanced"
];

exports.getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .select("-password -__v")
      .populate("badges");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found."
      });
    }

    return res.json({
      success: true,
      profile: user
    });
  } catch (error) {
    console.error("Get profile error:", error);

    return res.status(500).json({
      success: false,
      message: "Could not load profile."
    });
  }
};

exports.updateProfile = async (req, res) => {
  try {
    const updates = {};

    const allowedFields = [
      "name",
      "username",
      "bio",
      "fitnessLevel",
      "avatar"
    ];

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updates[field] =
          typeof req.body[field] === "string"
            ? req.body[field].trim()
            : req.body[field];
      }
    });

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: "No profile changes were provided."
      });
    }

    if (updates.name !== undefined) {
      if (!updates.name || updates.name.length > 60) {
        return res.status(400).json({
          success: false,
          message: "Name must contain between 1 and 60 characters."
        });
      }
    }

    if (updates.username !== undefined) {
      updates.username = updates.username.toLowerCase();

      if (!/^[a-z0-9_]{3,20}$/.test(updates.username)) {
        return res.status(400).json({
          success: false,
          message: "Username must be 3–20 characters and contain only letters, numbers and underscores."
        });
      }

      const existingUser = await User.findOne({
        username: updates.username,
        _id: { $ne: req.user._id }
      });

      if (existingUser) {
        return res.status(409).json({
          success: false,
          message: "That username is already taken."
        });
      }
    }

    if (updates.bio !== undefined && updates.bio.length > 250) {
      return res.status(400).json({
        success: false,
        message: "Bio cannot exceed 250 characters."
      });
    }

    if (updates.fitnessLevel !== undefined) {
      updates.fitnessLevel = updates.fitnessLevel.toLowerCase();

      if (!allowedFitnessLevels.includes(updates.fitnessLevel)) {
        return res.status(400).json({
          success: false,
          message: "Invalid fitness level."
        });
      }
    }

    if (updates.avatar !== undefined) {
      if (updates.avatar.length > 2000) {
        return res.status(400).json({
          success: false,
          message: "Avatar URL is too long."
        });
      }

      if (updates.avatar) {
        try {
          const parsedUrl = new URL(updates.avatar);

          if (!["http:", "https:"].includes(parsedUrl.protocol)) {
            throw new Error("Invalid URL protocol");
          }
        } catch {
          return res.status(400).json({
            success: false,
            message: "Please provide a valid profile image URL."
          });
        }
      }
    }

    const user = await User.findByIdAndUpdate(
      req.user._id,
      { $set: updates },
      {
        new: true,
        runValidators: true
      }
    ).select("-password -__v");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found."
      });
    }

    return res.json({
      success: true,
      message: "Profile updated successfully.",
      profile: user
    });
  } catch (error) {
    console.error("Update profile error:", error);

    if (error instanceof mongoose.Error.ValidationError) {
      return res.status(400).json({
        success: false,
        message: error.message
      });
    }

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "That username or email is already in use."
      });
    }

    return res.status(500).json({
      success: false,
      message: "Could not update profile."
    });
  }
};
