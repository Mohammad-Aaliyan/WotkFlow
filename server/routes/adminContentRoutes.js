
const express = require("express");

const protect = require("../middleware/authMiddleware");
const authorizeAdmin = require("../middleware/roleMiddleware");

const {
  getOfficialContent,
  createOfficialContent,
  updateOfficialContent,
  deleteOfficialContent
} = require("../controllers/adminContentController");

const router = express.Router();

router.use(protect, authorizeAdmin);

router.get("/:resource", getOfficialContent);
router.post("/:resource", createOfficialContent);
router.patch("/:resource/:id", updateOfficialContent);
router.delete("/:resource/:id", deleteOfficialContent);

module.exports = router;
