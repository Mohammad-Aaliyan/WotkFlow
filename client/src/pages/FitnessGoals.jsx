
import { useEffect, useMemo, useState } from "react";
import {
  Target,
  Plus,
  Sparkles,
  Trash2,
  Pencil,
  X,
  LoaderCircle,
  CheckCircle2,
  CalendarDays,
  TrendingUp,
  Flag,
  RefreshCw
} from "lucide-react";
import customDataService from "../services/customDataService";

const categories = [
  "Weight",
  "Strength",
  "Endurance",
  "Nutrition",
  "Activity",
  "Other"
];

const emptyForm = {
  title: "",
  description: "",
  category: "Strength",
  startingValue: 0,
  targetValue: "",
  currentValue: 0,
  unit: "reps",
  targetDate: ""
};

const getList = (response, key) => {
  const data = response?.data ?? response;

  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.[key])) return data[key];
  if (Array.isArray(data?.data)) return data.data;
  return [];
};

const calculateProgress = (goal) => {
  const start = Number(goal.startingValue) || 0;
  const target = Number(goal.targetValue);
  const current = Number(goal.currentValue) || 0;

  if (!Number.isFinite(target) || target === start) {
    return current >= target ? 100 : 0;
  }

  const progress = ((current - start) / (target - start)) * 100;
  return Math.max(0, Math.min(100, Math.round(progress)));
};

