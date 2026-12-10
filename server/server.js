
require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const helmet = require("helmet");
const cookieParser = require("cookie-parser");
const http = require("http");
const { Server } = require("socket.io");

const authRoutes = require("./routes/authRoutes");
const platformRoutes = require("./routes/platformRoutes");
const maintenanceMiddleware = require("./middleware/maintenanceMiddleware");

const customFoodRoutes = require("./routes/customFoodRoutes");
const customExerciseRoutes = require("./routes/customExerciseRoutes");
const fitnessGoalRoutes = require("./routes/fitnessGoalRoutes");
const personalDataRoutes = require("./routes/personalDataRoutes");
const coachRoutes = require("./routes/coachRoutes");
const analyticsRoutes = require("./routes/analyticsRoutes");
const dashboardRoutes = require("./routes/dashboardRoutes");
const achievementRoutes = require("./routes/achievementRoutes");
const leaderboardRoutes = require("./routes/leaderboardRoutes");
const profileRoutes = require("./routes/profileRoutes");
const settingsRoutes = require("./routes/settingsRoutes");
const notificationRoutes = require("./routes/notificationRoutes");
const scannerRoutes = require("./routes/scannerRoutes");
const adminRoutes = require("./routes/adminRoutes");
const adminSettingsRoutes = require("./routes/adminSettingsRoutes");
const adminContentRoutes = require("./routes/adminContentRoutes");
const officialLibraryRoutes = require("./routes/officialLibraryRoutes");

const app = express();
const server = http.createServer(app);

app.set("trust proxy", 1);

const allowedOrigins = (
  process.env.CLIENT_URL || "http://localhost:5173"
)
  .split(",")
  .map((origin) => origin.trim().replace(/\/$/, ""));

const io = new Server(server, {
  cors: {
    origin: allowedOrigins,
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"]
  }
});

app.use(helmet());

app.use(
  cors({
    origin: allowedOrigins,
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"]
  })
);

app.use(express.json({ limit: "5mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

app.use((req, res, next) => {
  req.io = io;
  next();
});

app.get("/api/health", (req, res) => {
  res.json({
    status: "OK",
    message: "WotkFlow API is running",
    database:
      mongoose.connection.readyState === 1
        ? "connected"
        : "disconnected"
  });
});

app.use("/api/platform", platformRoutes);

app.use("/api", maintenanceMiddleware);

app.use("/api/auth", authRoutes);
app.use("/api/custom-foods", customFoodRoutes);
app.use("/api/custom-exercises", customExerciseRoutes);
app.use("/api/fitness-goals", fitnessGoalRoutes);
app.use("/api/personal", personalDataRoutes);
app.use("/api/coach", coachRoutes);
app.use("/api/analytics", analyticsRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/achievements", achievementRoutes);
app.use("/api/leaderboard", leaderboardRoutes);
app.use("/api/profile", profileRoutes);
app.use("/api/settings", settingsRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/scans", scannerRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/admin/settings", adminSettingsRoutes);
app.use("/api/library", officialLibraryRoutes);
app.use("/api/admin/content", adminContentRoutes);

io.on("connection", (socket) => {
  console.log(`Socket connected: ${socket.id}`);

  socket.on("disconnect", () => {
    console.log(`Socket disconnected: ${socket.id}`);
  });
});

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "API endpoint not found."
  });
});

app.use((error, req, res, next) => {
  console.error(error);

  if (res.headersSent) {
    return next(error);
  }

  res.status(error.status || 500).json({
    success: false,
    message:
      error.status && error.status < 500
        ? error.message
        : "Internal server error."
  });
});

const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || process.env.MONGODB_URI;

const startServer = async () => {
  try {
    if (!MONGO_URI) {
      throw new Error("MONGO_URI is missing from the server .env file.");
    }

    await mongoose.connect(MONGO_URI);

    console.log("MongoDB connected successfully.");

    server.listen(PORT, () => {
      console.log(`WotkFlow server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
};

startServer();
