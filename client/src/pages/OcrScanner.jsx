
import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Upload,
  FileText,
  LoaderCircle,
  ScanText,
  Save,
  Trash2,
  AlertCircle,
  CheckCircle2,
  ClipboardList,
  Utensils
} from "lucide-react";

import {
  recognizeImageText,
  extractNutrition,
  extractSupplementDetails,
  extractWorkoutDetails
} from "../services/ocrService";

import { saveScan } from "../services/scannerService";
import customDataService from "../services/customDataService";

const scannerConfig = {
  "nutrition-label": {
    title: "Nutrition Label Scanner",
    description: "Extract nutrition values from food packaging.",
    type: "nutrition-label"
  },
  supplement: {
    title: "Supplement Label Scanner",
    description: "Read supplement ingredients and serving information.",
    type: "supplement"
  },
  "workout-sheet": {
    title: "Workout Sheet Scanner",
    description: "Extract exercise names and workout prescriptions.",
    type: "workout-sheet"
  },
  food: {
    title: "Food Packaging Text Scanner",
    description: "Extract visible text from food packaging.",
    type: "food"
  }
};

const nutritionFields = [
  ["calories", "Calories", "kcal"],
  ["protein", "Protein", "g"],
  ["carbohydrates", "Carbohydrates", "g"],
  ["fat", "Fat", "g"],
  ["sugar", "Sugar", "g"],
  ["fiber", "Fiber", "g"],
  ["sodium", "Sodium", "mg"]
];

const getSuggestedFoodName = (extractedText) => {
  const ignoredLabels = [
    "nutrition facts",
    "nutritional information",
    "ingredients",
    "serving size",
    "amount per serving",
    "calories",
    "total fat",
    "saturated fat",
    "trans fat",
    "cholesterol",
    "sodium",
    "total carbohydrate",
    "dietary fiber",
    "total sugars",
    "added sugars",
    "protein"
  ];

  const lines = extractedText
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  return (
    lines.find((line) => {
      const normalized = line.toLowerCase().replace(/[^a-z0-9 ]/g, "").trim();

      return (
        normalized.length >= 3 &&
        normalized.length <= 70 &&
        !ignoredLabels.includes(normalized) &&
        !/^\d+([.,]\d+)?\s*(g|mg|ml|kcal|kj|%|oz)$/i.test(line) &&
        !/^\d+%$/.test(line)
      );
    }) || ""
  );
};

const validNutritionValue = (value) => {
  return (
    value !== null &&
    value !== undefined &&
    value !== "" &&
    Number.isFinite(Number(value)) &&
    Number(value) >= 0
  );
};

const formatNutritionValue = (value) => {
  const rounded = Math.round(Number(value) * 100) / 100;
  return Number.isInteger(rounded) ? String(rounded) : String(rounded);
};

