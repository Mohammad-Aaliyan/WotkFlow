
import { useCallback, useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  RefreshCw,
  CheckCircle2,
  AlertCircle
} from "lucide-react";
import adminService from "../services/adminService";

const configs = {
  programs: {
    title: "Workout Management",
    description: "Create and manage official workout programs.",
    fields: [
      { name: "name", label: "Program name", required: true },
      { name: "description", label: "Description", type: "textarea" },
      { name: "category", label: "Category", defaultValue: "Strength" },
      {
        name: "difficulty",
        label: "Difficulty",
        type: "select",
        options: ["Beginner", "Intermediate", "Advanced"],
        defaultValue: "Beginner"
      },
      { name: "duration", label: "Duration (minutes)", type: "number", defaultValue: 30 },
      { name: "targetDaysPerWeek", label: "Days per week", type: "number", defaultValue: 3 },
      { name: "active", label: "Available to users", type: "checkbox", defaultValue: true }
    ]
  },
  foods: {
    title: "Food Management",
    description: "Manage official foods and their nutritional information.",
    fields: [
      { name: "name", label: "Food name", required: true },
      { name: "description", label: "Description", type: "textarea" },
      { name: "category", label: "Category", defaultValue: "Other" },
      { name: "servingSize", label: "Serving size", type: "number", defaultValue: 100 },
      { name: "servingUnit", label: "Serving unit", defaultValue: "g" },
      { name: "calories", label: "Calories (kcal)", type: "number", defaultValue: 0 },
      { name: "protein", label: "Protein (g)", type: "number", defaultValue: 0 },
      { name: "carbohydrates", label: "Carbohydrates (g)", type: "number", defaultValue: 0 },
      { name: "fat", label: "Fat (g)", type: "number", defaultValue: 0 },
      { name: "verified", label: "Nutrition data verified", type: "checkbox", defaultValue: true },
      { name: "active", label: "Available to users", type: "checkbox", defaultValue: true }
    ]
  },
  achievements: {
    title: "Achievement Management",
    description: "Manage official achievements, requirements and XP rewards.",
    fields: [
      { name: "key", label: "Unique key", required: true },
      { name: "title", label: "Achievement title", required: true },
      { name: "description", label: "Description", type: "textarea", required: true },
      {
        name: "category",
        label: "Category",
        type: "select",
        options: ["workout", "nutrition", "consistency", "goals", "milestone"],
        required: true
      },
      { name: "icon", label: "Icon name", defaultValue: "trophy" },
      { name: "xpReward", label: "XP reward", type: "number", defaultValue: 50 },
      { name: "requirement", label: "Required amount", type: "number", defaultValue: 1 },
      {
        name: "metric",
        label: "Requirement metric",
        type: "select",
        options: ["workouts", "foodLogs", "activeDays", "completedGoals", "totalXp"],
        required: true
      },
      { name: "active", label: "Available to users", type: "checkbox", defaultValue: true }
    ]
  }
};

const makeEmptyForm = (fields) => {
  const values = {};

  fields.forEach((field) => {
    values[field.name] = field.defaultValue ??
      (field.type === "checkbox" ? false : "");
  });

  return values;
};

const getName = (item) => item.name || item.title || item.key || "Untitled";

