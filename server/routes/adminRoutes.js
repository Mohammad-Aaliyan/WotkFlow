
const express = require("express");

const protect = require("../middleware/authMiddleware");
const authorizeAdmin = require("../middleware/roleMiddleware");

const {
  getAdminDashboard,
  getUsers,
  getUserDetails,
  updateUserRole,
  updateUserStatus
} = require("../controllers/adminController");

const {
  getAdminResource
} = require("../controllers/adminResourceController");

const {
  getAdminAnalytics
} = require("../controllers/adminAnalyticsController");

const router = express.Router();

router.use(protect, authorizeAdmin);

router.get("/dashboard", getAdminDashboard);
router.get("/analytics", getAdminAnalytics);

router.get("/users", getUsers);
router.get("/users/:id", getUserDetails);
router.patch("/users/:id/role", updateUserRole);
router.patch("/users/:id/status", updateUserStatus);

router.get("/resources/:resource", getAdminResource);

module.exports = router;
