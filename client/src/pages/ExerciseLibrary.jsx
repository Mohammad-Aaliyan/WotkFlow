
import { useEffect, useMemo, useState } from "react";
import {
  Search,
  Plus,
  Dumbbell,
  Sparkles,
  Pencil,
  Trash2,
  X,
  LoaderCircle,
  CheckCircle2,
  Clock,
  Repeat,
  Save
} from "lucide-react";
import customDataService from "../services/customDataService";

const starterExercises = [
  {
    _id: "starter-1",
    name: "Push-ups",
    category: "Strength",
    difficulty: "Beginner",
    equipment: ["None"],
    muscleGroups: ["Chest", "Shoulders", "Triceps"],
    defaultSets: 3,
    defaultReps: 12,
    defaultDuration: 0,
    estimatedCaloriesPerMinute: 5,
    description: "A bodyweight exercise that develops upper-body strength."
  },
  {
    _id: "starter-2",
    name: "Bodyweight Squats",
    category: "Strength",
    difficulty: "Beginner",
    equipment: ["None"],
    muscleGroups: ["Quadriceps", "Glutes"],
    defaultSets: 3,
    defaultReps: 15,
    defaultDuration: 0,
    estimatedCaloriesPerMinute: 6,
    description: "A lower-body exercise that develops leg and hip strength."
  },
  {
    _id: "starter-3",
    name: "Plank",
    category: "Core",
    difficulty: "Beginner",
    equipment: ["None"],
    muscleGroups: ["Core", "Abdominals"],
    defaultSets: 3,
    defaultReps: 0,
    defaultDuration: 30,
    estimatedCaloriesPerMinute: 3,
    description: "An isometric exercise for core stability."
  },
  {
    _id: "starter-4",
    name: "Lunges",
    category: "Strength",
    difficulty: "Beginner",
    equipment: ["None"],
    muscleGroups: ["Quadriceps", "Glutes"],
    defaultSets: 3,
    defaultReps: 10,
    defaultDuration: 0,
    estimatedCaloriesPerMinute: 5,
    description: "A unilateral lower-body movement."
  },
  {
    _id: "starter-5",
    name: "Jumping Jacks",
    category: "Cardio",
    difficulty: "Beginner",
    equipment: ["None"],
    muscleGroups: ["Full Body"],
    defaultSets: 3,
    defaultReps: 0,
    defaultDuration: 45,
    estimatedCaloriesPerMinute: 8,
    description: "A cardio movement that increases heart rate."
  },
  {
    _id: "starter-6",
    name: "Dumbbell Bench Press",
    category: "Strength",
    difficulty: "Intermediate",
    equipment: ["Dumbbells", "Bench"],
    muscleGroups: ["Chest", "Triceps", "Shoulders"],
    defaultSets: 3,
    defaultReps: 10,
    defaultDuration: 0,
    estimatedCaloriesPerMinute: 5,
    description: "A pressing movement targeting the chest and arms."
  },
  {
    _id: "starter-7",
    name: "Dumbbell Rows",
    category: "Strength",
    difficulty: "Intermediate",
    equipment: ["Dumbbells"],
    muscleGroups: ["Back", "Biceps"],
    defaultSets: 3,
    defaultReps: 12,
    defaultDuration: 0,
    estimatedCaloriesPerMinute: 5,
    description: "A pulling movement that strengthens the back."
  },
  {
    _id: "starter-8",
    name: "Deadlift",
    category: "Strength",
    difficulty: "Advanced",
    equipment: ["Barbell"],
    muscleGroups: ["Back", "Glutes", "Hamstrings"],
    defaultSets: 3,
    defaultReps: 8,
    defaultDuration: 0,
    estimatedCaloriesPerMinute: 7,
    description: "A compound movement targeting the posterior chain."
  }
];

const emptyForm = {
  name: "",
  description: "",
  category: "Strength",
  equipment: "",
  muscleGroups: "",
  difficulty: "Beginner",
  defaultSets: 3,
  defaultReps: 10,
  defaultDuration: 0,
  estimatedCaloriesPerMinute: 5
};

function normalizeExercise(exercise) {
  return {
    ...exercise,
    equipment: Array.isArray(exercise.equipment)
      ? exercise.equipment
      : [],
    muscleGroups: Array.isArray(exercise.muscleGroups)
      ? exercise.muscleGroups
      : []
  };
}

