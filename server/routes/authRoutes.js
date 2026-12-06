
const express = require("express");
const rateLimit = require("express-rate-limit");
const { body, validationResult } = require("express-validator");

const {
  register,
  login,
  logout,
  getMe
} = require("../controllers/authController");

const protect = require("../middleware/authMiddleware");

const router = express.Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20
});

const validateRequest = (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      errors: errors.array()
    });
  }

  next();
};

router.post(
  "/register",
  authLimiter,
  [
    body("name").trim().notEmpty().isLength({ min: 1, max: 60 }),
    body("username").trim().matches(/^[a-zA-Z0-9_]{3,20}$/),
    body("email").trim().isEmail(),
    body("password").isLength({ min: 8, max: 72 })
  ],
  validateRequest,
  register
);

router.post(
  "/login",
  authLimiter,
  [
    body("email").trim().isEmail(),
    body("password").notEmpty()
  ],
  validateRequest,
  login
);

router.post("/logout", logout);
router.get("/me", protect, getMe);

module.exports = router;
