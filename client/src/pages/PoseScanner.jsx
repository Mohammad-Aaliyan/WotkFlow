
import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  FilesetResolver,
  PoseLandmarker,
  DrawingUtils
} from "@mediapipe/tasks-vision";
import {
  ArrowLeft,
  Camera,
  CameraOff,
  LoaderCircle,
  Play,
  RotateCcw,
  Save,
  Activity,
  CheckCircle2,
  AlertCircle
} from "lucide-react";
import { saveScan } from "../services/scannerService";

const scannerConfig = {
  "exercise-form": {
    title: "Exercise Form Analysis",
    description: "Track visible joint positions during an exercise.",
    mode: "form"
  },
  "rep-counter": {
    title: "Real-Time Rep Counter",
    description: "Count repetitions using live pose landmarks.",
    mode: "counter"
  },
  posture: {
    title: "Posture Analysis",
    description: "View body landmarks and basic alignment indicators.",
    mode: "posture"
  }
};

const exercises = {
  squat: {
    name: "Squat",
    instructions: "Keep your full body visible and face sideways to the camera.",
    getAngle: (points) => {
      const left = calculateAngle(points[23], points[25], points[27]);
      const right = calculateAngle(points[24], points[26], points[28]);
      return averageVisible(left, right);
    },
    down: 100,
    up: 155
  },
  pushup: {
    name: "Push-up",
    instructions: "Position the camera to show your shoulder, elbow and wrist.",
    getAngle: (points) => {
      const left = calculateAngle(points[11], points[13], points[15]);
      const right = calculateAngle(points[12], points[14], points[16]);
      return averageVisible(left, right);
    },
    down: 95,
    up: 155
  }
};

function calculateAngle(a, b, c) {
  if (!a || !b || !c) return null;

  const visibility = Math.min(
    a.visibility ?? 1,
    b.visibility ?? 1,
    c.visibility ?? 1
  );

  if (visibility < 0.45) return null;

  const radians =
    Math.atan2(c.y - b.y, c.x - b.x) -
    Math.atan2(a.y - b.y, a.x - b.x);

  let degrees = Math.abs((radians * 180) / Math.PI);

  if (degrees > 180) degrees = 360 - degrees;

  return degrees;
}

function averageVisible(a, b) {
  if (a === null && b === null) return null;
  if (a === null) return b;
  if (b === null) return a;
  return (a + b) / 2;
}

