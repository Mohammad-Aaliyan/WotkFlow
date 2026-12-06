
const bcrypt = require("bcryptjs");
const User = require("../models/User");
const PlatformSetting = require("../models/PlatformSetting");
const generateToken = require("../utils/generateToken");

const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "strict",
  path: "/",
  maxAge: 7 * 24 * 60 * 60 * 1000
};

const sendUserResponse = (user) => ({
  id: user._id,
  name: user.name,
  username: user.username,
  email: user.email,
  role: user.role,
  avatar: user.avatar,
  bio: user.bio,
  fitnessLevel: user.fitnessLevel,
  xp: user.xp,
  level: user.level,
  isEmailVerified: user.isEmailVerified
});

exports.register = async (req, res) => {
  try {
    const platformSettings = await PlatformSetting.findOne({ key: "main" });

    if (platformSettings && !platformSettings.registrationEnabled) {
      return res.status(403).json({
        success: false,
        message: "New account registration is currently disabled"
      });
    }

    const { name, username, email, password } = req.body;

    const normalizedEmail = email.toLowerCase().trim();
    const normalizedUsername = username.toLowerCase().trim();

    const existingUser = await User.findOne({
      $or: [
        { email: normalizedEmail },
        { username: normalizedUsername }
      ]
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "Email or username is already registered"
      });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const user = await User.create({
      name: name.trim(),
      username: normalizedUsername,
      email: normalizedEmail,
      password: hashedPassword,
      role: "user"
    });

    const token = generateToken(user._id);

    res.cookie("wotkflow_token", token, cookieOptions);

    return res.status(201).json({
      success: true,
      message: "Account created successfully",
      user: sendUserResponse(user)
    });
  } catch (error) {
    console.error("Registration error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to create account"
    });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({
      email: email.toLowerCase().trim()
    }).select("+password");

    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password"
      });
    }

    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        message: "Your account has been disabled"
      });
    }

    user.lastLogin = new Date();
    await user.save();

    const token = generateToken(user._id);

    res.cookie("wotkflow_token", token, cookieOptions);

    return res.status(200).json({
      success: true,
      message: "Login successful",
      user: sendUserResponse(user)
    });
  } catch (error) {
    console.error("Login error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to log in"
    });
  }
};

exports.logout = (req, res) => {
  res.clearCookie("wotkflow_token", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/"
  });

  return res.status(200).json({
    success: true,
    message: "Logged out successfully"
  });
};

exports.getMe = async (req, res) => {
  return res.status(200).json({
    success: true,
    user: sendUserResponse(req.user)
  });
};
