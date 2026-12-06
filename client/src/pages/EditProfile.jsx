
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Save,
  UserRound,
  LoaderCircle,
  Camera,
  RefreshCw,
  CheckCircle2
} from "lucide-react";

import api from "../services/api";

const FITNESS_LEVELS = [
  { value: "beginner", label: "Beginner" },
  { value: "intermediate", label: "Intermediate" },
  { value: "advanced", label: "Advanced" }
];

const EditProfile = () => {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    username: "",
    bio: "",
    fitnessLevel: "beginner",
    avatar: ""
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [avatarFailed, setAvatarFailed] = useState(false);

  const loadProfile = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/profile");
      const profile =
        response.data?.profile ||
        response.data?.data?.profile ||
        response.data?.data;

      if (!profile || typeof profile !== "object") {
        throw new Error("Profile information was not returned.");
      }

      setForm({
        name: profile.name || "",
        username: profile.username || "",
        bio: profile.bio || "",
        fitnessLevel: String(profile.fitnessLevel || "beginner").toLowerCase(),
        avatar: profile.avatar || ""
      });
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Could not load your profile."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProfile();
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value
    }));

    setError("");

    if (name === "avatar") {
      setAvatarFailed(false);
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (saving) return;

    setError("");

    const name = form.name.trim();
    const username = form.username.trim().toLowerCase();
    const bio = form.bio.trim();
    const avatar = form.avatar.trim();
    const fitnessLevel = form.fitnessLevel.toLowerCase();

    if (!name || name.length > 60) {
      setError("Display name must contain between 1 and 60 characters.");
      return;
    }

    if (!/^[a-z0-9_]{3,20}$/.test(username)) {
      setError(
        "Username must be 3–20 characters using letters, numbers or underscores."
      );
      return;
    }

    if (bio.length > 250) {
      setError("Your description cannot exceed 250 characters.");
      return;
    }

    if (!FITNESS_LEVELS.some((level) => level.value === fitnessLevel)) {
      setError("Please select a valid fitness level.");
      return;
    }

    if (avatar) {
      try {
        const parsedUrl = new URL(avatar);

        if (!["http:", "https:"].includes(parsedUrl.protocol)) {
          throw new Error("Invalid URL");
        }
      } catch {
        setError("Please enter a valid HTTP or HTTPS image URL.");
        return;
      }
    }

    try {
      setSaving(true);

      await api.put("/profile", {
        name,
        username,
        bio,
        fitnessLevel,
        avatar
      });

      navigate("/profile", {
        replace: true,
        state: { profileUpdated: true }
      });
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Could not update your profile. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="edit-profile-loading">
        <LoaderCircle className="edit-profile-spinner" size={30} />
        <span>Loading your profile...</span>
      </div>
    );
  }

  if (error && !form.name && !form.username) {
    return (
      <div className="edit-profile-error">
        <UserRound size={34} />
        <h2>Unable to load profile</h2>
        <p>{error}</p>
        <button type="button" onClick={loadProfile}>
          <RefreshCw size={16} />
          Try again
        </button>
        <Link to="/profile">Back to profile</Link>
      </div>
    );
  }

  return (
    <main className="edit-profile-page">
      <div className="edit-profile-container">
        <Link to="/profile" className="edit-profile-back">
          <ArrowLeft size={17} />
          Back to profile
        </Link>

        <header className="edit-profile-heading">
          <span className="edit-profile-eyebrow">ACCOUNT SETTINGS</span>
          <h1>Edit your profile</h1>
          <p>Keep your personal and fitness information up to date.</p>
        </header>

        <form className="edit-profile-card" onSubmit={handleSubmit}>
          <div className="edit-profile-section-heading">
            <div>
              <h2>Personal information</h2>
              <p>Your profile details and fitness experience.</p>
            </div>
            <div className="edit-profile-section-icon">
              <UserRound size={20} />
            </div>
          </div>

          <div className="edit-profile-avatar-preview">
            <div className="edit-profile-avatar">
              {form.avatar && !avatarFailed ? (
                <img
                  src={form.avatar}
                  alt="Profile preview"
                  onError={() => setAvatarFailed(true)}
                />
              ) : (
                <span>{(form.name || "U").charAt(0).toUpperCase()}</span>
              )}
            </div>

            <div className="edit-profile-avatar-info">
              <strong>Profile picture</strong>
              <span>Preview your image using an image URL below.</span>
            </div>
          </div>

          <div className="edit-profile-grid">
            <div className="edit-profile-field">
              <label htmlFor="name">Display name</label>
              <input
                id="name"
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="Your name"
                maxLength={60}
                required
              />
            </div>

            <div className="edit-profile-field">
              <label htmlFor="username">Username</label>
              <div className="edit-profile-input-with-icon">
                <span className="edit-profile-at">@</span>
                <input
                  id="username"
                  name="username"
                  value={form.username}
                  onChange={handleChange}
                  placeholder="username"
                  minLength={3}
                  maxLength={20}
                  pattern="[a-zA-Z0-9_]+"
                  required
                />
              </div>
              <small>3–20 characters. Letters, numbers and underscores.</small>
            </div>

            <div className="edit-profile-field edit-profile-full">
              <label htmlFor="bio">About me</label>
              <textarea
                id="bio"
                name="bio"
                value={form.bio}
                onChange={handleChange}
                placeholder="Write a short introduction..."
                rows={4}
                maxLength={250}
              />
              <small className="edit-profile-character-count">
                {form.bio.length}/250 characters
              </small>
            </div>

            <div className="edit-profile-field">
              <label htmlFor="fitnessLevel">Fitness experience</label>
              <select
                id="fitnessLevel"
                name="fitnessLevel"
                value={form.fitnessLevel}
                onChange={handleChange}
              >
                {FITNESS_LEVELS.map((level) => (
                  <option key={level.value} value={level.value}>
                    {level.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="edit-profile-field">
              <label htmlFor="avatar">Profile image URL</label>
              <div className="edit-profile-input-with-icon">
                <Camera size={17} />
                <input
                  id="avatar"
                  name="avatar"
                  type="url"
                  value={form.avatar}
                  onChange={handleChange}
                  placeholder="https://example.com/image.jpg"
                />
              </div>
              <small>Use a publicly accessible HTTP or HTTPS image URL.</small>
            </div>
          </div>

          {error && (
            <div className="edit-profile-message error" role="alert">
              <span>{error}</span>
            </div>
          )}

          <div className="edit-profile-actions">
            <Link to="/profile" className="edit-profile-cancel">
              Cancel
            </Link>

            <button
              type="submit"
              className="edit-profile-save"
              disabled={saving}
            >
              {saving ? (
                <LoaderCircle className="edit-profile-spinner" size={17} />
              ) : (
                <Save size={17} />
              )}
              {saving ? "Saving changes..." : "Save changes"}
            </button>
          </div>
        </form>

        <div className="edit-profile-security-note">
          <CheckCircle2 size={17} />
          Your profile changes are saved to your WotkFlow account.
        </div>
      </div>
    </main>
  );
};

export default EditProfile;
