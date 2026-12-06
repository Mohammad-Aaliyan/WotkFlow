
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Activity,
  AlertCircle,
  ArrowLeft,
  Check,
  ChevronDown,
  Dumbbell,
  Edit3,
  Loader2,
  Plus,
  Search,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import {
  analyzeExercise,
  createExercise,
  deleteExercise,
  getExercises,
  updateExercise,
} from "../services/customDataService";

const CATEGORIES = [
  "Strength",
  "Cardio",
  "Flexibility",
  "Core",
  "Balance",
  "Plyometric",
  "Other",
];

const DIFFICULTIES = ["Beginner", "Intermediate", "Advanced"];

const EMPTY_FORM = {
  name: "",
  description: "",
  category: "Strength",
  equipment: "",
  muscleGroups: "",
  difficulty: "Beginner",
  defaultSets: 3,
  defaultReps: 12,
  defaultDuration: 0,
  estimatedCaloriesPerMinute: 5,
};

const styles = {
  page: {
    width: "100%",
    maxWidth: 1200,
    margin: "0 auto",
    padding: "28px 24px 48px",
    color: "var(--text-primary, #252c29)",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 16,
    flexWrap: "wrap",
    marginBottom: 28,
  },
  heading: {
    fontSize: 28,
    fontWeight: 750,
    letterSpacing: "-0.8px",
    margin: "0 0 7px",
  },
  subtitle: {
    color: "var(--text-secondary, #77827b)",
    fontSize: 14,
    margin: 0,
  },
  button: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    border: "none",
    borderRadius: 11,
    padding: "11px 16px",
    background: "#315e4b",
    color: "#fff",
    fontWeight: 650,
    fontSize: 13,
    cursor: "pointer",
  },
  secondaryButton: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
    border: "1px solid var(--border-color, #e1e8e0)",
    borderRadius: 10,
    padding: "10px 14px",
    background: "var(--card-bg, #fff)",
    color: "var(--text-primary, #252c29)",
    fontWeight: 600,
    fontSize: 13,
    cursor: "pointer",
  },
  card: {
    background: "var(--card-bg, #fff)",
    border: "1px solid var(--border-color, #e5eae4)",
    borderRadius: 17,
    padding: 22,
  },
  label: {
    display: "block",
    fontSize: 13,
    fontWeight: 650,
    marginBottom: 7,
    color: "var(--text-primary, #252c29)",
  },
  input: {
    width: "100%",
    boxSizing: "border-box",
    padding: "12px 13px",
    border: "1px solid var(--border-color, #dfe6df)",
    borderRadius: 10,
    background: "var(--input-bg, #fff)",
    color: "var(--text-primary, #252c29)",
    fontSize: 14,
    outline: "none",
  },
  muted: {
    color: "var(--text-secondary, #77827b)",
    fontSize: 12,
  },
  badge: {
    display: "inline-flex",
    alignItems: "center",
    borderRadius: 20,
    padding: "5px 9px",
    background: "#e9f0e8",
    color: "#315e4b",
    fontSize: 11,
    fontWeight: 700,
  },
};

function normalizeCategory(value) {
  if (!value) return "Other";

  const normalized = String(value).trim().toLowerCase();

  const match = CATEGORIES.find(
    (category) => category.toLowerCase() === normalized
  );

  if (match) return match;

  if (["moderate", "medium", "normal"].includes(normalized)) {
    return "Other";
  }

  if (["weight training", "weightlifting", "resistance"].includes(normalized)) {
    return "Strength";
  }

  if (["stretching", "mobility"].includes(normalized)) {
    return "Flexibility";
  }

  if (["running", "cycling", "walking"].includes(normalized)) {
    return "Cardio";
  }

  return "Other";
}

function normalizeDifficulty(value) {
  if (!value) return "Beginner";

  const normalized = String(value).trim().toLowerCase();

  if (["beginner", "easy", "basic"].includes(normalized)) {
    return "Beginner";
  }

  if (["advanced", "hard", "expert"].includes(normalized)) {
    return "Advanced";
  }

  return "Intermediate";
}

