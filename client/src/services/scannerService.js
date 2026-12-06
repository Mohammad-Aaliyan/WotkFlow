
import api from "./api";

export const scannerTypes = [
  {
    id: "food",
    name: "Food Scanner",
    description: "Recognize food and estimate its nutrition.",
    icon: "utensils",
    availability: "AI image recognition"
  },
  {
    id: "exercise-form",
    name: "Exercise Form",
    description: "Analyze movement using pose landmarks.",
    icon: "activity",
    availability: "MediaPipe pose detection"
  },
  {
    id: "rep-counter",
    name: "Rep Counter",
    description: "Count repetitions using live movement tracking.",
    icon: "repeat",
    availability: "Live pose tracking"
  },
  {
    id: "nutrition-label",
    name: "Nutrition Label",
    description: "Extract nutrition information from labels.",
    icon: "clipboard-list",
    availability: "OCR processing"
  },
  {
    id: "barcode",
    name: "Barcode Scanner",
    description: "Look up packaged food using its barcode.",
    icon: "barcode",
    availability: "Barcode lookup"
  },
  {
    id: "workout-sheet",
    name: "Workout Sheet",
    description: "Extract exercises, sets and reps from sheets.",
    icon: "file-text",
    availability: "OCR processing"
  },
  {
    id: "equipment",
    name: "Equipment Recognition",
    description: "Recognize gym equipment in images.",
    icon: "dumbbell",
    availability: "AI image recognition"
  },
  {
    id: "supplement",
    name: "Supplement Label",
    description: "Extract ingredients and serving information.",
    icon: "pill",
    availability: "OCR processing"
  },
  {
    id: "posture",
    name: "Posture Analysis",
    description: "Detect body landmarks and alignment.",
    icon: "scan",
    availability: "MediaPipe pose detection"
  },
  {
    id: "gym-setup",
    name: "Gym Setup",
    description: "Recognize equipment and visible gym layout.",
    icon: "layout-dashboard",
    availability: "AI image recognition"
  }
];

export const analyzeScanImage = async (scannerType, image) => {
  const response = await api.post("/scans/analyze", {
    scannerType,
    image
  });

  return response.data;
};

export const saveScan = async (scanData) => {
  const response = await api.post("/scans", scanData);
  return response.data.scan;
};

export const getScanHistory = async (scannerType = "") => {
  const response = await api.get("/scans", {
    params: scannerType ? { type: scannerType } : {}
  });

  return response.data.scans || [];
};

export const getScanById = async (id) => {
  const response = await api.get(`/scans/${id}`);
  return response.data.scan;
};

export const deleteScan = async (id) => {
  const response = await api.delete(`/scans/${id}`);
  return response.data;
};

export const clearScanHistory = async () => {
  const response = await api.delete("/scans/clear");
  return response.data;
};

export const lookupBarcode = async (barcode) => {
  const normalizedBarcode = String(barcode || "").replace(/\D/g, "");

  if (!/^\d{8,14}$/.test(normalizedBarcode)) {
    throw new Error("Enter a valid 8–14 digit barcode.");
  }

  const response = await api.get(
    `/scans/barcode/${encodeURIComponent(normalizedBarcode)}`
  );

  return response.data.product || null;
};

export const createCustomFoodFromScan = async ({
  name,
  description = "",
  category = "Other",
  servingSize = 100,
  servingUnit = "g",
  calories,
  protein,
  carbohydrates,
  fat
}) => {
  if (!name || !String(name).trim()) {
    throw new Error("Food name is required.");
  }

  const numericFields = {
    servingSize,
    calories,
    protein,
    carbohydrates,
    fat
  };

  for (const [field, value] of Object.entries(numericFields)) {
    if (
      value === null ||
      value === undefined ||
      value === "" ||
      !Number.isFinite(Number(value)) ||
      Number(value) < 0
    ) {
      throw new Error(`${field} must be a valid non-negative number.`);
    }
  }

  const payload = {
    name: String(name).trim(),
    description,
    category,
    servingSize: Number(servingSize),
    servingUnit,
    calories: Number(calories),
    protein: Number(protein),
    carbohydrates: Number(carbohydrates),
    fat: Number(fat)
  };

  const response = await api.post("/custom-foods", payload);
  return response.data.data;
};
