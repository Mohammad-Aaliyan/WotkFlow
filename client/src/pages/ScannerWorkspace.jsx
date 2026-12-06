
import { useEffect, useMemo, useRef, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  Camera,
  Upload,
  Image as ImageIcon,
  Save,
  Trash2,
  ArrowLeft,
  LoaderCircle,
  CheckCircle2,
  AlertCircle,
  ClipboardList,
  ScanSearch,
  RefreshCw
} from "lucide-react";
import {
  analyzeScanImage,
  saveScan
} from "../services/scannerService";

const scannerConfig = {
  food: {
    title: "Food Scanner",
    description: "Recognize food items and estimate their nutritional values.",
    icon: "food"
  },
  equipment: {
    title: "Equipment Recognition",
    description: "Identify visible gym equipment using image recognition.",
    icon: "equipment"
  },
  "gym-setup": {
    title: "Gym Setup Scanner",
    description: "Recognize equipment and analyze your visible gym layout.",
    icon: "gym"
  }
};

const compressImage = (file) => {
  return new Promise((resolve, reject) => {
    const image = new Image();
    const objectUrl = URL.createObjectURL(file);

    image.onload = () => {
      URL.revokeObjectURL(objectUrl);

      const maxDimension = 1280;
      const scale = Math.min(
        1,
        maxDimension / Math.max(image.width, image.height)
      );

      const canvas = document.createElement("canvas");
      canvas.width = Math.round(image.width * scale);
      canvas.height = Math.round(image.height * scale);

      const context = canvas.getContext("2d");

      if (!context) {
        reject(new Error("Could not process this image."));
        return;
      }

      context.drawImage(image, 0, 0, canvas.width, canvas.height);

      canvas.toBlob(
        (blob) => {
          if (!blob) {
            reject(new Error("Image compression failed."));
            return;
          }

          const reader = new FileReader();

          reader.onload = () => resolve(reader.result);
          reader.onerror = () => reject(
            new Error("Could not read the compressed image.")
          );

          reader.readAsDataURL(blob);
        },
        "image/jpeg",
        0.78
      );
    };

    image.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error("Could not open this image."));
    };

    image.src = objectUrl;
  });
};

const formatConfidence = (value) => {
  if (typeof value !== "number") return "Not provided";
  return `${Math.round(value <= 1 ? value * 100 : value)}%`;
};

