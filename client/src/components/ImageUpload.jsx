
import { useRef, useState } from "react";
import { ImagePlus, Upload, X } from "lucide-react";

export default function ImageUpload({ onSelect, file, onRemove }) {
  const inputRef = useRef(null);
  const [error, setError] = useState("");

  const handleFile = (selectedFile) => {
    setError("");

    if (!selectedFile) return;

    if (!selectedFile.type.startsWith("image/")) {
      setError("Please select an image file.");
      return;
    }

    if (selectedFile.size > 10 * 1024 * 1024) {
      setError("Image size must be 10 MB or less.");
      return;
    }

    onSelect(selectedFile);
  };

  return (
    <div className="image-upload">
      {file ? (
        <div className="upload-preview">
          <img src={URL.createObjectURL(file)} alt="Selected scan" />

          <button
            type="button"
            className="upload-remove"
            onClick={onRemove}
            aria-label="Remove image"
          >
            <X size={17} />
          </button>

          <span>{file.name}</span>
        </div>
      ) : (
        <button
          type="button"
          className="upload-dropzone"
          onClick={() => inputRef.current?.click()}
        >
          <div className="upload-icon">
            <ImagePlus size={25} />
          </div>

          <strong>Upload an image</strong>
          <span>Choose a photo from your device</span>
          <small>JPG, PNG, WEBP · Maximum 10 MB</small>

          <span className="upload-select-button">
            <Upload size={15} /> Browse files
          </span>
        </button>
      )}

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        hidden
        onChange={(event) => {
          handleFile(event.target.files?.[0]);
          event.target.value = "";
        }}
      />

      {error && <p className="scanner-error">{error}</p>}
    </div>
  );
}