export default function PoseScanner() {
  const { scannerType } = useParams();
  const config = scannerConfig[scannerType] || scannerConfig["rep-counter"];

  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const landmarkerRef = useRef(null);
  const cameraRef = useRef(null);
  const animationRef = useRef(null);
  const drawingUtilsRef = useRef(null);
  const phaseRef = useRef("up");
  const countRef = useRef(0);
  const lastFrameRef = useRef(0);
  const landmarksRef = useRef(null);

  const [cameraActive, setCameraActive] = useState(false);
  const [loading, setLoading] = useState(false);
  const [modelReady, setModelReady] = useState(false);
  const [count, setCount] = useState(0);
  const [phase, setPhase] = useState("up");
  const [angle, setAngle] = useState(null);
  const [exercise, setExercise] = useState("squat");
  const [feedback, setFeedback] = useState("Start the camera to begin.");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [visible, setVisible] = useState(false);

  const stopCamera = useCallback(() => {
    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current);
      animationRef.current = null;
    }

    cameraRef.current?.getTracks().forEach((track) => track.stop());
    cameraRef.current = null;

    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }

    setCameraActive(false);
  }, []);

  const resetCounter = () => {
    countRef.current = 0;
    phaseRef.current = "up";
    setCount(0);
    setPhase("up");
    setAngle(null);
    setFeedback("Counter reset. Begin your next repetition.");
    setSaved(false);
  };

  useEffect(() => {
    let mounted = true;

    const loadModel = async () => {
      setLoading(true);
      setError("");

      try {
        const vision = await FilesetResolver.forVisionTasks(
          "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm"
        );

        const landmarker = await PoseLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath:
              "https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task",
            delegate: "GPU"
          },
          runningMode: "VIDEO",
          numPoses: 1,
          minPoseDetectionConfidence: 0.5,
          minTrackingConfidence: 0.5
        });

        if (!mounted) {
          landmarker.close();
          return;
        }

        landmarkerRef.current = landmarker;
        setModelReady(true);
      } catch (modelError) {
        if (mounted) {
          setError(
            "Pose model could not load. Check your internet connection and reload the page."
          );
        }
      } finally {
        if (mounted) setLoading(false);
      }
    };

    loadModel();

    return () => {
      mounted = false;
      stopCamera();
      landmarkerRef.current?.close();
      landmarkerRef.current = null;
    };
  }, [stopCamera]);

  const processPose = useCallback(() => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    const landmarker = landmarkerRef.current;

    if (
      !video ||
      !canvas ||
      !landmarker ||
      video.readyState < 2 ||
      video.currentTime === lastFrameRef.current
    ) {
      animationRef.current = requestAnimationFrame(processPose);
      return;
    }

    lastFrameRef.current = video.currentTime;

    const result = landmarker.detectForVideo(
      video,
      performance.now()
    );

    const ctx = canvas.getContext("2d");

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const landmarks = result.landmarks?.[0];

    if (landmarks) {
      landmarksRef.current = landmarks;
      setVisible(true);

      if (!drawingUtilsRef.current) {
        drawingUtilsRef.current = new DrawingUtils(ctx);
      }

      drawingUtilsRef.current.drawConnectors(
        landmarks,
        PoseLandmarker.POSE_CONNECTIONS,
        { color: "#75d6a1", lineWidth: 4 }
      );

      drawingUtilsRef.current.drawLandmarks(landmarks, {
        color: "#ffffff",
        fillColor: "#315e4b",
        lineWidth: 2,
        radius: 4
      });

      if (config.mode === "counter") {
        const selectedExercise = exercises[exercise];
        const currentAngle = selectedExercise.getAngle(landmarks);

        if (currentAngle !== null) {
          setAngle(Math.round(currentAngle));

          if (currentAngle < selectedExercise.down) {
            phaseRef.current = "down";
            setPhase("down");
            setFeedback("Good. Move through the lower position.");
          } else if (
            currentAngle > selectedExercise.up &&
            phaseRef.current === "down"
          ) {
            phaseRef.current = "up";
            countRef.current += 1;
            setCount(countRef.current);
            setPhase("up");
            setFeedback("Repetition counted. Keep a controlled pace.");
            setSaved(false);
          } else if (currentAngle > selectedExercise.up) {
            setFeedback("Ready position detected. Begin your repetition.");
          }
        } else {
          setFeedback("Move into view so the required joints can be detected.");
        }
      } else {
        const leftShoulder = landmarks[11];
        const rightShoulder = landmarks[12];
        const leftHip = landmarks[23];
        const rightHip = landmarks[24];

        const shoulderLevel =
          Math.abs(leftShoulder.y - rightShoulder.y);

        const hipLevel = Math.abs(leftHip.y - rightHip.y);

        if (shoulderLevel > 0.12 || hipLevel > 0.12) {
          setFeedback("Your visible shoulder or hip landmarks appear uneven.");
        } else {
          setFeedback("Both shoulder and hip landmarks are visible and relatively level.");
        }
      }
    } else {
      landmarksRef.current = null;
      setVisible(false);
      setFeedback("No full pose detected. Move into the camera frame.");
    }

    animationRef.current = requestAnimationFrame(processPose);
  }, [config.mode, exercise]);

  const startCamera = async () => {
    setError("");

    if (!modelReady) {
      setError("Wait for the pose model to finish loading.");
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: false,
        video: {
          facingMode: "user",
          width: { ideal: 1280 },
          height: { ideal: 720 }
        }
      });

      cameraRef.current = stream;
      videoRef.current.srcObject = stream;

      await videoRef.current.play();

      setCameraActive(true);
      setVisible(false);
      lastFrameRef.current = -1;

      animationRef.current = requestAnimationFrame(processPose);
    } catch {
      setError("Camera access failed. Allow camera permission in your browser.");
    }
  };

  const saveResult = async () => {
    setSaving(true);
    setError("");

    try {
      const result = {
        exercise: exercises[exercise].name,
        repetitions: count,
        lastJointAngle: angle,
        movementPhase: phase,
        poseDetected: visible,
        feedback,
        processing: "MediaPipe Pose Landmarker"
      };

      await saveScan({
        scannerType,
        title:
          config.mode === "counter"
            ? `${exercises[exercise].name} - ${count} reps`
            : config.title,
        status: "completed",
        source: "camera",
        result
      });

      setSaved(true);
    } catch (saveError) {
      setError(
        saveError.response?.data?.message ||
        "Could not save this scan."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="page-container pose-scanner-page">
      <Link to="/scans" className="scanner-back-link">
        <ArrowLeft size={17} /> Back to Scan Center
      </Link>

      <div className="barcode-heading">
        <div className="scanner-workspace-icon">
          <Activity size={26} />
        </div>
        <div>
          <span className="scan-eyebrow">MEDIAPIPE POSE TRACKING</span>
          <h1>{config.title}</h1>
          <p>{config.description}</p>
        </div>
      </div>

      <div className="pose-status-row">
        <span className={modelReady ? "pose-status ready" : "pose-status"}>
          {modelReady ? <CheckCircle2 size={15} /> : <LoaderCircle size={15} />}
          {modelReady ? "Pose model ready" : "Loading pose model"}
        </span>

        <span className={cameraActive ? "pose-status ready" : "pose-status"}>
          <Camera size={15} />
          {cameraActive ? "Camera active" : "Camera stopped"}
        </span>
      </div>

      <div className="pose-layout">
        <section className="pose-camera-panel">
          <div className="pose-video-stage">
            <video
              ref={videoRef}
              className="pose-video"
              playsInline
              muted
            />

            <canvas
              ref={canvasRef}
              className="pose-canvas"
            />

            {!cameraActive && (
              <div className="pose-camera-placeholder">
                <Activity size={43} />
                <h3>Pose tracking preview</h3>
                <p>Start your camera to display body landmarks.</p>
              </div>
            )}
          </div>

          <div className="pose-camera-actions">
            {!cameraActive ? (
              <button
                type="button"
                className="scanner-process-button"
                onClick={startCamera}
                disabled={!modelReady || loading}
              >
                <Play size={17} />
                Start pose tracking
              </button>
            ) : (
              <button
                type="button"
                className="scanner-process-button"
                onClick={stopCamera}
              >
                <CameraOff size={17} />
                Stop camera
              </button>
            )}

            {config.mode === "counter" && (
              <button
                type="button"
                className="pose-reset-button"
                onClick={resetCounter}
              >
                <RotateCcw size={16} /> Reset counter
              </button>
            )}
          </div>
        </section>

        <section className="pose-data-panel">
          {config.mode === "counter" ? (
            <>
              <h2>Rep counter</h2>

              <label className="barcode-input-label" htmlFor="pose-exercise">
                Exercise
              </label>

              <select
                id="pose-exercise"
                className="barcode-number-input"
                value={exercise}
                disabled={cameraActive}
                onChange={(event) => {
                  setExercise(event.target.value);
                  resetCounter();
                }}
              >
                <option value="squat">Squats</option>
                <option value="pushup">Push-ups</option>
              </select>

              <div className="pose-rep-card">
                <span>REPETITIONS</span>
                <strong>{count}</strong>
                <small>Completed repetitions</small>
              </div>

              <div className="pose-metric-row">
                <div>
                  <span>Joint angle</span>
                  <strong>{angle === null ? "--" : `${angle}°`}</strong>
                </div>
                <div>
                  <span>Movement phase</span>
                  <strong>{phase}</strong>
                </div>
              </div>
            </>
          ) : (
            <>
              <h2>Pose information</h2>

              <div className="pose-rep-card">
                <span>LANDMARK DETECTION</span>
                <strong>{visible ? "Active" : "Waiting"}</strong>
                <small>33-point pose model</small>
              </div>

              <div className="pose-metric-row">
                <div>
                  <span>Shoulders</span>
                  <strong>
                    {visible ? "Detected" : "Waiting"}
                  </strong>
                </div>
                <div>
                  <span>Hips</span>
                  <strong>
                    {visible ? "Detected" : "Waiting"}
                  </strong>
                </div>
              </div>
            </>
          )}

          <div className="pose-feedback">
            <span>LIVE FEEDBACK</span>
            <p>{feedback}</p>
          </div>

          <div className="pose-disclaimer">
            <AlertCircle size={17} />
            <p>
              This is a basic landmark-based demonstration, not a medical
              assessment or a guarantee of correct exercise technique.
              Camera angle, visibility and movement can affect results.
            </p>
          </div>

          <button
            type="button"
            className="scanner-save-button"
            onClick={saveResult}
            disabled={saving || !visible}
          >
            <Save size={17} />
            {saving ? "Saving..." : saved ? "Saved to scan history" : "Save session"}
          </button>

          {saved && (
            <Link to="/scan-history" className="pose-history-link">
              View scan history
            </Link>
          )}
        </section>
      </div>

      {error && (
        <div className="scanner-error-box">
          <AlertCircle size={17} /> {error}
        </div>
      )}
    </div>
  );
}