function getExerciseList(response) {
  if (Array.isArray(response)) return response;
  if (Array.isArray(response?.data)) return response.data;
  if (Array.isArray(response?.data?.exercises)) return response.data.exercises;
  if (Array.isArray(response?.exercises)) return response.exercises;
  return [];
}

function getExerciseData(response) {
  return response?.data?.data || response?.data || response;
}

function toFormData(exercise = {}) {
  return {
    name: exercise.name || "",
    description: exercise.description || "",
    category: normalizeCategory(exercise.category),
    equipment: Array.isArray(exercise.equipment)
      ? exercise.equipment.join(", ")
      : exercise.equipment || "",
    muscleGroups: Array.isArray(exercise.muscleGroups)
      ? exercise.muscleGroups.join(", ")
      : exercise.muscleGroups || "",
    difficulty: normalizeDifficulty(exercise.difficulty),
    defaultSets: exercise.defaultSets ?? 3,
    defaultReps: exercise.defaultReps ?? 12,
    defaultDuration: exercise.defaultDuration ?? 0,
    estimatedCaloriesPerMinute:
      exercise.estimatedCaloriesPerMinute ?? 5,
  };
}

function toPayload(form) {
  return {
    name: form.name.trim(),
    description: form.description.trim(),
    category: normalizeCategory(form.category),
    equipment: form.equipment
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean),
    muscleGroups: form.muscleGroups
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean),
    difficulty: normalizeDifficulty(form.difficulty),
    defaultSets: Number(form.defaultSets) || 0,
    defaultReps: Number(form.defaultReps) || 0,
    defaultDuration: Number(form.defaultDuration) || 0,
    estimatedCaloriesPerMinute:
      Number(form.estimatedCaloriesPerMinute) || 0,
  };
}

