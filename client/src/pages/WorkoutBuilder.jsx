
import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Plus,
  Trash2,
  Save,
  Dumbbell,
  Sparkles,
  LoaderCircle,
  RefreshCw,
  CheckCircle2
} from "lucide-react";
import {
  exercises,
  saveWorkoutToApi
} from "../services/workoutService";
import customDataService from "../services/customDataService";

const QUEUE_KEY = "wotkflow_builder_exercises";

const createId = () =>
  globalThis.crypto?.randomUUID?.() ||
  `exercise-${Date.now()}-${Math.random().toString(36).slice(2)}`;

const getResponseData = (response) => {
  const data = response?.data ?? response;

  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.data)) return data.data;
  if (Array.isArray(data?.exercises)) return data.exercises;
  if (Array.isArray(data?.items)) return data.items;

  return [];
};

const normalizeExercise = (exercise) => {
  const duration = Number(
    exercise.duration ?? exercise.defaultDuration
  ) || 0;

  return {
    ...exercise,
    id: exercise.id || exercise._id || createId(),
    name: exercise.name || "Untitled exercise",
    category: exercise.category || "Other",
    difficulty: exercise.difficulty || "Beginner",
    equipment: Array.isArray(exercise.equipment)
      ? exercise.equipment.join(", ")
      : exercise.equipment || "No equipment",
    muscleGroups: Array.isArray(exercise.muscleGroups)
      ? exercise.muscleGroups
      : [],
    sets: Math.max(
      1,
      Number(exercise.sets ?? exercise.defaultSets) || 3
    ),
    reps: Math.max(
      1,
      Number.parseInt(
        String(exercise.reps ?? exercise.defaultReps ?? 10),
        10
      ) || 10
    ),
    duration,
    restSeconds: Math.max(
      0,
      Number(exercise.restSeconds ?? 60)
    ),
    instructions: exercise.instructions || "",
    estimatedCaloriesPerMinute:
      Number(exercise.estimatedCaloriesPerMinute) || 0,
    isCustom: Boolean(exercise.isCustom || exercise._id)
  };
};

const readExerciseQueue = () => {
  try {
    const stored = JSON.parse(
      localStorage.getItem(QUEUE_KEY) || "[]"
    );

    return Array.isArray(stored)
      ? stored.map((exercise) => ({
          ...normalizeExercise(exercise),
          instanceId: createId()
        }))
      : [];
  } catch {
    return [];
  }
};