const AdminOfficialContent = ({ resource: resourceOverride }) => {
  const params = useParams();
  const resource = resourceOverride || params.resource;
  const config = configs[resource];

  const [items, setItems] = useState([]);
  const [exercises, setExercises] = useState([]);
  const [form, setForm] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const loadContent = useCallback(async () => {
    if (!config) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");

    try {
      const query = { limit: 100 };

      if (search.trim()) query.search = search.trim();
      if (status !== "all") query.status = status;

      const response = await adminService.getContent(resource, query);
      setItems(response.items || []);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load records.");
    } finally {
      setLoading(false);
    }
  }, [resource, config, search, status]);

  useEffect(() => {
    loadContent();
  }, [loadContent]);

  useEffect(() => {
    if (resource !== "programs") return;

    adminService.getContent("exercises", { limit: 100, status: "active" })
      .then((response) => setExercises(response.items || []))
      .catch(() => setExercises([]));
  }, [resource]);

  const openCreate = () => {
    setEditingId(null);
    setForm({
      ...makeEmptyForm(config.fields),
      ...(resource === "programs" ? { exercises: [] } : {})
    });
    setError("");
    setNotice("");
  };

  const openEdit = (item) => {
    const values = {};

    config.fields.forEach((field) => {
      values[field.name] = item[field.name] ?? field.defaultValue ??
        (field.type === "checkbox" ? false : "");
    });

    if (resource === "programs") {
      values.exercises = (item.exercises || []).map((entry) => ({
        exercise: entry.exercise?._id || entry.exercise || "",
        sets: entry.sets ?? 3,
        reps: entry.reps ?? 10,
        duration: entry.duration ?? 0,
        restSeconds: entry.restSeconds ?? 60
      }));
    }

    setEditingId(item._id);
    setForm(values);
    setError("");
    setNotice("");
  };

  const updateField = (name, value) => {
    setForm((previous) => ({ ...previous, [name]: value }));
  };

  const addProgramExercise = () => {
    updateField("exercises", [
      ...(form.exercises || []),
      { exercise: "", sets: 3, reps: 10, duration: 0, restSeconds: 60 }
    ]);
  };

  const updateProgramExercise = (index, field, value) => {
    const updated = [...(form.exercises || [])];
    updated[index] = { ...updated[index], [field]: value };
    updateField("exercises", updated);
  };

  const removeProgramExercise = (index) => {
    updateField(
      "exercises",
      form.exercises.filter((_, currentIndex) => currentIndex !== index)
    );
  };

  const closeForm = () => {
    setForm(null);
    setEditingId(null);
    setError("");
  };

  const submitForm = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    setNotice("");

    try {
      const payload = {};

      for (const field of config.fields) {
        let value = form[field.name];

        if (field.required && String(value ?? "").trim() === "") {
          throw new Error(`${field.label} is required.`);
        }

        if (field.type === "number") {
          value = Number(value);

          if (!Number.isFinite(value) || value < 0) {
            throw new Error(`${field.label} must be a non-negative number.`);
          }
        }

        payload[field.name] = value;
      }

      if (resource === "programs") {
        if (!form.exercises?.length) {
          throw new Error("Add at least one exercise to this program.");
        }

        payload.exercises = form.exercises.map((entry) => {
          if (!entry.exercise) {
            throw new Error("Select an exercise for every program entry.");
          }

          const sets = Number(entry.sets);
          const reps = Number(entry.reps);
          const duration = Number(entry.duration);
          const restSeconds = Number(entry.restSeconds);

          if (sets < 1 || reps < 1 || duration < 0 || restSeconds < 0) {
            throw new Error("Check the sets, reps, duration and rest values.");
          }

          return { exercise: entry.exercise, sets, reps, duration, restSeconds };
        });
      }

      if (editingId) {
        await adminService.updateContent(resource, editingId, payload);
        setNotice("Record updated successfully.");
      } else {
        await adminService.createContent(resource, payload);
        setNotice("Record created successfully.");
      }

      closeForm();
      await loadContent();
    } catch (err) {
      setError(err.response?.data?.message || err.message || "Unable to save record.");
    } finally {
      setSaving(false);
    }
  };

  const deleteItem = async (item) => {
    if (!window.confirm(`Delete "${getName(item)}"? This cannot be undone.`)) return;

    setError("");
    setNotice("");

    try {
      await adminService.deleteContent(resource, item._id);
      setNotice("Record deleted successfully.");
      await loadContent();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to delete record.");
    }
  };

  if (!config) {
    return <div className="admin-content-alert error">Unknown admin section.</div>;
  }

  return (
    <section className="admin-content-manager">
      <div className="admin-content-heading">
        <div>
          <h2>{config.title}</h2>
          <p>{config.description}</p>
        </div>

        <button className="admin-content-primary" onClick={openCreate}>
          <Plus size={18} /> Add new
        </button>
      </div>

      {notice && (
        <div className="admin-content-alert success">
          <CheckCircle2 size={18} /> {notice}
        </div>
      )}

      {error && (
        <div className="admin-content-alert error">
          <AlertCircle size={18} /> {error}
        </div>
      )}

      <div className="admin-content-toolbar">
        <div className="admin-content-search">
          <Search size={18} />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search records..."
          />
        </div>

        <select value={status} onChange={(event) => setStatus(event.target.value)}>
          <option value="all">All records</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>

        <button
          className="admin-content-icon-button"
          onClick={loadContent}
          aria-label="Refresh records"
        >
          <RefreshCw size={18} />
        </button>
      </div>

      {loading ? (
        <div className="admin-content-empty">Loading records...</div>
      ) : items.length === 0 ? (
        <div className="admin-content-empty">
          <h3>No records found</h3>
          <p>Try another search or add a new record.</p>
        </div>
      ) : (
        <div className="admin-content-list">
          {items.map((item) => (
            <article className="admin-content-item" key={item._id}>
              <div className="admin-content-item-info">
                <div className="admin-content-item-title">
                  <h3>{getName(item)}</h3>
                  <span className={item.active === false ? "inactive" : "active"}>
                    {item.active === false ? "Inactive" : "Active"}
                  </span>
                </div>

                <p>{item.description || item.category || "No description provided."}</p>

                <div className="admin-content-item-meta">
                  {item.category && <span>{item.category}</span>}
                  {item.difficulty && <span>{item.difficulty}</span>}
                  {item.duration && <span>{item.duration} min</span>}
                  {typeof item.xpReward === "number" && <span>{item.xpReward} XP</span>}
                  {typeof item.calories === "number" && <span>{item.calories} kcal</span>}
                  {resource === "programs" && <span>{item.exercises?.length || 0} exercises</span>}
                </div>
              </div>

              <div className="admin-content-item-actions">
                <button
                  className="admin-content-icon-button"
                  onClick={() => openEdit(item)}
                  aria-label={`Edit ${getName(item)}`}
                >
                  <Pencil size={17} />
                </button>
                <button
                  className="admin-content-icon-button danger"
                  onClick={() => deleteItem(item)}
                  aria-label={`Delete ${getName(item)}`}
                >
                  <Trash2 size={17} />
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {form && (
        <div className="admin-content-modal-backdrop">
          <section className="admin-content-modal">
            <div className="admin-content-modal-heading">
              <div>
                <h3>{editingId ? "Edit record" : "Create record"}</h3>
                <p>{config.title}</p>
              </div>
              <button
                className="admin-content-icon-button"
                onClick={closeForm}
                aria-label="Close form"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={submitForm}>
              <div className="admin-content-form-grid">
                {config.fields.map((field) => (
                  <label
                    key={field.name}
                    className={`admin-content-field ${
                      field.type === "textarea" ? "full" : ""
                    }`}
                  >
                    {field.type === "checkbox" ? (
                      <span className="admin-content-checkbox">
                        <input
                          type="checkbox"
                          checked={Boolean(form[field.name])}
                          onChange={(event) =>
                            updateField(field.name, event.target.checked)
                          }
                        />
                        {field.label}
                      </span>
                    ) : (
                      <>
                        <span>{field.label}{field.required ? " *" : ""}</span>

                        {field.type === "textarea" ? (
                          <textarea
                            rows={3}
                            required={field.required}
                            value={form[field.name] ?? ""}
                            onChange={(event) =>
                              updateField(field.name, event.target.value)
                            }
                          />
                        ) : field.type === "select" ? (
                          <select
                            required={field.required}
                            value={form[field.name] ?? ""}
                            onChange={(event) =>
                              updateField(field.name, event.target.value)
                            }
                          >
                            <option value="">Select an option</option>
                            {field.options.map((option) => (
                              <option key={option} value={option}>{option}</option>
                            ))}
                          </select>
                        ) : (
                          <input
                            type={field.type === "number" ? "number" : "text"}
                            min={field.type === "number" ? 0 : undefined}
                            required={field.required}
                            value={form[field.name] ?? ""}
                            onChange={(event) =>
                              updateField(field.name, event.target.value)
                            }
                          />
                        )}
                      </>
                    )}
                  </label>
                ))}
              </div>

              {resource === "programs" && (
                <div className="admin-content-program-exercises">
                  <div className="admin-content-section-heading">
                    <h4>Program exercises</h4>
                    <button
                      type="button"
                      className="admin-content-secondary"
                      onClick={addProgramExercise}
                    >
                      <Plus size={15} /> Add exercise
                    </button>
                  </div>

                  {(form.exercises || []).map((entry, index) => (
                    <div className="admin-content-program-row" key={index}>
                      <select
                        value={entry.exercise}
                        onChange={(event) =>
                          updateProgramExercise(index, "exercise", event.target.value)
                        }
                      >
                        <option value="">Select official exercise</option>
                        {exercises.map((exercise) => (
                          <option key={exercise._id} value={exercise._id}>
                            {exercise.name}
                          </option>
                        ))}
                      </select>

                      <input
                        type="number"
                        min="1"
                        aria-label="Sets"
                        placeholder="Sets"
                        value={entry.sets}
                        onChange={(event) =>
                          updateProgramExercise(index, "sets", event.target.value)
                        }
                      />

                      <input
                        type="number"
                        min="1"
                        aria-label="Reps"
                        placeholder="Reps"
                        value={entry.reps}
                        onChange={(event) =>
                          updateProgramExercise(index, "reps", event.target.value)
                        }
                      />

                      <input
                        type="number"
                        min="0"
                        aria-label="Duration in seconds"
                        placeholder="Duration (sec)"
                        value={entry.duration}
                        onChange={(event) =>
                          updateProgramExercise(index, "duration", event.target.value)
                        }
                      />

                      <input
                        type="number"
                        min="0"
                        aria-label="Rest seconds"
                        placeholder="Rest (sec)"
                        value={entry.restSeconds}
                        onChange={(event) =>
                          updateProgramExercise(index, "restSeconds", event.target.value)
                        }
                      />

                      <button
                        type="button"
                        className="admin-content-icon-button danger"
                        onClick={() => removeProgramExercise(index)}
                        aria-label="Remove exercise"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  ))}

                  {exercises.length === 0 && (
                    <p className="admin-content-help">
                      No active official exercises are available. Add exercises to the official exercise collection first.
                    </p>
                  )}
                </div>
              )}

              {error && (
                <div className="admin-content-alert error">
                  <AlertCircle size={18} /> {error}
                </div>
              )}

              <div className="admin-content-form-actions">
                <button
                  type="button"
                  className="admin-content-secondary"
                  onClick={closeForm}
                  disabled={saving}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="admin-content-primary"
                  disabled={saving}
                >
                  {saving ? "Saving..." : editingId ? "Save changes" : "Create"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </section>
  );
};

export default AdminOfficialContent;
