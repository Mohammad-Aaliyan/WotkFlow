
import { useEffect, useState } from "react";
import { RefreshCw, Database, Package, ClipboardList } from "lucide-react";
import adminService from "../services/adminService";

const resourceConfig = {
  workouts: {
    title: "Workout Management",
    description: "Review workouts, workout sessions, and custom exercises.",
    icon: ClipboardList
  },
  nutrition: {
    title: "Nutrition Management",
    description: "Review custom foods, food logs, and meal plans.",
    icon: Package
  },
  scans: {
    title: "Scan Management",
    description: "Review scan records submitted through the Scan Center.",
    icon: Database
  },
  achievements: {
    title: "Achievement Management",
    description: "Review the achievements available on WotkFlow.",
    icon: Package
  }
};

const formatValue = (value) => {
  if (value === null || value === undefined || value === "") {
    return "—";
  }

  if (typeof value === "object") {
    if (Array.isArray(value)) {
      return value.length ? `${value.length} items` : "—";
    }

    return JSON.stringify(value);
  }

  if (typeof value === "boolean") {
    return value ? "Yes" : "No";
  }

  return String(value);
};

const getColumns = (records) => {
  const preferred = [
    "name",
    "title",
    "type",
    "category",
    "status",
    "createdAt"
  ];

  const keys = [...new Set(records.flatMap((record) => Object.keys(record)))];

  const visible = preferred.filter((key) => keys.includes(key));

  for (const key of keys) {
    if (
      visible.length >= 5 ||
      ["__v", "password", "updatedAt"].includes(key) ||
      key.startsWith("_")
    ) {
      continue;
    }

    if (!visible.includes(key)) {
      visible.push(key);
    }
  }

  return visible.slice(0, 5);
};

const AdminResourceManagement = ({ resource }) => {
  const config = resourceConfig[resource];
  const [sections, setSections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadData = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await adminService.getResource(resource);
      setSections(response.sections || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load management records."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [resource]);

  if (!config) {
    return <div className="admin-error-message">Invalid management section.</div>;
  }

  const Icon = config.icon;

  return (
    <div className="admin-resource-page">
      <div className="admin-page-heading">
        <div>
          <span className="admin-eyebrow">PLATFORM MANAGEMENT</span>
          <h1>{config.title}</h1>
          <p>{config.description}</p>
        </div>

        <button
          className="admin-secondary-button"
          onClick={loadData}
          disabled={loading}
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {error && <div className="admin-error-message">{error}</div>}

      {loading ? (
        <div className="admin-loading">Loading management records...</div>
      ) : sections.length === 0 ? (
        <div className="admin-empty-state">
          <Icon size={34} />
          <h3>No management records available</h3>
        </div>
      ) : (
        <div className="admin-resource-sections">
          {sections.map((section) => {
            const columns = getColumns(section.records || []);

            return (
              <section className="admin-table-container" key={section.name}>
                <div className="admin-table-header">
                  <div>
                    <h2>{section.name}</h2>
                    <p>
                      Showing the latest {section.records?.length || 0} records
                    </p>
                  </div>
                  <strong className="admin-resource-total">
                    {section.total} total
                  </strong>
                </div>

                {!section.records?.length ? (
                  <div className="admin-empty-state">
                    No records found in this collection.
                  </div>
                ) : (
                  <div className="admin-table-scroll">
                    <table className="admin-users-table">
                      <thead>
                        <tr>
                          {columns.map((column) => (
                            <th key={column}>{column}</th>
                          ))}
                        </tr>
                      </thead>

                      <tbody>
                        {section.records.map((record, index) => (
                          <tr key={record._id || index}>
                            {columns.map((column) => (
                              <td key={column}>
                                {column === "createdAt" && record[column]
                                  ? new Date(record[column]).toLocaleDateString()
                                  : formatValue(record[column])}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default AdminResourceManagement;