function ExerciseLibrary() {
  const [customExercises, setCustomExercises] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [difficulty, setDifficulty] = useState("All");
  const [showForm, setShowForm] = useState(false);
  const [editingExercise, setEditingExercise] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const loadExercises = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await customDataService.getExercises();
      const exercises = Array.isArray(response)
        ? response
        : response.exercises || response.data || [];

      setCustomExercises(exercises.map(normalizeExercise));
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load your custom exercises. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadExercises();
  }, []);

  const allExercises = useMemo(
    () => [
      ...starterExercises.map((item) => ({
        ...item,
        isCustom: false
      })),
      ...customExercises.map((item) => ({
        ...item,
        isCustom: true
      }))
    ],
    [customExercises]
  );

  const filteredExercises = allExercises.filter((exercise) => {
    const matchesSearch =
      exercise.name.toLowerCase().includes(search.toLowerCase()) ||
      exercise.muscleGroups.join(" ").toLowerCase().includes(search.toLowerCase()) ||
      exercise.equipment.join(" ").toLowerCase().includes(search.toLowerCase());

    const matchesCategory =
      category === "All" || exercise.category === category;

    const matchesDifficulty =
      difficulty === "All" || exercise.difficulty === difficulty;

    return matchesSearch && matchesCategory && matchesDifficulty;
  });

  const openCreateForm = () => {
    setEditingExercise(null);
    setForm(emptyForm);
    setMessage("");
    setError("");
    setShowForm(true);
  };

  const openEditForm = (exercise) => {
    setEditingExercise(exercise);
    setForm({
      name: exercise.name || "",
      description: exercise.description || "",
      category: exercise.category || "Strength",
      equipment: (exercise.equipment || []).join(", "),
      muscleGroups: (exercise.muscleGroups || []).join(", "),
      difficulty: exercise.difficulty || "Beginner",
      defaultSets: exercise.defaultSets ?? 3,
      defaultReps: exercise.defaultReps ?? 10,
      defaultDuration: exercise.defaultDuration ?? 0,
      estimatedCaloriesPerMinute:
        exercise.estimatedCaloriesPerMinute ?? 5
    });
    setMessage("");
    setError("");
    setShowForm(true);
  };

  const updateField = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({
      ...current,
      [name]: value
    }));
  };

  const preparePayload = () => ({
    name: form.name.trim(),
    description: form.description.trim(),
    category: form.category,
    equipment: form.equipment
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean),
    muscleGroups: form.muscleGroups
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean),
    difficulty: form.difficulty,
    defaultSets: Number(form.defaultSets),
    defaultReps: Number(form.defaultReps),
    defaultDuration: Number(form.defaultDuration),
    estimatedCaloriesPerMinute: Number(
      form.estimatedCaloriesPerMinute
    )
  });

  const handleSave = async (event) => {
    event.preventDefault();
    setError("");
    setMessage("");

    if (!form.name.trim()) {
      setError("Please enter an exercise name.");
      return;
    }

    setSaving(true);

    try {
      const payload = preparePayload();

      if (editingExercise) {
        await customDataService.updateExercise(
          editingExercise._id,
          payload
        );
        setMessage("Exercise updated successfully.");
      } else {
        await customDataService.createExercise(payload);
        setMessage("Your custom exercise has been saved.");
      }

      setShowForm(false);
      setEditingExercise(null);
      setForm(emptyForm);
      await loadExercises();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to save this exercise. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleAIAnalyze = async () => {
    if (!form.name.trim()) {
      setError("Enter an exercise name before using AI.");
      return;
    }

    setAnalyzing(true);
    setError("");
    setMessage("");

    try {
      const response = await customDataService.analyzeExercise({
        name: form.name,
        description: form.description,
        category: form.category,
        equipment: form.equipment,
        muscleGroups: form.muscleGroups,
        difficulty: form.difficulty
      });

      const suggestion =
        response.exercise ||
        response.suggestion ||
        response.data ||
        response;

      setForm((current) => ({
        ...current,
        name: suggestion.name || current.name,
        description: suggestion.description || current.description,
        category: suggestion.category || current.category,
        equipment: Array.isArray(suggestion.equipment)
          ? suggestion.equipment.join(", ")
          : current.equipment,
        muscleGroups: Array.isArray(suggestion.muscleGroups)
          ? suggestion.muscleGroups.join(", ")
          : current.muscleGroups,
        difficulty: suggestion.difficulty || current.difficulty,
        defaultSets: suggestion.defaultSets ?? current.defaultSets,
        defaultReps: suggestion.defaultReps ?? current.defaultReps,
        defaultDuration:
          suggestion.defaultDuration ?? current.defaultDuration,
        estimatedCaloriesPerMinute:
          suggestion.estimatedCaloriesPerMinute ??
          current.estimatedCaloriesPerMinute
      }));

      setMessage(
        "AI suggestions generated. Review the details before saving."
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "AI exercise estimation failed. Check your AI configuration."
      );
    } finally {
      setAnalyzing(false);
    }
  };

  const handleDelete = async (exercise) => {
    if (!window.confirm(`Delete "${exercise.name}" from your library?`)) {
      return;
    }

    setError("");
    setMessage("");

    try {
      await customDataService.deleteExercise(exercise._id);
      setCustomExercises((current) =>
        current.filter((item) => item._id !== exercise._id)
      );
      setMessage("Custom exercise deleted.");
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to delete this exercise."
      );
    }
  };

  return (
    <div className="page-container exercise-library-page">
      <div className="page-heading exercise-library-heading">
        <div>
          <span className="eyebrow">YOUR TRAINING DATABASE</span>
          <h1>Exercise Library</h1>
          <p>
            Explore exercises or build your own personalized exercise library.
          </p>
        </div>

        <button className="primary-button" onClick={openCreateForm}>
          <Plus size={18} />
          Create Exercise
        </button>
      </div>

      {message && (
        <div className="exercise-message success">
          <CheckCircle2 size={17} />
          {message}
        </div>
      )}

      {error && (
        <div className="exercise-message error">
          {error}
        </div>
      )}

      <div className="exercise-library-toolbar">
        <div className="exercise-search">
          <Search size={19} />
          <input
            type="text"
            placeholder="Search exercises, muscles or equipment..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        <select
          value={category}
          onChange={(event) => setCategory(event.target.value)}
        >
          <option value="All">All categories</option>
          <option value="Strength">Strength</option>
          <option value="Cardio">Cardio</option>
          <option value="Core">Core</option>
          <option value="Flexibility">Flexibility</option>
          <option value="Recovery">Recovery</option>
        </select>

        <select
          value={difficulty}
          onChange={(event) => setDifficulty(event.target.value)}
        >
          <option value="All">All levels</option>
          <option value="Beginner">Beginner</option>
          <option value="Intermediate">Intermediate</option>
          <option value="Advanced">Advanced</option>
        </select>
      </div>

      <div className="exercise-library-count">
        <span>{filteredExercises.length} exercises</span>
        <span>{customExercises.length} created by you</span>
      </div>

      {loading ? (
        <div className="exercise-loading">
          <LoaderCircle className="spin" size={25} />
          Loading your exercise library...
        </div>
      ) : filteredExercises.length === 0 ? (
        <div className="exercise-empty">
          <Dumbbell size={34} />
          <h3>No exercises found</h3>
          <p>Try changing your search or create a custom exercise.</p>
        </div>
      ) : (
        <div className="exercise-library-grid">
          {filteredExercises.map((exercise) => (
            <article className="exercise-library-card" key={exercise._id}>
              <div className="exercise-card-top">
                <div className="exercise-card-icon">
                  <Dumbbell size={22} />
                </div>

                <div className="exercise-card-tags">
                  {exercise.isCustom && (
                    <span className="custom-exercise-tag">MY EXERCISE</span>
                  )}
                  <span className="exercise-category-tag">
                    {exercise.category}
                  </span>
                </div>
              </div>

              <h3>{exercise.name}</h3>
              <p className="exercise-card-description">
                {exercise.description || "No description provided."}
              </p>

              <div className="exercise-card-meta">
                <span>{exercise.difficulty}</span>
                <span>
                  <Repeat size={14} />
                  {exercise.defaultSets || 0} sets
                </span>
                <span>
                  <Clock size={14} />
                  {exercise.defaultDuration > 0
                    ? `${exercise.defaultDuration}s`
                    : `${exercise.defaultReps || 0} reps`}
                </span>
              </div>

              <div className="exercise-card-details">
                <div>
                  <span>Muscle groups</span>
                  <p>
                    {exercise.muscleGroups.length
                      ? exercise.muscleGroups.join(", ")
                      : "Not specified"}
                  </p>
                </div>
                <div>
                  <span>Equipment</span>
                  <p>
                    {exercise.equipment.length
                      ? exercise.equipment.join(", ")
                      : "None"}
                  </p>
                </div>
              </div>

              {exercise.isCustom && (
                <div className="exercise-card-actions">
                  <button onClick={() => openEditForm(exercise)}>
                    <Pencil size={15} />
                    Edit
                  </button>
                  <button
                    className="delete-exercise-button"
                    onClick={() => handleDelete(exercise)}
                  >
                    <Trash2 size={15} />
                    Delete
                  </button>
                </div>
              )}
            </article>
          ))}
        </div>
      )}

      {showForm && (
        <div
          className="exercise-modal-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !saving && !analyzing) {
              setShowForm(false);
            }
          }}
        >
          <div className="exercise-modal">
            <div className="exercise-modal-heading">
              <div>
                <span className="eyebrow">CUSTOM EXERCISE</span>
                <h2>
                  {editingExercise ? "Edit Exercise" : "Create Exercise"}
                </h2>
              </div>
              <button
                className="exercise-modal-close"
                onClick={() => setShowForm(false)}
                disabled={saving || analyzing}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSave}>
              <div className="exercise-form-grid">
                <label className="exercise-form-full">
                  Exercise name
                  <input
                    name="name"
                    value={form.name}
                    onChange={updateField}
                    placeholder="e.g. Incline push-ups"
                    required
                  />
                </label>

                <label className="exercise-form-full">
                  Description
                  <textarea
                    name="description"
                    value={form.description}
                    onChange={updateField}
                    placeholder="Describe how the exercise is performed..."
                    rows="3"
                  />
                </label>

                <label>
                  Category
                  <select
                    name="category"
                    value={form.category}
                    onChange={updateField}
                  >
                    <option>Strength</option>
                    <option>Cardio</option>
                    <option>Core</option>
                    <option>Flexibility</option>
                    <option>Recovery</option>
                  </select>
                </label>

                <label>
                  Difficulty
                  <select
                    name="difficulty"
                    value={form.difficulty}
                    onChange={updateField}
                  >
                    <option>Beginner</option>
                    <option>Intermediate</option>
                    <option>Advanced</option>
                  </select>
                </label>

                <label className="exercise-form-full">
                  Equipment
                  <input
                    name="equipment"
                    value={form.equipment}
                    onChange={updateField}
                    placeholder="Dumbbells, bench (separate with commas)"
                  />
                </label>

                <label className="exercise-form-full">
                  Muscle groups
                  <input
                    name="muscleGroups"
                    value={form.muscleGroups}
                    onChange={updateField}
                    placeholder="Chest, shoulders, triceps"
                  />
                </label>

                <label>
                  Sets
                  <input
                    type="number"
                    name="defaultSets"
                    min="0"
                    value={form.defaultSets}
                    onChange={updateField}
                  />
                </label>

                <label>
                  Reps
                  <input
                    type="number"
                    name="defaultReps"
                    min="0"
                    value={form.defaultReps}
                    onChange={updateField}
                  />
                </label>

                <label>
                  Duration (seconds)
                  <input
                    type="number"
                    name="defaultDuration"
                    min="0"
                    value={form.defaultDuration}
                    onChange={updateField}
                  />
                </label>

                <label>
                  Estimated calories/min
                  <input
                    type="number"
                    name="estimatedCaloriesPerMinute"
                    min="0"
                    step="0.1"
                    value={form.estimatedCaloriesPerMinute}
                    onChange={updateField}
                  />
                </label>
              </div>

              <div className="exercise-ai-note">
                <Sparkles size={17} />
                AI estimates are suggestions, not verified exercise measurements.
                Review them before saving.
              </div>

              {error && (
                <div className="exercise-message error">{error}</div>
              )}

              {message && (
                <div className="exercise-message success">{message}</div>
              )}

              <div className="exercise-modal-actions">
                <button
                  type="button"
                  className="secondary-button"
                  onClick={handleAIAnalyze}
                  disabled={analyzing || saving}
                >
                  {analyzing ? (
                    <LoaderCircle className="spin" size={17} />
                  ) : (
                    <Sparkles size={17} />
                  )}
                  {analyzing ? "Generating..." : "AI Estimate"}
                </button>

                <button
                  type="submit"
                  className="primary-button"
                  disabled={saving || analyzing}
                >
                  {saving ? (
                    <LoaderCircle className="spin" size={17} />
                  ) : (
                    <Save size={17} />
                  )}
                  {saving ? "Saving..." : "Save Exercise"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default ExerciseLibrary;
