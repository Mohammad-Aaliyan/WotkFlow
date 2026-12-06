
const express = require("express");

const authMiddleware = require("../middleware/authMiddleware");

const protect =
  typeof authMiddleware === "function"
    ? authMiddleware
    : authMiddleware.protect;

const {
  createScan,
  analyzeImage,
  getScans,
  getScan,
  deleteScan,
  clearScanHistory,
  lookupBarcode
} = require("../controllers/scannerController");

const router = express.Router();

if (typeof protect !== "function") {
  throw new Error(
    "Authentication middleware is not exported correctly from authMiddleware.js"
  );
}

router.use(protect);

router.get("/barcode/:code", lookupBarcode);
router.post("/analyze", analyzeImage);

router.get("/", getScans);
router.post("/", createScan);

router.delete("/clear", clearScanHistory);

router.get("/:id", getScan);
router.delete("/:id", deleteScan);

module.exports = router;
