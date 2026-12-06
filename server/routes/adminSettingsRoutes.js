
const express = require("express");

const protect = require("../middleware/authMiddleware");
const authorizeAdmin = require("../middleware/roleMiddleware");

const {
  getSettings,
  updateSettings
} = require("../controllers/adminSettingsController");

const router = express.Router();

router.use(protect, authorizeAdmin);

router.get("/", getSettings);
router.patch("/", updateSettings);

module.exports = router;
