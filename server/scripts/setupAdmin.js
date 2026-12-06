
require("dotenv").config();

const mongoose = require("mongoose");
const User = require("../models/User");

const setupAdmin = async () => {
  try {
    if (!process.env.MONGO_URI) {
      throw new Error("MONGO_URI is missing from your .env file");
    }

    const adminEmail = process.env.ADMIN_EMAIL?.toLowerCase().trim();

    if (!adminEmail) {
      throw new Error("ADMIN_EMAIL is missing from your .env file");
    }

    await mongoose.connect(process.env.MONGO_URI);

    await User.updateMany(
      { role: "moderator" },
      { $set: { role: "user" } }
    );

    const admin = await User.findOneAndUpdate(
      { email: adminEmail },
      { $set: { role: "admin" } },
      { new: true, runValidators: true }
    );

    if (!admin) {
      throw new Error(
        `No account found for ${adminEmail}. Register this account first.`
      );
    }

    console.log("Administrator account configured successfully.");
    console.log(`Email: ${admin.email}`);
    console.log(`Role: ${admin.role}`);
  } catch (error) {
    console.error("Admin setup failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

setupAdmin();
