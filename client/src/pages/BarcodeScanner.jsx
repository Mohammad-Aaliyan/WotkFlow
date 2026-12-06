
import { useCallback, useEffect, useRef, useState } from "react";
import { BrowserMultiFormatReader } from "@zxing/browser";
import {
  ScanLine,
  Camera,
  CameraOff,
  Search,
  Barcode,
  Package,
  CheckCircle2,
  AlertCircle,
  LoaderCircle,
  RotateCcw,
  Utensils
} from "lucide-react";

import {
  lookupBarcode,
  saveScan
} from "../services/scannerService";
import customDataService from "../services/customDataService";

const BarcodeScanner = () => {
  const videoRef = useRef(null);
  const controlsRef = useRef(null);
  const lookupLockRef = useRef(false);
  const foodSaveLockRef = useRef(false);
  const sourceRef = useRef("manual");

  const [barcode, setBarcode] = useState("");
  const [product, setProduct] = useState(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [foodSaving, setFoodSaving] = useState(false);
  const [foodSaved, setFoodSaved] = useState(false);
  const [scanSaved, setScanSaved] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const stopCamera = useCallback(() => {
    if (controlsRef.current) {
      controlsRef.current.stop();
      controlsRef.current = null;
    }

    if (videoRef.current?.srcObject) {
      videoRef.current.srcObject.getTracks().forEach((track) => track.stop());
      videoRef.current.srcObject = null;
    }

    setCameraActive(false);
  }, []);

  useEffect(() => {
    return () => {
      controlsRef.current?.stop();

      if (videoRef.current?.srcObject) {
        videoRef.current.srcObject.getTracks().forEach((track) => track.stop());
      }
    };
  }, []);

  const findProduct = async (value) => {
    if (lookupLockRef.current) return;

    lookupLockRef.current = true;
    setLoading(true);
    setError("");
    setMessage("");
    setProduct(null);
    setFoodSaved(false);
    setScanSaved(false);
    setBarcode(value);

    try {
      const result = await lookupBarcode(value);

      if (!result) {
        throw new Error("Product not found.");
      }

      setProduct(result);
      stopCamera();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.message ||
        "Could not look up this barcode."
      );
    } finally {
      setLoading(false);
      lookupLockRef.current = false;
    }
  };

  const startCamera = async () => {
    setError("");
    setMessage("");
    setProduct(null);
    setFoodSaved(false);
    setScanSaved(false);
    sourceRef.current = "camera";

    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error(
          "Camera access requires HTTPS or localhost and a supported browser."
        );
      }

      stopCamera();

      const reader = new BrowserMultiFormatReader();
      setCameraActive(true);

      const controls = await reader.decodeFromVideoDevice(
        undefined,
        videoRef.current,
        (result) => {
          if (result && !lookupLockRef.current) {
            const value = result.getText();

            if (value) {
              stopCamera();
              findProduct(value);
            }
          }
        }
      );

      if (lookupLockRef.current || !videoRef.current) {
        controls.stop();
      } else {
        controlsRef.current = controls;
      }
    } catch (err) {
      setCameraActive(false);
      setError(
        err.message ||
        "Could not start the camera. Check browser permissions."
      );
    }
  };

  const handleManualLookup = async (event) => {
    event.preventDefault();

    const normalized = barcode.replace(/\D/g, "");

    if (!/^\d{8,14}$/.test(normalized)) {
      setError("Enter a valid barcode containing 8–14 digits.");
      return;
    }

    sourceRef.current = "manual";
    await findProduct(normalized);
  };

  const saveResult = async () => {
    if (!product || saving || scanSaved) return;

    setSaving(true);
    setError("");
    setMessage("");

    try {
      await saveScan({
        scannerType: "barcode",
        title: product.name,
        status: "completed",
        source: sourceRef.current,
        result: product
      });

      setScanSaved(true);
      setMessage("Product saved to your scan history.");
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Could not save this product to scan history."
      );
    } finally {
      setSaving(false);
    }
  };

  const addProductToFoodLibrary = async () => {
    if (!product || foodSaveLockRef.current || foodSaved) return;

    const nutrition = product.nutrition || {};
    const requiredValues = [
      nutrition.calories,
      nutrition.protein,
      nutrition.carbohydrates,
      nutrition.fat
    ];

    if (
      requiredValues.some(
        (value) => value === null || value === undefined ||
          value === "" || !Number.isFinite(Number(value))
      )
    ) {
      setError(
        "This product is missing one or more essential nutrition values. It cannot be saved as a complete food entry."
      );
      return;
    }

    foodSaveLockRef.current = true;
    setFoodSaving(true);
    setError("");
    setMessage("");

    try {
      await customDataService.createFoodFromScan({
        name: product.name,
        description: [
          product.brand ? `Brand: ${product.brand}` : "",
          product.barcode ? `Barcode: ${product.barcode}` : "",
          product.quantity ? `Package quantity: ${product.quantity}` : "",
          product.ingredients ? `Ingredients: ${product.ingredients}` : "",
          "Nutrition values are reported per 100 g by Open Food Facts. Verify against the original packaging."
        ].filter(Boolean).join("\n"),
        category: "Packaged Food",
        servingSize: 100,
        servingUnit: "g",
        calories: nutrition.calories,
        protein: nutrition.protein,
        carbohydrates: nutrition.carbohydrates,
        fat: nutrition.fat
      });

      setFoodSaved(true);
      setMessage("Product added to your Custom Food Library.");
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.message ||
        "Could not add this product to your Food Library."
      );
    } finally {
      setFoodSaving(false);
      foodSaveLockRef.current = false;
    }
  };

  const resetScanner = () => {
    stopCamera();
    setBarcode("");
    setProduct(null);
    setError("");
    setMessage("");
    setFoodSaved(false);
    setScanSaved(false);
    sourceRef.current = "manual";
  };

  const nutrition = product?.nutrition || {};

  const nutritionItems = [
    ["Calories", nutrition.calories, "kcal"],
    ["Protein", nutrition.protein, "g"],
    ["Carbs", nutrition.carbohydrates, "g"],
    ["Fat", nutrition.fat, "g"],
    ["Sugar", nutrition.sugars, "g"],
    ["Fiber", nutrition.fiber, "g"],
    ["Salt", nutrition.salt, "g"]
  ];

  const hasRequiredNutrition = [
    nutrition.calories,
    nutrition.protein,
    nutrition.carbohydrates,
    nutrition.fat
  ].every(
    (value) =>
      value !== null &&
      value !== undefined &&
      value !== "" &&
      Number.isFinite(Number(value))
  );

  return (
    <div className="barcode-page">
      <div className="barcode-heading">
        <div>
          <span className="scanner-eyebrow">AI SCAN CENTER</span>
          <h1>Barcode Scanner</h1>
          <p>
            Scan packaged food and retrieve available product
            and nutrition information.
          </p>
        </div>

        <div className="barcode-heading-icon">
          <Barcode size={27} />
        </div>
      </div>

      <div className="barcode-grid">
        <section className="barcode-panel">
          <div className="barcode-panel-heading">
            <div>
              <h2>Scan a product</h2>
              <p>Position the barcode inside the camera view.</p>
            </div>
            <ScanLine size={21} />
          </div>

          <div className="barcode-camera">
            <video
              ref={videoRef}
              className={cameraActive ? "camera-visible" : ""}
              muted
              playsInline
            />

            {!cameraActive && (
              <div className="barcode-camera-placeholder">
                <Barcode size={48} />
                <strong>Camera is inactive</strong>
                <span>Start your camera to scan a barcode.</span>
              </div>
            )}

            {cameraActive && (
              <div className="barcode-scan-frame">
                <span />
              </div>
            )}
          </div>

          <div className="barcode-camera-actions">
            {!cameraActive ? (
              <button
                type="button"
                className="scanner-primary-button"
                onClick={startCamera}
                disabled={loading}
              >
                <Camera size={18} />
                Start camera
              </button>
            ) : (
              <button
                type="button"
                className="scanner-secondary-button"
                onClick={stopCamera}
              >
                <CameraOff size={18} />
                Stop camera
              </button>
            )}
          </div>

          <div className="barcode-divider">
            <span>OR ENTER BARCODE MANUALLY</span>
          </div>

          <form onSubmit={handleManualLookup}>
            <label htmlFor="barcode-input">Product barcode</label>

            <div className="barcode-input-row">
              <input
                id="barcode-input"
                value={barcode}
                onChange={(event) =>
                  setBarcode(event.target.value.replace(/\D/g, ""))
                }
                placeholder="Enter 8–14 digit barcode"
                inputMode="numeric"
                maxLength={14}
              />

              <button
                type="submit"
                className="scanner-primary-button"
                disabled={loading}
              >
                {loading ? (
                  <LoaderCircle className="spin" size={18} />
                ) : (
                  <Search size={18} />
                )}
                Search
              </button>
            </div>
          </form>

          {error && (
            <div className="scanner-alert scanner-alert-error">
              <AlertCircle size={18} />
              {error}
            </div>
          )}

          {message && (
            <div className="scanner-alert scanner-alert-success">
              <CheckCircle2 size={18} />
              {message}
            </div>
          )}
        </section>

        <section className="barcode-result-panel">
          <div className="barcode-panel-heading">
            <div>
              <h2>Product information</h2>
              <p>Results from the Open Food Facts database.</p>
            </div>
            <Package size={21} />
          </div>

          {!product ? (
            <div className="barcode-empty-result">
              <Package size={42} />
              <strong>No product loaded</strong>
              <span>
                Scan or enter a barcode to view product details.
              </span>
            </div>
          ) : (
            <div className="barcode-product">
              {product.image ? (
                <img
                  className="barcode-product-image"
                  src={product.image}
                  alt={product.name}
                />
              ) : (
                <div className="barcode-product-image barcode-no-image">
                  <Package size={38} />
                </div>
              )}

              <div className="barcode-product-title">
                <span className="scanner-eyebrow">PRODUCT FOUND</span>
                <h3>{product.name}</h3>
                <p>{product.brand}</p>
                <span>{product.quantity}</span>
              </div>

              <div className="barcode-product-meta">
                <div>
                  <span>Barcode</span>
                  <strong>{product.barcode}</strong>
                </div>
                <div>
                  <span>Nutrition grade</span>
                  <strong>
                    {product.nutritionGrade?.toUpperCase() || "Unavailable"}
                  </strong>
                </div>
              </div>

              <h3 className="barcode-section-title">
                Nutrition per 100g
              </h3>

              <div className="barcode-nutrition-grid">
                {nutritionItems.map(([label, value, unit]) => (
                  <div className="barcode-nutrition-item" key={label}>
                    <span>{label}</span>
                    <strong>
                      {value === null || value === undefined
                        ? "—"
                        : `${value} ${unit}`}
                    </strong>
                  </div>
                ))}
              </div>

              <div className="barcode-ingredients">
                <h3>Ingredients</h3>
                <p>
                  {product.ingredients ||
                    "No ingredient information available."}
                </p>
              </div>

              <div className="barcode-result-actions">
                <button
                  type="button"
                  className="scanner-primary-button"
                  onClick={saveResult}
                  disabled={saving || scanSaved}
                >
                  {saving ? (
                    <LoaderCircle className="spin" size={18} />
                  ) : (
                    <CheckCircle2 size={18} />
                  )}
                  {scanSaved ? "Saved to history" : "Save scan"}
                </button>

                <button
                  type="button"
                  className="scanner-secondary-button"
                  onClick={addProductToFoodLibrary}
                  disabled={foodSaving || foodSaved || !hasRequiredNutrition}
                  title={
                    !hasRequiredNutrition
                      ? "Essential nutrition values are missing."
                      : ""
                  }
                >
                  {foodSaving ? (
                    <LoaderCircle className="spin" size={18} />
                  ) : (
                    <Utensils size={18} />
                  )}
                  {foodSaved ? "Added to Food Library" : "Add to Food Library"}
                </button>

                <button
                  type="button"
                  className="scanner-secondary-button"
                  onClick={resetScanner}
                >
                  <RotateCcw size={18} />
                  New scan
                </button>
              </div>

              {!hasRequiredNutrition && (
                <p className="barcode-disclaimer">
                  This product is missing essential nutrition values and
                  cannot currently be added as a complete food entry.
                </p>
              )}

              <p className="barcode-disclaimer">
                Nutrition information is supplied by Open Food Facts.
                Values may be missing or user-submitted. Check the
                product packaging for authoritative information.
              </p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default BarcodeScanner;
