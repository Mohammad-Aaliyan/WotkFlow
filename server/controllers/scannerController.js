
const Scan = require("../models/Scan");
const { analyzeScannerImage } = require("../services/aiService");

const scannerTypes = [
  "food",
  "exercise-form",
  "rep-counter",
  "nutrition-label",
  "barcode",
  "workout-sheet",
  "equipment",
  "supplement",
  "posture",
  "gym-setup"
];

const createScan = async (req, res) => {
  try {
    const {
      scannerType,
      title,
      status,
      result,
      source,
      imageName
    } = req.body;

    if (!scannerTypes.includes(scannerType)) {
      return res.status(400).json({ message: "Invalid scanner type." });
    }

    const scan = await Scan.create({
      user: req.user._id,
      scannerType,
      title: title || "Scan",
      status: status || "completed",
      result: result || {},
      source: source || "upload",
      imageName: imageName || ""
    });

    res.status(201).json({
      message: "Scan saved successfully.",
      scan
    });
  } catch (error) {
    res.status(500).json({
      message: "Could not save scan.",
      error: error.message
    });
  }
};

const analyzeImage = async (req, res) => {
  try {
    const { scannerType, image } = req.body;

    if (!["food", "equipment", "gym-setup"].includes(scannerType)) {
      return res.status(400).json({
        message: "This scanner does not support this image-analysis endpoint."
      });
    }

    if (!image) {
      return res.status(400).json({
        message: "Please provide an image to analyze."
      });
    }

    const result = await analyzeScannerImage(scannerType, image);

    if (result.recognized !== true) {
      return res.status(422).json({
        message: "The image could not be reliably recognized.",
        result
      });
    }

    res.json({
      message: "Image recognition completed.",
      result,
      processingMethod: "groq-vision"
    });
  } catch (error) {
    console.error("Image recognition error:", error);

    res.status(502).json({
      message: error.message || "Image recognition failed."
    });
  }
};

const getScans = async (req, res) => {
  try {
    const filter = { user: req.user._id };

    if (req.query.type && scannerTypes.includes(req.query.type)) {
      filter.scannerType = req.query.type;
    }

    const scans = await Scan.find(filter)
      .sort({ createdAt: -1 })
      .limit(100)
      .lean();

    res.json({ count: scans.length, scans });
  } catch (error) {
    res.status(500).json({
      message: "Could not load scan history.",
      error: error.message
    });
  }
};

const getScan = async (req, res) => {
  try {
    const scan = await Scan.findOne({
      _id: req.params.id,
      user: req.user._id
    });

    if (!scan) {
      return res.status(404).json({ message: "Scan not found." });
    }

    res.json({ scan });
  } catch (error) {
    res.status(500).json({
      message: "Could not load scan.",
      error: error.message
    });
  }
};

const deleteScan = async (req, res) => {
  try {
    const scan = await Scan.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id
    });

    if (!scan) {
      return res.status(404).json({ message: "Scan not found." });
    }

    res.json({ message: "Scan deleted successfully." });
  } catch (error) {
    res.status(500).json({
      message: "Could not delete scan.",
      error: error.message
    });
  }
};

const clearScanHistory = async (req, res) => {
  try {
    await Scan.deleteMany({ user: req.user._id });
    res.json({ message: "Scan history cleared." });
  } catch (error) {
    res.status(500).json({
      message: "Could not clear scan history.",
      error: error.message
    });
  }
};

const lookupBarcode = async (req, res) => {
  try {
    const barcode = String(req.params.code || "").replace(/\D/g, "");

    if (!/^\d{8,14}$/.test(barcode)) {
      return res.status(400).json({
        message: "Enter a valid 8–14 digit barcode."
      });
    }

    const response = await fetch(
      `https://world.openfoodfacts.org/api/v2/product/${barcode}.json?fields=code,product_name,brands,quantity,ingredients_text,nutriments,nutriscore_grade,image_front_url`,
      {
        headers: {
          "User-Agent": "WotkFlow/1.0 (fitness-tracker)"
        },
        signal: AbortSignal.timeout(12000)
      }
    );

    if (!response.ok) {
      return res.status(502).json({
        message: "The product database is temporarily unavailable."
      });
    }

    const data = await response.json();

    if (data.status !== 1 || !data.product) {
      return res.status(404).json({
        message: "Product not found in Open Food Facts."
      });
    }

    const product = data.product;
    const nutrients = product.nutriments || {};

    res.json({
      product: {
        barcode: product.code || barcode,
        name: product.product_name || "Unknown product",
        brand: product.brands || "Brand not provided",
        quantity: product.quantity || "Not provided",
        ingredients: product.ingredients_text || "Ingredients not provided",
        image: product.image_front_url || "",
        nutrition: {
          calories: nutrients["energy-kcal_100g"] ?? null,
          protein: nutrients.proteins_100g ?? null,
          carbohydrates: nutrients.carbohydrates_100g ?? null,
          fat: nutrients.fat_100g ?? null,
          sugars: nutrients.sugars_100g ?? null,
          fiber: nutrients.fiber_100g ?? null,
          salt: nutrients.salt_100g ?? null
        },
        nutritionGrade: product.nutriscore_grade || null
      }
    });
  } catch (error) {
    res.status(502).json({
      message: error.name === "TimeoutError"
        ? "Product lookup timed out. Please try again."
        : "Could not connect to the product database."
    });
  }
};

module.exports = {
  createScan,
  analyzeImage,
  getScans,
  getScan,
  deleteScan,
  clearScanHistory,
  lookupBarcode
};
