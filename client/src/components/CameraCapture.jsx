
import { useEffect, useRef, useState } from "react";
import { Camera, CameraOff, RefreshCw } from "lucide-react";

export default function CameraCapture({ onCapture }) {
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const [cameraError, setCameraError] = useState("");
  const [active, setActive] = useState(false);
  const [facingMode, setFacingMode] = useState("environment");

  const stopCamera = () => {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    setActive(false);
  };

  const startCamera = async () => {
    setCameraError("");
    stopCamera();

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode },
        audio: false
      });

      streamRef.current = stream;

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }

      setActive(true);
    } catch {
      setCameraError(
        "Camera access failed. Allow camera permission or use image upload instead."
      );
    }
  };

  const capturePhoto = () => {
    const video = videoRef.current;

    if (!video || !video.videoWidth) return;

    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    const context = canvas.getContext("2d");
    context.drawImage(video, 0, 0, canvas.width, canvas.height);

    canvas.toBlob((blob) => {
      if (blob) {
        const file = new File([blob], "camera-capture.jpg", {
          type: "image/jpeg"
        });
        onCapture(file);
        stopCamera();
      }
    }, "image/jpeg", 0.9);
  };

  useEffect(() => {
    return () => {
      streamRef.current?.getTracks().forEach((track) => track.stop());
    };
  }, []);

  return (
    <div className="camera-capture">
      {active ? (
        <>
          <video
            ref={videoRef}
            className="camera-preview"
            autoPlay
            muted
            playsInline
          />

          <div className="camera-controls">
            <button type="button" onClick={capturePhoto}>
              <Camera size={17} /> Capture photo
            </button>

            <button
              type="button"
              className="camera-icon-button"
              onClick={() =>
                setFacingMode((current) =>
                  current === "environment" ? "user" : "environment"
                )
              }
              title="Switch camera"
            >
              <RefreshCw size={17} />
            </button>

            <button
              type="button"
              className="camera-icon-button"
              onClick={stopCamera}
              title="Stop camera"
            >
              <CameraOff size={17} />
            </button>
          </div>
        </>
      ) : (
        <button
          type="button"
          className="camera-start-button"
          onClick={startCamera}
        >
          <Camera size={20} />
          Open camera
        </button>
      )}

      {cameraError && (
        <p className="scanner-error">{cameraError}</p>
      )}
    </div>
  );
}