const FitnessGoals = () => {
  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingGoal, setEditingGoal] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [suggestion, setSuggestion] = useState(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("active");

  const loadGoals = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await customDataService.getGoals();
      setGoals(getList(response, "goals"));
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load your goals. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadGoals();
  }, []);

  const activeGoals = useMemo(
    () => goals.filter((goal) => goal.status === "active"),
    [goals]
  );

  const completedGoals = useMemo(
    () => goals.filter((goal) => goal.status === "completed"),
    [goals]
  );

  const visibleGoals = useMemo(() => {
    if (filter === "active") {
      return goals.filter((goal) => goal.status === "active");
    }

    if (filter === "completed") {
      return goals.filter((goal) => goal.status === "completed");
    }

    return goals;
  }, [goals, filter]);

  const openCreate = () => {
    setEditingGoal(null);
    setForm(emptyForm);
    setSuggestion(null);
    setMessage("");
    setError("");
    setShowForm(true);
  };

  const openEdit = (goal) => {
    setEditingGoal(goal);
    setForm({
      title: goal.title || "",
      description: goal.description || "",
      category: goal.category || "Strength",
      startingValue: goal.startingValue ?? 0,
      targetValue: goal.targetValue ?? "",
      currentValue: goal.currentValue ?? 0,
      unit: goal.unit || "reps",
      targetDate: goal.targetDate
        ? new Date(goal.targetDate).toISOString().slice(0, 10)
        : ""
    });
    setSuggestion(null);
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

  const handleAIAnalyze = async () => {
    if (!form.title.trim()) {
      setError("Enter a goal title before requesting AI suggestions.");
      return;
    }

    setAnalyzing(true);
    setError("");
    setMessage("");
    setSuggestion(null);

    try {
      const response = await customDataService.analyzeGoal({
        title: form.title,
        description: form.description,
        category: form.category,
        startingValue: Number(form.startingValue),
        targetValue: Number(form.targetValue),
        currentValue: Number(form.currentValue),
        unit: form.unit,
        targetDate: form.targetDate
      });

      const result =
        response.suggestion ||
        response.analysis ||
        response.data ||
        response;

      setSuggestion(result);

      if (result.suggestions?.length) {
        setMessage("AI suggestions are ready. Review them before saving.");
      } else {
        setMessage("AI analysis completed. Review the result before saving.");
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "AI goal analysis failed. Check your AI configuration."
      );
    } finally {
      setAnalyzing(false);
    }
  };

  const handleSave = async (event) => {
    event.preventDefault();
    setError("");
    setMessage("");

    if (!form.title.trim()) {
      setError("Please enter a goal title.");
      return;
    }

    if (form.targetValue === "" || !Number.isFinite(Number(form.targetValue))) {
      setError("Enter a valid target value.");
      return;
    }

    if (!form.unit.trim()) {
      setError("Enter a unit for your goal.");
      return;
    }

    const payload = {
      title: form.title.trim(),
      description: form.description.trim(),
      category: form.category,
      startingValue: Number(form.startingValue),
      targetValue: Number(form.targetValue),
      currentValue: Number(form.currentValue),
      unit: form.unit.trim(),
      targetDate: form.targetDate || null
    };

    try {
      setSaving(true);

      if (editingGoal) {
        await customDataService.updateGoal(editingGoal._id, payload);
        setMessage("Goal updated successfully.");
      } else {
        await customDataService.createGoal(payload);
        setMessage("Your new goal has been saved.");
      }

      setShowForm(false);
      setEditingGoal(null);
      setSuggestion(null);
      setForm(emptyForm);
      await loadGoals();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to save your goal."
      );
    } finally {
      setSaving(false);
    }
  };

  const updateProgress = async (goal, value) => {
    const numericValue = Number(value);

    if (!Number.isFinite(numericValue)) return;

    try {
      setError("");

      const target = Number(goal.targetValue);
      const reached = target >= Number(goal.startingValue)
        ? numericValue >= target
        : numericValue <= target;

      await customDataService.updateGoal(goal._id, {
        currentValue: numericValue,
        status: reached ? "completed" : "active"
      });

      setGoals((current) =>
        current.map((item) =>
          item._id === goal._id
            ? {
                ...item,
                currentValue: numericValue,
                status: reached ? "completed" : "active"
              }
            : item
        )
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Could not update goal progress."
      );
    }
  };

  const changeStatus = async (goal, status) => {
    try {
      await customDataService.updateGoal(goal._id, { status });

      setGoals((current) =>
        current.map((item) =>
          item._id === goal._id ? { ...item, status } : item
        )
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Could not update this goal."
      );
    }
  };

  const deleteGoal = async (goal) => {
    if (!window.confirm(`Delete "${goal.title}"?`)) return;

    try {
      await customDataService.deleteGoal(goal._id);
      setGoals((current) =>
        current.filter((item) => item._id !== goal._id)
      );
      setMessage("Goal deleted.");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Could not delete this goal."
      );
    }
  };

  return (
    <div className="page-container fitness-goals-page">
      <div className="fitness-goals-heading">
        <div>
          <span className="eyebrow">YOUR PERSONAL PROGRESS</span>
          <h1>Fitness Goals</h1>
          <p>Set targets, track progress and build consistent habits.</p>
        </div>

        <button className="primary-button" onClick={openCreate}>
          <Plus size={18} />
          Create a goal
        </button>
      </div>

      {message && (
        <div className="goal-message success">
          <CheckCircle2 size={17} />
          {message}
        </div>
      )}

      {error && (
        <div className="goal-message error">
          {error}
        </div>
      )}

      <div className="goal-overview-grid">
        <div className="goal-overview-card">
          <div className="goal-overview-icon">
            <Target size={20} />
          </div>
          <span>All goals</span>
          <strong>{goals.length}</strong>
        </div>

        <div className="goal-overview-card">
          <div className="goal-overview-icon">
            <TrendingUp size={20} />
          </div>
          <span>Active goals</span>
          <strong>{activeGoals.length}</strong>
        </div>

        <div className="goal-overview-card">
          <div className="goal-overview-icon">
            <Flag size={20} />
          </div>
          <span>Completed goals</span>
          <strong>{completedGoals.length}</strong>
        </div>
      </div>

      <div className="fitness-goals-toolbar">
        <div>
          <h2>Your goals</h2>
          <p>Keep track of the targets you are working towards.</p>
        </div>

        <div className="goal-filter">
          <button
            className={filter === "active" ? "active" : ""}
            onClick={() => setFilter("active")}
          >
            Active
          </button>
          <button
            className={filter === "completed" ? "active" : ""}
            onClick={() => setFilter("completed")}
          >
            Completed
          </button>
          <button
            className={filter === "all" ? "active" : ""}
            onClick={() => setFilter("all")}
          >
            All
          </button>
        </div>
      </div>

      {loading ? (
        <div className="goal-empty">
          <LoaderCircle size={26} className="goal-spinner" />
          Loading your goals...
        </div>
      ) : visibleGoals.length === 0 ? (
        <div className="goal-empty">
          <Target size={35} />
          <h3>No goals here yet</h3>
          <p>Create a goal to start tracking your progress.</p>
          <button className="primary-button" onClick={openCreate}>
            <Plus size={17} />
            Create your first goal
          </button>
        </div>
      ) : (
        <div className="fitness-goals-list">
          {visibleGoals.map((goal) => {
            const progress = calculateProgress(goal);

            return (
              <article className="fitness-goal-card" key={goal._id}>
                <div className="fitness-goal-card-top">
                  <div className="goal-card-icon">
                    <Target size={21} />
                  </div>

                  <div className="goal-card-title">
                    <span>{goal.category}</span>
                    <h3>{goal.title}</h3>
                    {goal.description && <p>{goal.description}</p>}
                  </div>

                  <span
                    className={`goal-status goal-status-${goal.status}`}
                  >
                    {goal.status || "active"}
                  </span>
                </div>

                <div className="goal-progress-heading">
                  <span>Progress</span>
                  <strong>{progress}%</strong>
                </div>

                <div
                  className="goal-progress-track"
                  role="progressbar"
                  aria-valuenow={progress}
                  aria-valuemin="0"
                  aria-valuemax="100"
                >
                  <div
                    className="goal-progress-fill"
                    style={{ width: `${progress}%` }}
                  />
                </div>

                <div className="goal-values">
                  <div>
                    <span>Starting</span>
                    <strong>
                      {goal.startingValue} {goal.unit}
                    </strong>
                  </div>
                  <div>
                    <span>Current</span>
                    <strong>
                      {goal.currentValue} {goal.unit}
                    </strong>
                  </div>
                  <div>
                    <span>Target</span>
                    <strong>
                      {goal.targetValue} {goal.unit}
                    </strong>
                  </div>
                </div>

                <div className="goal-card-bottom">
                  {goal.targetDate && (
                    <span className="goal-target-date">
                      <CalendarDays size={15} />
                      Target:{" "}
                      {new Date(goal.targetDate).toLocaleDateString()}
                    </span>
                  )}

                  <div className="goal-card-actions">
                    {goal.status !== "completed" && (
                      <button
                        onClick={() => {
                          const value = window.prompt(
                            `Enter your current progress in ${goal.unit}:`,
                            String(goal.currentValue ?? 0)
                          );

                          if (value !== null && value.trim() !== "") {
                            updateProgress(goal, value);
                          }
                        }}
                      >
                        <TrendingUp size={15} />
                        Update
                      </button>
                    )}

                    <button onClick={() => openEdit(goal)}>
                      <Pencil size={15} />
                      Edit
                    </button>

                    {goal.status === "paused" && (
                      <button onClick={() => changeStatus(goal, "active")}>
                        Resume
                      </button>
                    )}

                    {goal.status === "active" && (
                      <button onClick={() => changeStatus(goal, "paused")}>
                        Pause
                      </button>
                    )}

                    <button
                      className="goal-delete-action"
                      onClick={() => deleteGoal(goal)}
                      aria-label={`Delete ${goal.title}`}
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {showForm && (
        <div className="goal-modal-overlay">
          <div className="goal-modal">
            <div className="goal-modal-heading">
              <div>
                <span className="eyebrow">GOAL SETUP</span>
                <h2>{editingGoal ? "Edit goal" : "Create a goal"}</h2>
              </div>

              <button
                className="goal-modal-close"
                onClick={() => setShowForm(false)}
                disabled={saving || analyzing}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSave}>
              <div className="goal-form-grid">
                <label className="goal-form-full">
                  Goal title
                  <input
                    name="title"
                    value={form.title}
                    onChange={updateField}
                    placeholder="e.g. Complete 20 push-ups"
                    required
                  />
                </label>

                <label className="goal-form-full">
                  Description
                  <textarea
                    name="description"
                    value={form.description}
                    onChange={updateField}
                    rows="3"
                    placeholder="Describe what you want to achieve..."
                  />
                </label>

                <label>
                  Category
                  <select
                    name="category"
                    value={form.category}
                    onChange={updateField}
                  >
                    {categories.map((category) => (
                      <option key={category}>{category}</option>
                    ))}
                  </select>
                </label>

                <label>
                  Unit
                  <input
                    name="unit"
                    value={form.unit}
                    onChange={updateField}
                    placeholder="kg, reps, minutes..."
                    required
                  />
                </label>

                <label>
                  Starting value
                  <input
                    type="number"
                    name="startingValue"
                    value={form.startingValue}
                    onChange={updateField}
                  />
                </label>

                <label>
                  Current value
                  <input
                    type="number"
                    name="currentValue"
                    value={form.currentValue}
                    onChange={updateField}
                  />
                </label>

                <label>
                  Target value
                  <input
                    type="number"
                    name="targetValue"
                    value={form.targetValue}
                    onChange={updateField}
                    required
                  />
                </label>

                <label>
                  Target date
                  <input
                    type="date"
                    name="targetDate"
                    value={form.targetDate}
                    onChange={updateField}
                  />
                </label>
              </div>

              {suggestion && (
                <div className="goal-ai-result">
                  <h3>
                    <Sparkles size={17} />
                    AI goal suggestions
                  </h3>

                  {Array.isArray(suggestion.suggestedMilestones) &&
                    suggestion.suggestedMilestones.length > 0 && (
                      <div>
                        <strong>Suggested milestones</strong>
                        <ul>
                          {suggestion.suggestedMilestones.map(
                            (item, index) => (
                              <li key={index}>
                                {typeof item === "string"
                                  ? item
                                  : item.title ||
                                    item.description ||
                                    JSON.stringify(item)}
                              </li>
                            )
                          )}
                        </ul>
                      </div>
                    )}

                  {Array.isArray(suggestion.suggestions) &&
                    suggestion.suggestions.length > 0 && (
                      <div>
                        <strong>Recommendations</strong>
                        <ul>
                          {suggestion.suggestions.map((item, index) => (
                            <li key={index}>
                              {typeof item === "string"
                                ? item
                                : item.description ||
                                  item.title ||
                                  JSON.stringify(item)}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                  {suggestion.calculationNotes && (
                    <p>{suggestion.calculationNotes}</p>
                  )}
                </div>
              )}

              {error && (
                <div className="goal-message error">{error}</div>
              )}

              <div className="goal-ai-disclaimer">
                AI suggestions are estimates. Review them and choose targets
                that are realistic for your circumstances.
              </div>

              <div className="goal-modal-actions">
                <button
                  type="button"
                  className="secondary-button"
                  onClick={handleAIAnalyze}
                  disabled={analyzing || saving}
                >
                  {analyzing ? (
                    <LoaderCircle size={17} className="goal-spinner" />
                  ) : (
                    <Sparkles size={17} />
                  )}
                  {analyzing ? "Analyzing..." : "AI suggestions"}
                </button>

                <button
                  type="submit"
                  className="primary-button"
                  disabled={saving || analyzing}
                >
                  {saving ? (
                    <LoaderCircle size={17} className="goal-spinner" />
                  ) : (
                    <CheckCircle2 size={17} />
                  )}
                  {saving ? "Saving..." : "Save goal"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default FitnessGoals;