export default function CustomExercises() {
  const [exercises, setExercises] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [aiMessage, setAiMessage] = useState("");

  const loadExercises = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getExercises();
      setExercises(getExerciseList(response));
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load your custom exercises."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadExercises();
  }, [loadExercises]);

  const filteredExercises = useMemo(() => {
    return exercises.filter((exercise) => {
      const searchText = search.trim().toLowerCase();

      const matchesSearch =
        !searchText ||
        exercise.name?.toLowerCase().includes(searchText) ||
        exercise.description?.toLowerCase().includes(searchText) ||
        exercise.category?.toLowerCase().includes(searchText) ||
        (Array.isArray(exercise.muscleGroups)
          ? exercise.muscleGroups.join(" ").toLowerCase()
          : String(exercise.muscleGroups || "").toLowerCase()
        ).includes(searchText);

      const matchesCategory =
        categoryFilter === "All" ||
        normalizeCategory(exercise.category) === categoryFilter;

      return matchesSearch && matchesCategory;
    });
  }, [exercises, search, categoryFilter]);

  const updateField = (field, value) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const resetForm = () => {
    setForm(EMPTY_FORM);
    setEditingId(null);
    setShowForm(false);
    setAiMessage("");
    setError("");
  };

  const openCreateForm = () => {
    setForm(EMPTY_FORM);
    setEditingId(null);
    setShowForm(true);
    setError("");
    setSuccess("");
    setAiMessage("");
  };

  const openEditForm = (exercise) => {
    setForm(toFormData(exercise));
    setEditingId(exercise._id || exercise.id);
    setShowForm(true);
    setError("");
    setSuccess("");
    setAiMessage("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleAIAnalysis = async () => {
    if (!form.name.trim() && !form.description.trim()) {
      setError("Enter an exercise name or description before using AI.");
      return;
    }

    try {
      setAnalyzing(true);
      setError("");
      setAiMessage("");

      const response = await analyzeExercise({
        name: form.name.trim(),
        description: form.description.trim(),
        category: normalizeCategory(form.category),
        equipment: form.equipment,
        muscleGroups: form.muscleGroups,
        difficulty: normalizeDifficulty(form.difficulty),
      });

      const result = getExerciseData(response);

      if (!result || typeof result !== "object" || Array.isArray(result)) {
        throw new Error("The AI returned an invalid exercise response.");
      }

      setForm((previous) => ({
        ...previous,
        name: result.name || previous.name,
        description: result.description || previous.description,
        category: normalizeCategory(result.category || previous.category),
        equipment: Array.isArray(result.equipment)
          ? result.equipment.join(", ")
          : result.equipment || previous.equipment,
        muscleGroups: Array.isArray(result.muscleGroups)
          ? result.muscleGroups.join(", ")
          : result.muscleGroups || previous.muscleGroups,
        difficulty: normalizeDifficulty(
          result.difficulty || previous.difficulty
        ),
        defaultSets: result.defaultSets ?? previous.defaultSets,
        defaultReps: result.defaultReps ?? previous.defaultReps,
        defaultDuration:
          result.defaultDuration ?? previous.defaultDuration,
        estimatedCaloriesPerMinute:
          result.estimatedCaloriesPerMinute ??
          previous.estimatedCaloriesPerMinute,
      }));

      setAiMessage(
        "AI suggestions added. Review the details before saving."
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "AI could not generate exercise suggestions."
      );
    } finally {
      setAnalyzing(false);
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!form.name.trim()) {
      setError("Exercise name is required.");
      return;
    }

    if (Number(form.defaultSets) < 0 || Number(form.defaultReps) < 0) {
      setError("Sets and repetitions cannot be negative.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const payload = toPayload(form);

      if (editingId) {
        await updateExercise(editingId, payload);
        setSuccess("Exercise updated successfully.");
      } else {
        await createExercise(payload);
        setSuccess("Custom exercise created successfully.");
      }

      resetForm();
      await loadExercises();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to save the exercise. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (exercise) => {
    const id = exercise._id || exercise.id;

    if (!id) {
      setError("This exercise does not have a valid ID.");
      return;
    }

    const confirmed = window.confirm(
      `Are you sure you want to delete "${exercise.name}"?`
    );

    if (!confirmed) return;

    try {
      setDeletingId(id);
      setError("");
      setSuccess("");

      await deleteExercise(id);

      setExercises((previous) =>
        previous.filter((item) => (item._id || item.id) !== id)
      );

      if (editingId === id) resetForm();

      setSuccess("Exercise deleted successfully.");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to delete this exercise."
      );
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <main style={styles.page}>
      <header style={styles.header}>
        <div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 9,
              color: "#315e4b",
              fontSize: 12,
              fontWeight: 750,
              marginBottom: 9,
            }}
          >
            <Dumbbell size={16} />
            PERSONAL EXERCISE LIBRARY
          </div>

          <h1 style={styles.heading}>Custom Exercises</h1>
          <p style={styles.subtitle}>
            Create, manage, and personalize your own exercises.
          </p>
        </div>

        {!showForm && (
          <button style={styles.button} onClick={openCreateForm}>
            <Plus size={17} />
            Create exercise
          </button>
        )}
      </header>

      {error && (
        <div
          role="alert"
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            padding: 13,
            borderRadius: 11,
            background: "#fff0ed",
            color: "#a33d30",
            marginBottom: 18,
            fontSize: 13,
          }}
        >
          <AlertCircle size={17} />
          <span style={{ flex: 1 }}>{error}</span>
          <button
            onClick={() => setError("")}
            style={{ border: 0, background: "transparent", cursor: "pointer" }}
          >
            <X size={16} />
          </button>
        </div>
      )}

      {success && (
        <div
          role="status"
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            padding: 13,
            borderRadius: 11,
            background: "#e9f5eb",
            color: "#315e4b",
            marginBottom: 18,
            fontSize: 13,
          }}
        >
          <Check size={17} />
          {success}
          <button
            onClick={() => setSuccess("")}
            style={{
              marginLeft: "auto",
              border: 0,
              background: "transparent",
              cursor: "pointer",
            }}
          >
            <X size={16} />
          </button>
        </div>
      )}

      {showForm && (
        <section style={{ ...styles.card, marginBottom: 25 }}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: 12,
              marginBottom: 22,
            }}
          >
            <div>
              <h2 style={{ fontSize: 19, margin: "0 0 5px" }}>
                {editingId ? "Edit exercise" : "Create a custom exercise"}
              </h2>
              <p style={styles.subtitle}>
                Add your exercise details or let AI help you complete them.
              </p>
            </div>

            <button
              onClick={resetForm}
              style={{
                border: 0,
                background: "transparent",
                cursor: "pointer",
                color: "var(--text-secondary, #77827b)",
              }}
              aria-label="Close form"
            >
              <X size={21} />
            </button>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              flexWrap: "wrap",
              gap: 12,
              padding: 15,
              borderRadius: 12,
              background: "#edf3ed",
              marginBottom: 22,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 11 }}>
              <div
                style={{
                  width: 38,
                  height: 38,
                  display: "grid",
                  placeItems: "center",
                  borderRadius: 11,
                  background: "#dce9dd",
                  color: "#315e4b",
                }}
              >
                <Sparkles size={19} />
              </div>
              <div>
                <strong style={{ display: "block", fontSize: 13 }}>
                  AI exercise assistant
                </strong>
                <span style={styles.muted}>
                  Generate suggested exercise details.
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleAIAnalysis}
              disabled={analyzing}
              style={{
                ...styles.button,
                opacity: analyzing ? 0.65 : 1,
                cursor: analyzing ? "not-allowed" : "pointer",
              }}
            >
              {analyzing ? (
                <Loader2 size={16} className="spin" />
              ) : (
                <Sparkles size={16} />
              )}
              {analyzing ? "Generating..." : "Generate with AI"}
            </button>
          </div>

          {aiMessage && (
            <p
              style={{
                color: "#315e4b",
                background: "#edf5ed",
                padding: 11,
                borderRadius: 9,
                fontSize: 13,
                marginBottom: 18,
              }}
            >
              <Check size={15} style={{ verticalAlign: "middle", marginRight: 6 }} />
              {aiMessage}
            </p>
          )}

          <form onSubmit={handleSubmit}>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                gap: 17,
              }}
            >
              <div>
                <label style={styles.label}>Exercise name *</label>
                <input
                  style={styles.input}
                  value={form.name}
                  onChange={(e) => updateField("name", e.target.value)}
                  placeholder="e.g. Dumbbell shoulder press"
                  maxLength={100}
                  required
                />
              </div>

              <div>
                <label style={styles.label}>Category *</label>
                <select
                  style={styles.input}
                  value={form.category}
                  onChange={(e) =>
                    updateField("category", normalizeCategory(e.target.value))
                  }
                >
                  {CATEGORIES.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label style={styles.label}>Difficulty</label>
                <select
                  style={styles.input}
                  value={form.difficulty}
                  onChange={(e) =>
                    updateField(
                      "difficulty",
                      normalizeDifficulty(e.target.value)
                    )
                  }
                >
                  {DIFFICULTIES.map((difficulty) => (
                    <option key={difficulty} value={difficulty}>
                      {difficulty}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label style={styles.label}>Equipment</label>
                <input
                  style={styles.input}
                  value={form.equipment}
                  onChange={(e) => updateField("equipment", e.target.value)}
                  placeholder="Dumbbells, bench"
                />
                <span style={styles.muted}>Separate multiple items with commas.</span>
              </div>

              <div>
                <label style={styles.label}>Muscle groups</label>
                <input
                  style={styles.input}
                  value={form.muscleGroups}
                  onChange={(e) => updateField("muscleGroups", e.target.value)}
                  placeholder="Shoulders, triceps"
                />
                <span style={styles.muted}>Separate multiple groups with commas.</span>
              </div>

              <div>
                <label style={styles.label}>Estimated calories per minute</label>
                <input
                  style={styles.input}
                  type="number"
                  min="0"
                  max="100"
                  step="0.5"
                  value={form.estimatedCaloriesPerMinute}
                  onChange={(e) =>
                    updateField("estimatedCaloriesPerMinute", e.target.value)
                  }
                />
              </div>

              <div>
                <label style={styles.label}>Default sets</label>
                <input
                  style={styles.input}
                  type="number"
                  min="0"
                  max="100"
                  value={form.defaultSets}
                  onChange={(e) => updateField("defaultSets", e.target.value)}
                />
              </div>

              <div>
                <label style={styles.label}>Default repetitions</label>
                <input
                  style={styles.input}
                  type="number"
                  min="0"
                  max="1000"
                  value={form.defaultReps}
                  onChange={(e) => updateField("defaultReps", e.target.value)}
                />
              </div>

              <div>
                <label style={styles.label}>Default duration (seconds)</label>
                <input
                  style={styles.input}
                  type="number"
                  min="0"
                  max="86400"
                  value={form.defaultDuration}
                  onChange={(e) =>
                    updateField("defaultDuration", e.target.value)
                  }
                />
              </div>
            </div>

            <div style={{ marginTop: 18 }}>
              <label style={styles.label}>Description and instructions</label>
              <textarea
                style={{
                  ...styles.input,
                  minHeight: 110,
                  resize: "vertical",
                  fontFamily: "inherit",
                }}
                value={form.description}
                onChange={(e) => updateField("description", e.target.value)}
                placeholder="Describe how to perform this exercise..."
                maxLength={2000}
              />
            </div>

            <div
              style={{
                display: "flex",
                justifyContent: "flex-end",
                flexWrap: "wrap",
                gap: 10,
                marginTop: 22,
              }}
            >
              <button
                type="button"
                onClick={resetForm}
                style={styles.secondaryButton}
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={saving}
                style={{
                  ...styles.button,
                  opacity: saving ? 0.65 : 1,
                }}
              >
                {saving ? (
                  <Loader2 size={16} className="spin" />
                ) : (
                  <Check size={16} />
                )}
                {saving
                  ? "Saving..."
                  : editingId
                    ? "Save changes"
                    : "Create exercise"}
              </button>
            </div>
          </form>
        </section>
      )}

      <section>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 12,
            marginBottom: 17,
          }}
        >
          <div>
            <h2 style={{ fontSize: 19, margin: "0 0 5px" }}>
              Your exercises
            </h2>
            <p style={styles.subtitle}>
              {exercises.length} custom {exercises.length === 1 ? "exercise" : "exercises"}
            </p>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 9,
              flexWrap: "wrap",
            }}
          >
            <div style={{ position: "relative" }}>
              <Search
                size={16}
                style={{
                  position: "absolute",
                  left: 11,
                  top: "50%",
                  transform: "translateY(-50%)",
                  color: "#89938c",
                }}
              />
              <input
                style={{ ...styles.input, width: 210, paddingLeft: 35 }}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search exercises..."
              />
            </div>

            <div style={{ position: "relative" }}>
              <select
                style={{ ...styles.input, width: 155, paddingRight: 28 }}
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
              >
                <option value="All">All categories</option>
                {CATEGORIES.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
              <ChevronDown
                size={14}
                style={{
                  position: "absolute",
                  right: 10,
                  top: "50%",
                  transform: "translateY(-50%)",
                  pointerEvents: "none",
                  color: "#77827b",
                }}
              />
            </div>
          </div>
        </div>

        {loading ? (
          <div
            style={{
              ...styles.card,
              padding: 45,
              textAlign: "center",
              color: "#77827b",
            }}
          >
            <Loader2 size={25} className="spin" />
            <p>Loading your exercises...</p>
          </div>
        ) : filteredExercises.length === 0 ? (
          <div
            style={{
              ...styles.card,
              padding: "48px 20px",
              textAlign: "center",
            }}
          >
            <div
              style={{
                width: 58,
                height: 58,
                borderRadius: 17,
                background: "#e9f0e8",
                color: "#315e4b",
                display: "grid",
                placeItems: "center",
                margin: "0 auto 15px",
              }}
            >
              <Activity size={26} />
            </div>

            <h3 style={{ margin: "0 0 7px", fontSize: 17 }}>
              {search || categoryFilter !== "All"
                ? "No matching exercises"
                : "Your exercise library is empty"}
            </h3>

            <p style={{ ...styles.subtitle, marginBottom: 18 }}>
              {search || categoryFilter !== "All"
                ? "Try another search or category."
                : "Create your first custom exercise to get started."}
            </p>

            {!search && categoryFilter === "All" && (
              <button style={styles.button} onClick={openCreateForm}>
                <Plus size={16} />
                Create your first exercise
              </button>
            )}
          </div>
        ) : (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))",
              gap: 15,
            }}
          >
            {filteredExercises.map((exercise) => {
              const id = exercise._id || exercise.id;
              const equipment = Array.isArray(exercise.equipment)
                ? exercise.equipment
                : exercise.equipment
                  ? [exercise.equipment]
                  : [];
              const muscles = Array.isArray(exercise.muscleGroups)
                ? exercise.muscleGroups
                : exercise.muscleGroups
                  ? [exercise.muscleGroups]
                  : [];

              return (
                <article
                  key={id}
                  style={{
                    ...styles.card,
                    display: "flex",
                    flexDirection: "column",
                    minWidth: 0,
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "flex-start",
                      justifyContent: "space-between",
                      gap: 10,
                      marginBottom: 13,
                    }}
                  >
                    <div
                      style={{
                        width: 43,
                        height: 43,
                        flexShrink: 0,
                        borderRadius: 12,
                        background: "#e9f0e8",
                        color: "#315e4b",
                        display: "grid",
                        placeItems: "center",
                      }}
                    >
                      <Dumbbell size={21} />
                    </div>

                    <span style={styles.badge}>
                      {normalizeCategory(exercise.category)}
                    </span>
                  </div>

                  <h3
                    style={{
                      fontSize: 16,
                      fontWeight: 750,
                      margin: "0 0 7px",
                      overflowWrap: "anywhere",
                    }}
                  >
                    {exercise.name}
                  </h3>

                  <p
                    style={{
                      color: "var(--text-secondary, #77827b)",
                      fontSize: 13,
                      lineHeight: 1.55,
                      margin: "0 0 15px",
                      minHeight: 40,
                      overflowWrap: "anywhere",
                    }}
                  >
                    {exercise.description || "No description added."}
                  </p>

                  <div
                    style={{
                      display: "flex",
                      gap: 7,
                      flexWrap: "wrap",
                      marginBottom: 13,
                    }}
                  >
                    <span style={styles.badge}>
                      {normalizeDifficulty(exercise.difficulty)}
                    </span>
                    {muscles.slice(0, 3).map((muscle, index) => (
                      <span
                        key={`${muscle}-${index}`}
                        style={{
                          ...styles.badge,
                          background: "var(--surface-secondary, #f1f3f0)",
                          color: "var(--text-secondary, #647168)",
                        }}
                      >
                        {muscle}
                      </span>
                    ))}
                  </div>

                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "repeat(3, 1fr)",
                      gap: 7,
                      padding: "12px 0",
                      borderTop: "1px solid var(--border-color, #e8ece7)",
                      borderBottom: "1px solid var(--border-color, #e8ece7)",
                      marginBottom: 13,
                    }}
                  >
                    <div>
                      <strong style={{ display: "block", fontSize: 16 }}>
                        {exercise.defaultSets ?? 0}
                      </strong>
                      <span style={styles.muted}>Sets</span>
                    </div>
                    <div>
                      <strong style={{ display: "block", fontSize: 16 }}>
                        {exercise.defaultReps ?? 0}
                      </strong>
                      <span style={styles.muted}>Reps</span>
                    </div>
                    <div>
                      <strong style={{ display: "block", fontSize: 16 }}>
                        {exercise.defaultDuration ?? 0}s
                      </strong>
                      <span style={styles.muted}>Duration</span>
                    </div>
                  </div>

                  <div style={{ marginBottom: 14 }}>
                    <span style={styles.muted}>Equipment: </span>
                    <span style={{ fontSize: 12 }}>
                      {equipment.length ? equipment.join(", ") : "None specified"}
                    </span>
                  </div>

                  <div
                    style={{
                      display: "flex",
                      gap: 8,
                      marginTop: "auto",
                    }}
                  >
                    <button
                      onClick={() => openEditForm(exercise)}
                      style={{ ...styles.secondaryButton, flex: 1 }}
                    >
                      <Edit3 size={14} />
                      Edit
                    </button>

                    <button
                      onClick={() => handleDelete(exercise)}
                      disabled={deletingId === id}
                      aria-label={`Delete ${exercise.name}`}
                      style={{
                        ...styles.secondaryButton,
                        color: "#b34c42",
                        borderColor: "#f0d8d4",
                        padding: "10px 12px",
                        opacity: deletingId === id ? 0.5 : 1,
                      }}
                    >
                      {deletingId === id ? (
                        <Loader2 size={15} className="spin" />
                      ) : (
                        <Trash2 size={15} />
                      )}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}