const WorkoutBuilder = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("Strength");
  const [duration, setDuration] = useState(45);
  const [selected, setSelected] = useState(readExerciseQueue);
  const [customExercises, setCustomExercises] = useState([]);
  const [librarySearch, setLibrarySearch] = useState("");
  const [libraryCategory, setLibraryCategory] = useState("All");
  const [customLoading, setCustomLoading] = useState(true);
  const [customError, setCustomError] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  const loadCustomExercises = async () => {
    setCustomLoading(true);
    setCustomError("");

    try {
      const response = await customDataService.getExercises();
      const loadedExercises = getResponseData(response).map(
        (exercise) =>
          normalizeExercise({
            ...exercise,
            isCustom: true
          })
      );

      setCustomExercises(loadedExercises);
    } catch (err) {
      setCustomError(
        err.response?.data?.message ||
          "Your custom exercises could not be loaded."
      );
    } finally {
      setCustomLoading(false);
    }
  };

  useEffect(() => {
    loadCustomExercises();
  }, []);

  useEffect(() => {
    const queuedExercises = readExerciseQueue();
    const selectedExercise = location.state?.selectedExercise;

    const incomingExercises = selectedExercise
      ? [
          ...queuedExercises,
          {
            ...normalizeExercise(selectedExercise),
            instanceId: createId()
          }
        ]
      : queuedExercises;

    if (incomingExercises.length === 0) return;

    setSelected((current) => {
      const updated = [...current];

      incomingExercises.forEach((exercise) => {
        const alreadyAdded = updated.some(
          (item) =>
            String(item.id) === String(exercise.id) &&
            String(item.id) !== "undefined"
        );

        if (!alreadyAdded) {
          updated.push({
            ...exercise,
            instanceId: exercise.instanceId || createId()
          });
        }
      });

      return updated;
    });

    localStorage.removeItem(QUEUE_KEY);

    setMessage("Your selected library exercises have been imported.");

    if (selectedExercise) {
      navigate(location.pathname, {
        replace: true,
        state: null
      });
    }
  }, [location.state, location.pathname, navigate]);

  const allExercises = [
    ...exercises.map((exercise) => ({
      ...normalizeExercise(exercise),
      isCustom: false
    })),
    ...customExercises
  ];

  const filteredExercises = allExercises.filter((exercise) => {
    const matchesSearch =
      exercise.name.toLowerCase().includes(librarySearch.toLowerCase()) ||
      exercise.category.toLowerCase().includes(librarySearch.toLowerCase()) ||
      exercise.muscleGroups.join(" ").toLowerCase().includes(librarySearch.toLowerCase());

    const matchesCategory =
      libraryCategory === "All" ||
      exercise.category === libraryCategory;

    return matchesSearch && matchesCategory;
  });

  const addExercise = (exercise) => {
    const normalized = normalizeExercise(exercise);

    setSelected((current) => [
      ...current,
      {
        ...normalized,
        instanceId: createId()
      }
    ]);

    setMessage(`${normalized.name} added to your workout.`);
    setError("");
  };

  const updateExercise = (instanceId, field, value) => {
    setSelected((current) =>
      current.map((item) =>
        item.instanceId === instanceId
          ? {
              ...item,
              [field]: Number(value)
            }
          : item
      )
    );
  };

  const removeExercise = (instanceId) => {
    setSelected((current) =>
      current.filter((item) => item.instanceId !== instanceId)
    );
  };

  const handleSave = async (event) => {
    event.preventDefault();

    if (saving) return;

    setError("");
    setMessage("");

    if (!name.trim()) {
      setError("Please enter a workout name.");
      return;
    }

    if (selected.length === 0) {
      setError("Add at least one exercise.");
      return;
    }

    if (!Number.isFinite(Number(duration)) || Number(duration) < 5) {
      setError("Workout duration must be at least 5 minutes.");
      return;
    }

    const workout = {
      name: name.trim(),
      description: description.trim(),
      category,
      duration: Number(duration),
      exercises: selected.map(
        ({ instanceId, ...exercise }) => ({
          ...exercise,
          sets: Number(exercise.sets) || 3,
          reps: Number(exercise.reps) || 10,
          duration: Number(exercise.duration) || 0,
          restSeconds: Number(exercise.restSeconds) || 0,
          muscleGroups: Array.isArray(exercise.muscleGroups)
            ? exercise.muscleGroups
            : []
        })
      )
    };

    try {
      setSaving(true);
      await saveWorkoutToApi(workout);
      localStorage.removeItem(QUEUE_KEY);

      navigate("/workouts", {
        state: {
          message: "Your workout was saved successfully."
        }
      });
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Could not save your workout. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="workout-page">
      <Link to="/workouts" className="back-link">
        <ArrowLeft size={17} />
        Back to workouts
      </Link>

      <div className="page-heading-row builder-heading">
        <div>
          <span className="section-label">CUSTOM TRAINING</span>
          <h1>Workout Builder</h1>
          <p>Create a routine that works for your goals.</p>
        </div>

        <Link to="/exercise-library" className="secondary-button">
          <Dumbbell size={17} />
          Manage exercises
        </Link>
      </div>

      {message && (
        <div className="exercise-library-message success">
          <CheckCircle2 size={17} />
          {message}
        </div>
      )}

      {error && (
        <div className="form-error">
          {error}
        </div>
      )}

      <form className="builder-layout" onSubmit={handleSave}>
        <div className="builder-main">
          <section className="builder-panel">
            <h2>Workout details</h2>

            <label>Workout name</label>
            <input
              className="standard-input"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="e.g. Upper Body Strength"
              maxLength={70}
              disabled={saving}
            />

            <label>Description</label>
            <textarea
              className="standard-input"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="What do you want to achieve?"
              rows={3}
              disabled={saving}
            />

            <div className="builder-fields">
              <div>
                <label>Workout category</label>
                <select
                  className="standard-input"
                  value={category}
                  onChange={(event) => setCategory(event.target.value)}
                  disabled={saving}
                >
                  {[
                    "Strength",
                    "Cardio",
                    "Flexibility",
                    "Full Body",
                    "Recovery"
                  ].map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label>Duration (minutes)</label>
                <input
                  className="standard-input"
                  type="number"
                  min="5"
                  max="300"
                  value={duration}
                  onChange={(event) =>
                    setDuration(Number(event.target.value))
                  }
                  disabled={saving}
                />
              </div>
            </div>
          </section>

          <section className="builder-panel">
            <div className="builder-section-heading">
              <div>
                <h2>Selected exercises</h2>
                <p>{selected.length} movements added</p>
              </div>
            </div>

            {selected.length === 0 ? (
              <div className="builder-empty">
                <Dumbbell size={27} />
                <p>
                  Add exercises from the library to build your routine.
                </p>
              </div>
            ) : (
              <div className="selected-exercises">
                {selected.map((exercise, index) => (
                  <div
                    className="selected-exercise selected-exercise-expanded"
                    key={exercise.instanceId}
                  >
                    <div className="selected-exercise-number">
                      {index + 1}
                    </div>

                    <div className="selected-exercise-name">
                      <strong>{exercise.name}</strong>
                      <span>
                        {exercise.category}
                        {exercise.isCustom ? " · My exercise" : ""}
                      </span>
                    </div>

                    <div className="exercise-edit-field">
                      <label>Sets</label>
                      <input
                        type="number"
                        min="1"
                        max="20"
                        value={exercise.sets}
                        onChange={(event) =>
                          updateExercise(
                            exercise.instanceId,
                            "sets",
                            event.target.value
                          )
                        }
                        disabled={saving}
                      />
                    </div>

                    <div className="exercise-edit-field">
                      <label>
                        {exercise.duration > 0 ? "Seconds" : "Reps"}
                      </label>
                      <input
                        type="number"
                        min="1"
                        max="500"
                        value={
                          exercise.duration > 0
                            ? exercise.duration
                            : exercise.reps
                        }
                        onChange={(event) =>
                          updateExercise(
                            exercise.instanceId,
                            exercise.duration > 0 ? "duration" : "reps",
                            event.target.value
                          )
                        }
                        disabled={saving}
                      />
                    </div>

                    <div className="exercise-edit-field exercise-rest-field">
                      <label>Rest (sec)</label>
                      <input
                        type="number"
                        min="0"
                        max="600"
                        value={exercise.restSeconds}
                        onChange={(event) =>
                          updateExercise(
                            exercise.instanceId,
                            "restSeconds",
                            event.target.value
                          )
                        }
                        disabled={saving}
                      />
                    </div>

                    <button
                      type="button"
                      className="icon-action danger-action"
                      onClick={() => removeExercise(exercise.instanceId)}
                      aria-label={`Remove ${exercise.name}`}
                      disabled={saving}
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        <aside className="builder-sidebar">
          <section className="builder-panel">
            <div className="builder-section-heading">
              <div>
                <h2>Exercise library</h2>
                <p className="builder-help">
                  Choose built-in or personal exercises.
                </p>
              </div>

              <button
                type="button"
                className="exercise-library-refresh"
                onClick={loadCustomExercises}
                disabled={customLoading || saving}
                aria-label="Refresh custom exercises"
              >
                {customLoading ? (
                  <LoaderCircle
                    size={15}
                    className="exercise-library-spinner"
                  />
                ) : (
                  <RefreshCw size={15} />
                )}
              </button>
            </div>

            <input
              className="standard-input builder-library-search"
              placeholder="Search exercises..."
              value={librarySearch}
              onChange={(event) => setLibrarySearch(event.target.value)}
              disabled={saving}
            />

            <select
              className="standard-input builder-library-filter"
              value={libraryCategory}
              onChange={(event) => setLibraryCategory(event.target.value)}
              disabled={saving}
            >
              <option value="All">All categories</option>
              <option value="Strength">Strength</option>
              <option value="Cardio">Cardio</option>
              <option value="Core">Core</option>
              <option value="Flexibility">Flexibility</option>
              <option value="Recovery">Recovery</option>
            </select>

            {customError && (
              <div className="exercise-library-message error">
                <span>{customError}</span>
                <button
                  type="button"
                  onClick={loadCustomExercises}
                  disabled={customLoading || saving}
                >
                  Retry
                </button>
              </div>
            )}

            {customLoading && (
              <div className="builder-library-loading">
                <LoaderCircle
                  size={17}
                  className="exercise-library-spinner"
                />
                Loading your custom exercises...
              </div>
            )}

            <div className="builder-exercise-list">
              {filteredExercises.map((exercise, index) => (
                <div
                  className="builder-exercise-item"
                  key={`${exercise.isCustom ? "custom" : "built-in"}-${exercise.id || index}`}
                >
                  <div>
                    <strong>{exercise.name}</strong>
                    <span>
                      {exercise.category} · {exercise.difficulty}
                    </span>

                    {exercise.isCustom && (
                      <small className="builder-custom-label">
                        <Sparkles size={11} />
                        My exercise
                      </small>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => addExercise(exercise)}
                    title={`Add ${exercise.name}`}
                    aria-label={`Add ${exercise.name}`}
                    disabled={saving}
                  >
                    <Plus size={18} />
                  </button>
                </div>
              ))}

              {!customLoading && filteredExercises.length === 0 && (
                <p className="builder-help">
                  No exercises match your search.
                </p>
              )}
            </div>

            <Link
              to="/exercise-library"
              className="builder-create-exercise-link"
            >
              <Plus size={15} />
              Create a custom exercise
            </Link>
          </section>

          <button
            className="primary-button builder-save"
            type="submit"
            disabled={saving}
          >
            {saving ? (
              <>
                <LoaderCircle
                  size={17}
                  className="exercise-library-spinner"
                />
                Saving workout...
              </>
            ) : (
              <>
                <Save size={17} />
                Save workout
              </>
            )}
          </button>
        </aside>
      </form>
    </div>
  );
};

export default WorkoutBuilder;
