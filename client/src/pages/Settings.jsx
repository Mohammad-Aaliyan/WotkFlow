import { useEffect, useState } from "react";
import {
  Settings as SettingsIcon,
  Palette,
  Ruler,
  Target,
  Bell,
  Shield,
  Lock,
  Save,
  LoaderCircle
} from "lucide-react";

import api from "../services/api";

const Settings = () => {
  const [settings, setSettings] = useState({
    theme: "light",
    units: "metric",
    weeklyWorkoutGoal: 4,
    notifications: {
      workoutReminders: true,
      achievementAlerts: true,
      coachUpdates: true,
      weeklySummary: true
    },
    privacy: {
      profileVisibility: "public",
      showOnLeaderboard: true
    }
  });

  const [password, setPassword] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: ""
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const loadSettings = async () => {
      try {
        const response = await api.get("/settings");

        if (response.data.settings) {
          setSettings((previous) => ({
            ...previous,
            ...response.data.settings,
            notifications: {
              ...previous.notifications,
              ...response.data.settings.notifications
            },
            privacy: {
              ...previous.privacy,
              ...response.data.settings.privacy
            }
          }));
        }
      } catch (err) {
        setError(
          err.response?.data?.message || "Could not load settings."
        );
      } finally {
        setLoading(false);
      }
    };

    loadSettings();
  }, []);

  const updateSetting = (key, value) => {
    setSettings((previous) => ({
      ...previous,
      [key]: value
    }));
  };

  const updateNestedSetting = (section, key, value) => {
    setSettings((previous) => ({
      ...previous,
      [section]: {
        ...previous[section],
        [key]: value
      }
    }));
  };

  const saveSettings = async () => {
    setSaving(true);
    setError("");
    setMessage("");

    try {
      const response = await api.put("/settings", settings);

      setSettings((previous) => ({
        ...previous,
        ...response.data.settings
      }));

      setMessage("Your settings have been saved.");
    } catch (err) {
      setError(
        err.response?.data?.message || "Could not save settings."
      );
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordChange = async (event) => {
    event.preventDefault();

    setChangingPassword(true);
    setError("");
    setMessage("");

    try {
      const response = await api.put("/settings/password", password);

      setMessage(response.data.message || "Password changed successfully.");

      setPassword({
        currentPassword: "",
        newPassword: "",
        confirmPassword: ""
      });
    } catch (err) {
      setError(
        err.response?.data?.message || "Could not change password."
      );
    } finally {
      setChangingPassword(false);
    }
  };

  if (loading) {
    return (
      <div className="settings-loading">
        <LoaderCircle className="profile-spinner" size={28} />
        Loading settings...
      </div>
    );
  }

  return (
    <div className="settings-page">
      <div className="settings-heading">
        <span className="profile-eyebrow">PERSONALIZE YOUR EXPERIENCE</span>
        <h1>Settings</h1>
        <p>Manage your preferences, privacy and account security.</p>
      </div>

      {error && <div className="settings-message error">{error}</div>}
      {message && <div className="settings-message success">{message}</div>}

      <section className="settings-section">
        <div className="settings-section-heading">
          <Palette size={20} />
          <div>
            <h2>Appearance</h2>
            <p>Choose how WotkFlow looks.</p>
          </div>
        </div>

        <div className="settings-field">
          <label htmlFor="theme">Theme preference</label>
          <select
            id="theme"
            value={settings.theme}
            onChange={(event) => updateSetting("theme", event.target.value)}
          >
            <option value="light">Light</option>
            <option value="dark">Dark</option>
            <option value="system">Use system preference</option>
          </select>
        </div>
      </section>

      <section className="settings-section">
        <div className="settings-section-heading">
          <Ruler size={20} />
          <div>
            <h2>Measurement units</h2>
            <p>Choose your preferred measurement system.</p>
          </div>
        </div>

        <div className="settings-field">
          <label htmlFor="units">Units</label>
          <select
            id="units"
            value={settings.units}
            onChange={(event) => updateSetting("units", event.target.value)}
          >
            <option value="metric">Metric (kg, cm, km)</option>
            <option value="imperial">Imperial (lb, ft, mi)</option>
          </select>
        </div>
      </section>

      <section className="settings-section">
        <div className="settings-section-heading">
          <Target size={20} />
          <div>
            <h2>Training preferences</h2>
            <p>Set your weekly workout target.</p>
          </div>
        </div>

        <div className="settings-field">
          <label htmlFor="weeklyGoal">Weekly workout goal</label>
          <select
            id="weeklyGoal"
            value={settings.weeklyWorkoutGoal}
            onChange={(event) =>
              updateSetting("weeklyWorkoutGoal", Number(event.target.value))
            }
          >
            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14].map((number) => (
              <option key={number} value={number}>
                {number} workouts per week
              </option>
            ))}
          </select>
        </div>
      </section>

      <section className="settings-section">
        <div className="settings-section-heading">
          <Bell size={20} />
          <div>
            <h2>Notification preferences</h2>
            <p>Choose which notifications you want to receive.</p>
          </div>
        </div>

        {[
          ["workoutReminders", "Workout reminders", "Reminders about your planned workouts."],
          ["achievementAlerts", "Achievement alerts", "Updates when you unlock achievements."],
          ["coachUpdates", "AI coach updates", "Updates related to your AI coach."],
          ["weeklySummary", "Weekly summary", "A summary of your weekly activity."]
        ].map(([key, title, description]) => (
          <label className="settings-toggle" key={key}>
            <span>
              <strong>{title}</strong>
              <small>{description}</small>
            </span>
            <input
              type="checkbox"
              checked={settings.notifications[key]}
              onChange={(event) =>
                updateNestedSetting("notifications", key, event.target.checked)
              }
            />
          </label>
        ))}
      </section>

      <section className="settings-section">
        <div className="settings-section-heading">
          <Shield size={20} />
          <div>
            <h2>Privacy</h2>
            <p>Control how your profile and progress are displayed.</p>
          </div>
        </div>

        <div className="settings-field">
          <label htmlFor="visibility">Profile visibility</label>
          <select
            id="visibility"
            value={settings.privacy.profileVisibility}
            onChange={(event) =>
              updateNestedSetting(
                "privacy",
                "profileVisibility",
                event.target.value
              )
            }
          >
            <option value="public">Public</option>
            <option value="private">Private</option>
          </select>
        </div>

        <label className="settings-toggle">
          <span>
            <strong>Show me on the leaderboard</strong>
            <small>Allow your account to appear in leaderboard results.</small>
          </span>
          <input
            type="checkbox"
            checked={settings.privacy.showOnLeaderboard}
            onChange={(event) =>
              updateNestedSetting(
                "privacy",
                "showOnLeaderboard",
                event.target.checked
              )
            }
          />
        </label>
      </section>

      <section className="settings-section">
        <div className="settings-section-heading">
          <Lock size={20} />
          <div>
            <h2>Change password</h2>
            <p>Use a strong password to protect your account.</p>
          </div>
        </div>

        <form className="settings-password-form" onSubmit={handlePasswordChange}>
          <div className="settings-field">
            <label htmlFor="currentPassword">Current password</label>
            <input
              id="currentPassword"
              type="password"
              autoComplete="current-password"
              value={password.currentPassword}
              onChange={(event) =>
                setPassword({ ...password, currentPassword: event.target.value })
              }
              required
            />
          </div>

          <div className="settings-field">
            <label htmlFor="newPassword">New password</label>
            <input
              id="newPassword"
              type="password"
              autoComplete="new-password"
              minLength={8}
              value={password.newPassword}
              onChange={(event) =>
                setPassword({ ...password, newPassword: event.target.value })
              }
              required
            />
          </div>

          <div className="settings-field">
            <label htmlFor="confirmPassword">Confirm new password</label>
            <input
              id="confirmPassword"
              type="password"
              autoComplete="new-password"
              minLength={8}
              value={password.confirmPassword}
              onChange={(event) =>
                setPassword({ ...password, confirmPassword: event.target.value })
              }
              required
            />
          </div>

          <button
            type="submit"
            className="settings-save-button"
            disabled={changingPassword}
          >
            {changingPassword ? "Updating..." : "Update password"}
          </button>
        </form>
      </section>

      <div className="settings-footer">
        <button
          type="button"
          className="settings-save-button"
          onClick={saveSettings}
          disabled={saving}
        >
          {saving ? (
            <LoaderCircle className="profile-spinner" size={17} />
          ) : (
            <Save size={17} />
          )}
          {saving ? "Saving..." : "Save all settings"}
        </button>
      </div>
    </div>
  );
};

export default Settings;