export default function OcrScanner() {
  const { scannerType } = useParams();
  const config =
    scannerConfig[scannerType] || scannerConfig["nutrition-label"];

  const inputRef = useRef(null);

  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [text, setText] = useState("");
  const [confidence, setConfidence] = useState(0);
  const [nutrition, setNutrition] = useState(null);
  const [supplement, setSupplement] = useState(null);
  const [workout, setWorkout] = useState(null);
  const [processing, setProcessing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [foodSaving, setFoodSaving] = useState(false);
  const [error, setError] = useState("");
  const [progress, setProgress] = useState(0);
  const [saved, setSaved] = useState(false);
  const [foodSaved, setFoodSaved] = useState(false);

  const [foodName, setFoodName] = useState("");
  const [foodCategory, setFoodCategory] = useState("Packaged Food");
  const [servingSize, setServingSize] = useState("100");
  const [servingUnit, setServingUnit] = useState("g");
  const [nutritionBasis, setNutritionBasis] = useState("per-100");

  useEffect(() => {
    if (!file) {
      setPreview("");
      return;
    }

    const objectUrl = URL.createObjectURL(file);
    setPreview(objectUrl);

    return () => URL.revokeObjectURL(objectUrl);
  }, [file]);

  const resetResults = () => {
    setText("");
    setConfidence(0);
    setNutrition(null);
    setSupplement(null);
    setWorkout(null);
    setSaved(false);
    setFoodSaved(false);
    setProgress(0);
    setFoodName("");
    setFoodCategory("Packaged Food");
    setServingSize("100");
    setServingUnit("g");
    setNutritionBasis("per-100");
  };

  const selectFile = (selectedFile) => {
    setError("");

    if (!selectedFile) return;

    if (!selectedFile.type.startsWith("image/")) {
      setError("Please select an image file.");
      return;
    }

    if (selectedFile.size > 10 * 1024 * 1024) {
      setError("Image must be smaller than 10 MB.");
      return;
    }

    setFile(selectedFile);
    resetResults();
  };

  const processImage = async () => {
    if (!file) {
      setError("Upload an image first.");
      return;
    }

    setProcessing(true);
    setError("");
    resetResults();

    try {
      const result = await recognizeImageText(file, setProgress);
      const extractedText = result.text || "";

      setText(extractedText);
      setConfidence(result.confidence || 0);

      if (scannerType === "nutrition-label") {
        const extractedNutrition = extractNutrition(extractedText);

        setNutrition(extractedNutrition);
        setFoodName(getSuggestedFoodName(extractedText));

        if (
          extractedNutrition.servingSize &&
          Number.isFinite(Number(extractedNutrition.servingSize)) &&
          Number(extractedNutrition.servingSize) > 0
        ) {
          setServingSize(String(extractedNutrition.servingSize));
        }

        if (extractedNutrition.servingUnit) {
          const unit = String(extractedNutrition.servingUnit).toLowerCase();

          if (["g", "ml", "piece", "serving"].includes(unit)) {
            setServingUnit(unit);
          }
        }
      }

      if (scannerType === "supplement") {
        setSupplement(extractSupplementDetails(extractedText));
      }

      if (scannerType === "workout-sheet") {
        setWorkout(extractWorkoutDetails(extractedText));
      }

      if (!extractedText.trim()) {
        setError("No readable text was found. Try a clearer image.");
      }
    } catch (processingError) {
      setError(
        processingError.message || "OCR processing failed."
      );
    } finally {
      setProcessing(false);
    }
  };

  const updateNutrition = (field, value) => {
    setNutrition((previous) => ({
      ...(previous || {}),
      [field]: value === "" ? null : Number(value)
    }));

    setSaved(false);
    setFoodSaved(false);
  };

  const updateFoodDetail = (setter, value) => {
    setter(value);
    setFoodSaved(false);
  };

  const servingMultiplier = useMemo(() => {
    const size = Number(servingSize);

    if (
      nutritionBasis === "per-100" &&
      Number.isFinite(size) &&
      size > 0
    ) {
      return size / 100;
    }

    return 1;
  }, [nutritionBasis, servingSize]);

  const convertedNutrition = useMemo(() => {
    if (!nutrition) return null;

    return {
      calories: Number(nutrition.calories) * servingMultiplier,
      protein: Number(nutrition.protein) * servingMultiplier,
      carbohydrates: Number(nutrition.carbohydrates) * servingMultiplier,
      fat: Number(nutrition.fat) * servingMultiplier
    };
  }, [nutrition, servingMultiplier]);

  const requiredNutritionPresent =
    nutrition &&
    ["calories", "protein", "carbohydrates", "fat"].every((field) =>
      validNutritionValue(nutrition[field])
    );

  const validServingBasis =
    nutritionBasis !== "per-100" ||
    ["g", "ml"].includes(servingUnit);

  const canAddFood =
    scannerType === "nutrition-label" &&
    nutrition &&
    text.trim();

  const saveResults = async () => {
    if (!text.trim()) {
      setError("There are no OCR results to save.");
      return;
    }

    setSaving(true);
    setError("");

    try {
      const result = {
        extractedText: text,
        confidence
      };

      if (nutrition) result.nutrition = nutrition;
      if (supplement) result.supplement = supplement;
      if (workout) result.workout = workout;

      if (scannerType === "nutrition-label") {
        result.foodDetails = {
          foodName,
          foodCategory,
          servingSize: Number(servingSize),
          servingUnit,
          nutritionBasis,
          convertedNutrition
        };
      }

      await saveScan({
        scannerType: config.type,
        title: config.title,
        status: "completed",
        source: "upload",
        imageName: file?.name || "",
        result
      });

      setSaved(true);
    } catch (saveError) {
      setError(
        saveError.response?.data?.message ||
        "Could not save the OCR results."
      );
    } finally {
      setSaving(false);
    }
  };

  const addFoodToLibrary = async () => {
    if (!foodName.trim()) {
      setError("Enter a food name before adding it to your library.");
      return;
    }

    const size = Number(servingSize);

    if (!Number.isFinite(size) || size <= 0) {
      setError("Enter a valid serving size greater than zero.");
      return;
    }

    if (!nutrition) {
      setError("No nutrition information was extracted.");
      return;
    }

    if (!requiredNutritionPresent) {
      setError(
        "Enter valid values for calories, protein, carbohydrates and fat."
      );
      return;
    }

    if (!validServingBasis) {
      setError(
        "Per 100g/ml values require a serving unit of grams or millilitres. Choose per serving for pieces."
      );
      return;
    }

    const multiplier = nutritionBasis === "per-100" ? size / 100 : 1;

    const foodNutrition = {
      calories: Number((Number(nutrition.calories) * multiplier).toFixed(2)),
      protein: Number((Number(nutrition.protein) * multiplier).toFixed(2)),
      carbohydrates: Number(
        (Number(nutrition.carbohydrates) * multiplier).toFixed(2)
      ),
      fat: Number((Number(nutrition.fat) * multiplier).toFixed(2))
    };

    setFoodSaving(true);
    setError("");

    try {
      await customDataService.createFoodFromScan({
        name: foodName.trim(),
        description:
          `Nutrition extracted using OCR. Original label basis: ${
            nutritionBasis === "per-100"
              ? "per 100g/ml"
              : "per entered serving"
          }. Review against the original product packaging.`,
        category: foodCategory,
        servingSize: size,
        servingUnit,
        ...foodNutrition
      });

      setFoodSaved(true);
    } catch (foodError) {
      setError(
        foodError.response?.data?.message ||
        foodError.message ||
        "Could not add this food to your Food Library."
      );
    } finally {
      setFoodSaving(false);
    }
  };

  return (
    <div className="page-container ocr-scanner-page">
      <Link to="/scans" className="scanner-back-link">
        <ArrowLeft size={17} /> Back to Scan Center
      </Link>

      <div className="barcode-heading">
        <div className="scanner-workspace-icon">
          <ScanText size={27} />
        </div>

        <div>
          <span className="scan-eyebrow">TEXT RECOGNITION</span>
          <h1>{config.title}</h1>
          <p>{config.description}</p>
        </div>
      </div>

      <div className="ocr-layout">
        <section className="ocr-upload-panel">
          <h2>Upload an image</h2>
          <p>Use a clear, well-lit image with readable text.</p>

          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            hidden
            onChange={(event) => {
              selectFile(event.target.files?.[0]);
              event.target.value = "";
            }}
          />

          <button
            type="button"
            className="ocr-upload-area"
            onClick={() => inputRef.current?.click()}
          >
            {preview ? (
              <img src={preview} alt="Selected scan" />
            ) : (
              <>
                <Upload size={34} />
                <strong>Choose an image</strong>
                <span>JPG, PNG or WEBP · Maximum 10 MB</span>
              </>
            )}
          </button>

          {file && (
            <div className="ocr-file-row">
              <FileText size={17} />
              <span>{file.name}</span>
              <button
                type="button"
                onClick={() => {
                  setFile(null);
                  resetResults();
                  setError("");
                }}
                aria-label="Remove image"
              >
                <Trash2 size={16} />
              </button>
            </div>
          )}

          <button
            type="button"
            className="scanner-process-button"
            disabled={!file || processing}
            onClick={processImage}
          >
            {processing ? (
              <LoaderCircle size={17} className="scanner-spinner" />
            ) : (
              <ScanText size={17} />
            )}
            {processing ? "Reading image..." : "Extract text"}
          </button>

          {processing && (
            <div className="ocr-progress">
              <div>
                <span>OCR processing</span>
                <strong>{progress}%</strong>
              </div>
              <div className="ocr-progress-track">
                <span style={{ width: `${progress}%` }} />
              </div>
            </div>
          )}

          <div className="ocr-tip">
            <AlertCircle size={17} />
            <p>
              OCR reads visible text. It may misread numbers, decimal points,
              units and ingredient names. Always review extracted values.
            </p>
          </div>

          {error && (
            <div className="scanner-error-box">
              <AlertCircle size={17} /> {error}
            </div>
          )}
        </section>

        <section className="ocr-results-panel">
          <div className="ocr-results-heading">
            <div>
              <h2>Extracted information</h2>
              <p>Review the results before saving.</p>
            </div>

            {text && (
              <span className="ocr-confidence">
                {confidence}% confidence
              </span>
            )}
          </div>

          {!text ? (
            <div className="scanner-result-empty">
              <ClipboardList size={36} />
              <h3>No results yet</h3>
              <p>Upload an image and select Extract text.</p>
            </div>
          ) : (
            <>
              {nutrition && (
                <div className="ocr-data-section">
                  <h3>Nutrition values</h3>
                  <p className="ocr-unit-note">
                    Review the extracted values and compare them with the
                    original label before saving.
                  </p>

                  <div className="ocr-nutrition-grid">
                    {nutritionFields.map(([field, label, unit]) => (
                      <label key={field}>
                        <span>{label} ({unit})</span>
                        <input
                          type="number"
                          min="0"
                          step="any"
                          value={nutrition[field] ?? ""}
                          placeholder="Not detected"
                          onChange={(event) =>
                            updateNutrition(field, event.target.value)
                          }
                        />
                      </label>
                    ))}
                  </div>
                </div>
              )}

              {supplement && (
                <div className="ocr-data-section">
                  <h3>Supplement information</h3>

                  <label className="ocr-text-field">
                    <span>Serving size</span>
                    <input
                      value={supplement.servingSize || ""}
                      onChange={(event) =>
                        setSupplement((previous) => ({
                          ...previous,
                          servingSize: event.target.value
                        }))
                      }
                    />
                  </label>

                  <label className="ocr-text-field">
                    <span>Ingredients</span>
                    <textarea
                      rows={4}
                      value={supplement.ingredients || ""}
                      onChange={(event) =>
                        setSupplement((previous) => ({
                          ...previous,
                          ingredients: event.target.value
                        }))
                      }
                    />
                  </label>

                  <label className="ocr-text-field">
                    <span>Suggested use</span>
                    <textarea
                      rows={3}
                      value={supplement.suggestedUse || ""}
                      onChange={(event) =>
                        setSupplement((previous) => ({
                          ...previous,
                          suggestedUse: event.target.value
                        }))
                      }
                    />
                  </label>
                </div>
              )}

              {workout && (
                <div className="ocr-data-section">
                  <h3>Detected workout lines</h3>

                  {workout.exercises?.length ? (
                    workout.exercises.map((item, index) => (
                      <div className="ocr-workout-line" key={index}>
                        <CheckCircle2 size={16} />
                        {item.originalText}
                      </div>
                    ))
                  ) : (
                    <p>No clear sets or repetitions were detected.</p>
                  )}
                </div>
              )}

              {canAddFood && (
                <div className="ocr-save-food">
                  <div className="ocr-food-heading">
                    <Utensils size={19} />
                    <div>
                      <h3>Add reviewed food to Food Library</h3>
                      <p>
                        Confirm the label's nutrition basis before saving.
                      </p>
                    </div>
                  </div>

                  <label>
                    Food name
                    <input
                      value={foodName}
                      onChange={(event) =>
                        updateFoodDetail(setFoodName, event.target.value)
                      }
                      placeholder="Enter or correct the suggested food name"
                    />
                  </label>

                  <label>
                    Category
                    <select
                      value={foodCategory}
                      onChange={(event) =>
                        updateFoodDetail(setFoodCategory, event.target.value)
                      }
                    >
                      <option>Packaged Food</option>
                      <option>Fruits</option>
                      <option>Vegetables</option>
                      <option>Dairy</option>
                      <option>Protein</option>
                      <option>Grains</option>
                      <option>Nuts</option>
                      <option>Other</option>
                    </select>
                  </label>

                  <div className="ocr-serving-row">
                    <label>
                      Serving size
                      <input
                        type="number"
                        min="0.01"
                        step="any"
                        value={servingSize}
                        onChange={(event) =>
                          updateFoodDetail(setServingSize, event.target.value)
                        }
                      />
                    </label>

                    <label>
                      Unit
                      <select
                        value={servingUnit}
                        onChange={(event) =>
                          updateFoodDetail(setServingUnit, event.target.value)
                        }
                      >
                        <option value="g">g</option>
                        <option value="ml">ml</option>
                        <option value="serving">serving</option>
                        <option value="piece">piece</option>
                      </select>
                    </label>
                  </div>

                  <div className="ocr-basis-selector">
                    <span>Nutrition values on the label are:</span>

                    <label>
                      <input
                        type="radio"
                        name="nutritionBasis"
                        value="per-100"
                        checked={nutritionBasis === "per-100"}
                        onChange={() => {
                          setNutritionBasis("per-100");
                          setFoodSaved(false);
                        }}
                      />
                      Per 100g / 100ml
                    </label>

                    <label>
                      <input
                        type="radio"
                        name="nutritionBasis"
                        value="per-serving"
                        checked={nutritionBasis === "per-serving"}
                        onChange={() => {
                          setNutritionBasis("per-serving");
                          setFoodSaved(false);
                        }}
                      />
                      Per entered serving
                    </label>
                  </div>

                  <div className="ocr-conversion-preview">
                    <strong>Values that will be saved</strong>

                    {nutritionBasis === "per-100" ? (
                      <p>
                        {servingSize || "0"} {servingUnit} is calculated as{" "}
                        {formatNutritionValue(servingMultiplier)} × the
                        extracted values.
                      </p>
                    ) : (
                      <p>
                        The extracted values will be saved directly for one{" "}
                        {servingSize || "0"} {servingUnit} serving.
                      </p>
                    )}

                    {convertedNutrition && (
                      <div className="ocr-conversion-grid">
                        <div>
                          <strong>
                            {formatNutritionValue(convertedNutrition.calories)}
                          </strong>
                          <span>kcal</span>
                        </div>
                        <div>
                          <strong>
                            {formatNutritionValue(convertedNutrition.protein)}g
                          </strong>
                          <span>Protein</span>
                        </div>
                        <div>
                          <strong>
                            {formatNutritionValue(convertedNutrition.carbohydrates)}g
                          </strong>
                          <span>Carbs</span>
                        </div>
                        <div>
                          <strong>
                            {formatNutritionValue(convertedNutrition.fat)}g
                          </strong>
                          <span>Fat</span>
                        </div>
                      </div>
                    )}
                  </div>

                  {!validServingBasis && (
                    <p className="ocr-unit-note">
                      For per 100g/ml calculations, use g or ml as the serving
                      unit. For pieces or servings, choose per entered serving.
                    </p>
                  )}

                  <button
                    type="button"
                    className="scanner-primary-button"
                    onClick={addFoodToLibrary}
                    disabled={
                      foodSaving ||
                      foodSaved ||
                      !requiredNutritionPresent ||
                      !validServingBasis
                    }
                  >
                    {foodSaving ? (
                      <LoaderCircle size={17} className="scanner-spinner" />
                    ) : (
                      <CheckCircle2 size={17} />
                    )}
                    {foodSaved
                      ? "Added to Food Library"
                      : "Add to Food Library"}
                  </button>

                  {!requiredNutritionPresent && (
                    <p className="ocr-unit-note">
                      Calories, protein, carbohydrates and fat must all have
                      valid values before this food can be saved.
                    </p>
                  )}

                  {foodSaved && (
                    <p className="ocr-food-success">
                      Food saved successfully. You can find it in your Custom
                      Foods.
                    </p>
                  )}
                </div>
              )}

              <div className="ocr-data-section">
                <h3>Original extracted text</h3>
                <textarea
                  className="ocr-raw-text"
                  rows={9}
                  value={text}
                  onChange={(event) => {
                    setText(event.target.value);
                    setSaved(false);
                  }}
                />
              </div>

              <button
                type="button"
                className="scanner-save-button"
                onClick={saveResults}
                disabled={saving || saved}
              >
                {saving ? (
                  <LoaderCircle size={17} className="scanner-spinner" />
                ) : (
                  <Save size={17} />
                )}
                {saving
                  ? "Saving..."
                  : saved
                    ? "Saved to scan history"
                    : "Save scan"}
              </button>

              {saved && (
                <Link to="/scan-history" className="pose-history-link">
                  View scan history
                </Link>
              )}
            </>
          )}
        </section>
      </div>
    </div>
  );
}