const ScannerWorkspace = () => {
  const { scannerType } = useParams();
  const navigate = useNavigate();
  const fileRef = useRef(null);
  const cameraRef = useRef(null);
  const streamRef = useRef(null);

  const config = scannerConfig[scannerType] || scannerConfig.food;

  const [image, setImage] = useState(null);
  const [imageName, setImageName] = useState("");
  const [cameraOpen, setCameraOpen] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const imagePreview = useMemo(
    () => image ? URL.createObjectURL(image) : "",
    [image]
  );

  useEffect(() => {
    return () => {
      if (imagePreview) URL.revokeObjectURL(imagePreview);
    };
  }, [imagePreview]);

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }

    if (cameraRef.current) {
      cameraRef.current.srcObject = null;
    }

    setCameraOpen(false);
  };

  useEffect(() => {
    setImage(null);
    setImageName("");
    setResult(null);
    setError("");
    setSuccess("");
    stopCamera();

    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
      }
    };
  }, [scannerType]);

  const chooseImage = (file) => {
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Please select an image.");
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setError("Image must be smaller than 10 MB.");
      return;
    }

    setImage(file);
    setImageName(file.name);
    setResult(null);
    setError("");
    setSuccess("");
  };

  const startCamera = async () => {
    setError("");

    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error("Camera access requires HTTPS or localhost.");
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
        audio: false
      });

      streamRef.current = stream;

      if (cameraRef.current) {
        cameraRef.current.srcObject = stream;
        await cameraRef.current.play();
      }

      setCameraOpen(true);
    } catch (err) {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
      }

      setError(err.message || "Camera access failed.");
    }
  };

  const capturePhoto = () => {
    const video = cameraRef.current;

    if (!video || !video.videoWidth) {
      setError("Camera is not ready.");
      return;
    }

    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    const context = canvas.getContext("2d");
    context.drawImage(video, 0, 0);

    canvas.toBlob((blob) => {
      if (!blob) {
        setError("Could not capture the image.");
        return;
      }

      chooseImage(
        new File(
          [blob],
          `${scannerType}-${Date.now()}.jpg`,
          { type: "image/jpeg" }
        )
      );

      stopCamera();
    }, "image/jpeg", 0.9);
  };

  const analyzeImage = async () => {
    if (!image) {
      setError("Capture or upload an image first.");
      return;
    }

    setAnalyzing(true);
    setError("");
    setSuccess("");
    setResult(null);

    try {
      const imageData = await compressImage(image);
      const response = await analyzeScanImage(scannerType, imageData);

      if (!response.result || response.result.recognized !== true) {
        setResult(response.result || null);
        throw new Error(
          response.message || "No reliable objects were recognized."
        );
      }

      setResult(response.result);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.message ||
        "Image recognition failed."
      );

      if (err.response?.data?.result) {
        setResult(err.response.data.result);
      }
    } finally {
      setAnalyzing(false);
    }
  };

  const saveResult = async () => {
    if (!result || result.recognized !== true) {
      setError("A successful recognition result is required.");
      return;
    }

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const title =
        result.items?.[0]?.name ||
        result.equipment?.[0]?.name ||
        result.areaDescription ||
        config.title;

      await saveScan({
        scannerType,
        title,
        status: "completed",
        source: "upload",
        imageName,
        result: {
          ...result,
          processingMethod: "groq-vision",
          recognitionStatus: "recognized"
        }
      });

      setSuccess("Recognized results saved to scan history.");
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Could not save the recognition result."
      );
    } finally {
      setSaving(false);
    }
  };

  const removeImage = () => {
    setImage(null);
    setImageName("");
    setResult(null);
    setError("");
    setSuccess("");
  };

  const renderValue = (value) => {
    if (value === null || value === undefined || value === "") {
      return "Not identified";
    }

    if (Array.isArray(value)) {
      return value.length ? value.join(", ") : "None identified";
    }

    if (typeof value === "object") {
      return JSON.stringify(value);
    }

    return String(value);
  };

  const renderList = (items, type) => {
    if (!Array.isArray(items) || items.length === 0) {
      return <p className="workspace-muted">No items were identified.</p>;
    }

    return (
      <div className="workspace-recognition-list">
        {items.map((item, index) => (
          <article
            className="workspace-recognition-item"
            key={`${item.name || type}-${index}`}
          >
            <div className="workspace-recognition-item-heading">
              <strong>{item.name || `Detected item ${index + 1}`}</strong>
              {item.identificationConfidence !== undefined && (
                <span>
                  {formatConfidence(item.identificationConfidence)}
                </span>
              )}
            </div>

            {type === "food" ? (
              <div className="workspace-recognition-details">
                <p>Estimated portion: {renderValue(item.estimatedPortion)}</p>
                <p>Calories: {renderValue(item.estimatedCalories)} kcal</p>
                <p>Protein: {renderValue(item.estimatedProtein)} g</p>
                <p>Carbohydrates: {renderValue(item.estimatedCarbohydrates)} g</p>
                <p>Fat: {renderValue(item.estimatedFat)} g</p>
              </div>
            ) : (
              <div className="workspace-recognition-details">
                {Object.entries(item)
                  .filter(([key]) => key !== "name")
                  .map(([key, value]) => (
                    <p key={key}>
                      {key.replace(/([A-Z])/g, " $1")}: {renderValue(value)}
                    </p>
                  ))}
              </div>
            )}
          </article>
        ))}
      </div>
    );
  };

  return (
    <div className="scanner-workspace-page">
      <button
        className="workspace-back"
        onClick={() => navigate("/scans")}
      >
        <ArrowLeft size={17} />
        Back to Scan Center
      </button>

      <header className="workspace-heading">
        <div>
          <span className="scanner-eyebrow">AI SCAN CENTER</span>
          <h1>{config.title}</h1>
          <p>{config.description}</p>
        </div>

        <div className="workspace-icon">
          <ScanSearch size={27} />
        </div>
      </header>

      <div className="workspace-notice">
        <ScanSearch size={19} />
        <div>
          <strong>AI image recognition</strong>
          <p>
            Upload an image or capture a photo. The image will be sent
            to the configured vision model for recognition. Results
            may contain estimates and should be reviewed.
          </p>
        </div>
      </div>

      <div className="workspace-grid">
        <section className="workspace-panel">
          <h2>Capture image</h2>
          <p className="workspace-muted">
            Use your camera or upload an image.
          </p>

          <div className="workspace-preview">
            {image ? (
              <img src={imagePreview} alt="Selected scan" />
            ) : cameraOpen ? (
              <video ref={cameraRef} autoPlay muted playsInline />
            ) : (
              <div className="workspace-empty">
                <ImageIcon size={42} />
                <strong>No image selected</strong>
                <span>Choose a photo or open your camera.</span>
              </div>
            )}
          </div>

          <div className="workspace-actions">
            <button
              type="button"
              className="scanner-primary-button"
              onClick={() => fileRef.current?.click()}
              disabled={analyzing}
            >
              <Upload size={17} />
              Upload image
            </button>

            {!cameraOpen ? (
              <button
                type="button"
                className="scanner-secondary-button"
                onClick={startCamera}
                disabled={analyzing}
              >
                <Camera size={17} />
                Open camera
              </button>
            ) : (
              <button
                type="button"
                className="scanner-primary-button"
                onClick={capturePhoto}
              >
                <Camera size={17} />
                Capture photo
              </button>
            )}
          </div>

          {image && (
            <div className="workspace-file">
              <span>{imageName}</span>
              <button type="button" onClick={removeImage}>
                <Trash2 size={16} />
              </button>
            </div>
          )}

          <input
            ref={fileRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            hidden
            onChange={(event) => {
              chooseImage(event.target.files?.[0]);
              event.target.value = "";
            }}
          />

          <button
            type="button"
            className="scanner-primary-button workspace-save"
            onClick={analyzeImage}
            disabled={!image || analyzing || saving}
          >
            {analyzing ? (
              <LoaderCircle className="spin" size={18} />
            ) : (
              <ScanSearch size={18} />
            )}
            {analyzing ? "Analyzing image..." : "Analyze image"}
          </button>

          {result && (
            <button
              type="button"
              className="scanner-secondary-button workspace-save"
              onClick={analyzeImage}
              disabled={!image || analyzing}
            >
              <RefreshCw size={17} />
              Analyze again
            </button>
          )}
        </section>

        <section className="workspace-panel">
          <h2>Recognition results</h2>
          <p className="workspace-muted">
            Detected information will appear here after image analysis.
          </p>

          {analyzing && (
            <div className="workspace-empty">
              <LoaderCircle className="spin" size={36} />
              <strong>Analyzing your image</strong>
              <span>Recognizing visible objects and details...</span>
            </div>
          )}

          {!analyzing && !result && (
            <div className="workspace-empty">
              <ScanSearch size={40} />
              <strong>Waiting for image analysis</strong>
              <span>Upload an image and select Analyze image.</span>
            </div>
          )}

          {!analyzing && result && (
            <div className="workspace-results">
              <div className="workspace-result-status">
                <CheckCircle2 size={19} />
                Recognition completed
              </div>

              <div className="workspace-result-summary">
                <strong>Overall description</strong>
                <p>
                  {renderValue(
                    result.overallDescription || result.areaDescription
                  )}
                </p>
              </div>

              {scannerType === "food" &&
                renderList(result.items, "food")}

              {scannerType === "equipment" &&
                renderList(result.equipment, "equipment")}

              {scannerType === "gym-setup" && (
                <>
                  {renderList(result.equipment, "equipment")}

                  <div className="workspace-result-summary">
                    <strong>Layout observations</strong>
                    <p>{renderValue(result.layoutObservations)}</p>
                  </div>

                  <div className="workspace-result-summary">
                    <strong>Space observations</strong>
                    <p>{renderValue(result.spaceObservations)}</p>
                  </div>

                  <div className="workspace-result-summary">
                    <strong>Visible safety concerns</strong>
                    <p>{renderValue(result.visibleSafetyConcerns)}</p>
                  </div>
                </>
              )}

              <div className="workspace-result-summary">
                <strong>Confidence</strong>
                <p>{formatConfidence(result.confidence)}</p>
              </div>

              {result.limitations && (
                <div className="workspace-result-summary">
                  <strong>Limitations</strong>
                  <p>{renderValue(result.limitations)}</p>
                </div>
              )}

              {result.assumptions && (
                <div className="workspace-result-summary">
                  <strong>Assumptions</strong>
                  <p>{renderValue(result.assumptions)}</p>
                </div>
              )}
            </div>
          )}

          {error && (
            <div className="scanner-alert scanner-alert-error">
              <AlertCircle size={18} />
              {error}
            </div>
          )}

          {success && (
            <div className="scanner-alert scanner-alert-success">
              <CheckCircle2 size={18} />
              {success}
            </div>
          )}

          <button
            type="button"
            className="scanner-primary-button workspace-save"
            onClick={saveResult}
            disabled={!result || result.recognized !== true || saving || analyzing}
          >
            {saving ? (
              <LoaderCircle className="spin" size={18} />
            ) : (
              <Save size={18} />
            )}
            Save recognized results
          </button>
        </section>
      </div>
    </div>
  );
};

export default ScannerWorkspace;
