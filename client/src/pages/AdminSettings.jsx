
import { useEffect, useState } from "react";
import adminService from "../services/adminService";

const AdminSettings = () => {
  const [settings, setSettings] = useState({
    platformName: "WotkFlow",
    registrationEnabled: true,
    maintenanceMode: false,
    supportEmail: ""
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    const loadSettings = async () => {
      try {
        const response = await adminService.getSettings();

        if (response.settings) {
          setSettings({
            platformName: response.settings.platformName || "WotkFlow",
            registrationEnabled: response.settings.registrationEnabled,
            maintenanceMode: response.settings.maintenanceMode,
            supportEmail: response.settings.supportEmail || ""
          });
        }
      } catch (err) {
        setError(
          err.response?.data?.message || "Unable to load platform settings."
        );
      } finally {
        setLoading(false);
      }
    };

    loadSettings();
  }, []);

  const handleChange = (field, value) => {
    setSettings((current) => ({
      ...current,
      [field]: value
    }));
    setMessage("");
  };

  const handleSave = async (event) => {
    event.preventDefault();

    try {
      setSaving(true);
      setError("");
      setMessage("");

      const response = await adminService.updateSettings(settings);

      setSettings({
        platformName: response.settings.platformName,
        registrationEnabled: response.settings.registrationEnabled,
        maintenanceMode: response.settings.maintenanceMode,
        supportEmail: response.settings.supportEmail || ""
      });

      setMessage("Platform settings saved successfully.");
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to save platform settings."
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="admin-settings-loading">Loading settings...</div>;
  }

  return (
    <div className="admin-settings-page">
      <div className="admin-settings-header">
        <div>
          <span className="admin-settings-eyebrow">ADMINISTRATION</span>
          <h1>Platform Settings</h1>
          <p>Manage global WotkFlow configuration.</p>
        </div>
      </div>

      {error && <div className="admin-settings-error">{error}</div>}
      {message && <div className="admin-settings-success">{message}</div>}

      <form onSubmit={handleSave}>
        <section className="admin-settings-card">
          <div className="admin-settings-card-heading">
            <div>
              <h2>General Information</h2>
              <p>Configure the platform identity and support contact.</p>
            </div>
          </div>

          <div className="admin-settings-field">
            <label htmlFor="platformName">Platform Name</label>
            <input
              id="platformName"
              type="text"
              maxLength={60}
              value={settings.platformName}
              onChange={(event) =>
                handleChange("platformName", event.target.value)
              }
              required
            />
          </div>

          <div className="admin-settings-field">
            <label htmlFor="supportEmail">Support Email</label>
            <input
              id="supportEmail"
              type="email"
              value={settings.supportEmail}
              onChange={(event) =>
                handleChange("supportEmail", event.target.value)
              }
              placeholder="support@example.com"
            />
          </div>
        </section>

        <section className="admin-settings-card">
          <div className="admin-settings-card-heading">
            <div>
              <h2>Registration</h2>
              <p>Control whether new users can create accounts.</p>
            </div>
          </div>

          <label className="admin-settings-toggle">
            <span>
              <strong>Allow New Registrations</strong>
              <small>
                When disabled, new account creation is blocked by the server.
              </small>
            </span>

            <input
              type="checkbox"
              checked={settings.registrationEnabled}
              onChange={(event) =>
                handleChange("registrationEnabled", event.target.checked)
              }
            />
          </label>
        </section>

        <section className="admin-settings-card">
          <div className="admin-settings-card-heading">
            <div>
              <h2>Maintenance Mode</h2>
              <p>Save the platform maintenance status.</p>
            </div>
          </div>

          <label className="admin-settings-toggle">
            <span>
              <strong>Maintenance Mode</strong>
              <small>
                This setting is stored in the database. A site-wide maintenance
                access gate is not connected yet.
              </small>
            </span>

            <input
              type="checkbox"
              checked={settings.maintenanceMode}
              onChange={(event) =>
                handleChange("maintenanceMode", event.target.checked)
              }
            />
          </label>
        </section>

        <div className="admin-settings-actions">
          <button type="submit" disabled={saving}>
            {saving ? "Saving..." : "Save Settings"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default AdminSettings;
