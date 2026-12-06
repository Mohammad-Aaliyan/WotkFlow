
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Apple,
  Trash2,
  Plus,
  CalendarDays,
  RefreshCw,
  AlertCircle,
  ClipboardList,
  Flame,
  Beef,
  Wheat,
  Droplets,
  Utensils,
  Salad,
  Search,
  CheckCircle2
} from "lucide-react";

import {
  foodItems,
  getFoodLogsFromApi,
  addFoodLogToApi,
  deleteFoodLogFromApi
} from "../services/nutritionService";

import customDataService from "../services/customDataService";

const mealNames = ["Breakfast", "Lunch", "Dinner", "Snacks"];

const getResponseItems = (response) => {
  if (Array.isArray(response)) return response;
  if (Array.isArray(response?.data)) return response.data;
  if (Array.isArray(response?.foods)) return response.foods;
  if (Array.isArray(response?.items)) return response.items;
  return [];
};

const getLogId = (item) => item.logId || item._id || item.id;

const FoodDiary = () => {
  const [logs, setLogs] = useState([]);
  const [customFoods, setCustomFoods] = useState([]);
  const [foodId, setFoodId] = useState("");
  const [meal, setMeal] = useState("Breakfast");
  const [servings, setServings] = useState(1);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingIds, setDeletingIds] = useState([]);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const allFoods = useMemo(() => {
    const personalFoods = customFoods.map((food) => ({
      ...food,
      id: String(food._id || food.id),
      serving: food.serving || food.servingSize || "1 serving",
      carbs: Number(food.carbs ?? food.carbohydrates) || 0,
      protein: Number(food.protein) || 0,
      fat: Number(food.fat) || 0,
      calories: Number(food.calories) || 0,
      isCustom: true
    }));

    return [...foodItems, ...personalFoods];
  }, [customFoods]);

  const filteredFoods = useMemo(() => {
    const term = search.trim().toLowerCase();

    if (!term) return allFoods;

    return allFoods.filter((food) =>
      food.name?.toLowerCase().includes(term)
    );
  }, [allFoods, search]);

  const totals = useMemo(
    () =>
      logs.reduce(
        (total, item) => ({
          calories: total.calories + Number(item.calories || 0),
          protein: total.protein + Number(item.protein || 0),
          carbs: total.carbs + Number(item.carbs || 0),
          fat: total.fat + Number(item.fat || 0)
        }),
        {
          calories: 0,
          protein: 0,
          carbs: 0,
          fat: 0
        }
      ),
    [logs]
  );

  const loadData = async () => {
    try {
      setLoading(true);
      setError("");

      const [foodLogs, personalFoods] = await Promise.all([
        getFoodLogsFromApi(),
        customDataService.getFoods()
      ]);

      setLogs(Array.isArray(foodLogs) ? foodLogs : []);
      setCustomFoods(getResponseItems(personalFoods));
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to load your food diary. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const addSelectedFood = async (event) => {
    event.preventDefault();

    const food = allFoods.find(
      (item) => String(item.id) === String(foodId)
    );

    if (!food || Number(servings) <= 0) {
      setError("Choose a food and enter a valid serving amount.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setMessage("");

      const entry = await addFoodLogToApi(
        food,
        meal,
        Number(servings)
      );

      setLogs((current) => [...current, entry]);

      setFoodId("");
      setServings(1);
      setMessage(`${food.name} was added to your food diary.`);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to add this food entry."
      );
    } finally {
      setSaving(false);
    }
  };

  const removeEntry = async (logId) => {
    if (!logId || deletingIds.includes(logId)) return;

    try {
      setDeletingIds((current) => [...current, logId]);
      setError("");
      setMessage("");

      await deleteFoodLogFromApi(logId);

      setLogs((current) =>
        current.filter(
          (item) => String(getLogId(item)) !== String(logId)
        )
      );

      setMessage("Food entry removed.");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to remove this food entry."
      );
    } finally {
      setDeletingIds((current) =>
        current.filter((item) => item !== logId)
      );
    }
  };

  const today = new Date().toLocaleDateString(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric"
  });

  const mealIcons = {
    Breakfast: <Apple size={19} />,
    Lunch: <Salad size={19} />,
    Dinner: <Utensils size={19} />,
    Snacks: <Flame size={19} />
  };

  return (
    <div className="meal-planner-page">
      <header className="meal-planner-header">
        <div>
          <span className="meal-eyebrow">YOUR DAILY NUTRITION</span>
          <h1>Food Diary</h1>
          <p>Track what you eat and understand your daily nutrition.</p>
        </div>

        <div className="meal-header-actions">
          <Link to="/food-library" className="meal-log-button">
            <Apple size={17} />
            Food Library
          </Link>

          <Link to="/meal-planner" className="meal-save-button">
            <ClipboardList size={17} />
            Meal Planner
          </Link>
        </div>
      </header>

      {error && (
        <div className="meal-message error">
          <AlertCircle size={17} />
          <span>{error}</span>
          <button
            type="button"
            onClick={() => setError("")}
            aria-label="Dismiss error"
          >
            ×
          </button>
        </div>
      )}

      {message && (
        <div className="meal-message">
          <CheckCircle2 size={17} />
          <span>{message}</span>
          <button
            type="button"
            onClick={() => setMessage("")}
            aria-label="Dismiss message"
          >
            ×
          </button>
        </div>
      )}

      <section className="meal-overview">
        <div className="meal-overview-heading">
          <div>
            <h2>Today's nutrition</h2>
            <p>
              Your recorded nutrition for {today}.
            </p>
          </div>

          <div className="meal-overview-icon">
            <CalendarDays size={21} />
          </div>
        </div>

        <div className="meal-total-grid">
          <div className="meal-total-card calories">
            <div className="meal-total-icon">
              <Flame size={18} />
            </div>
            <span>Calories</span>
            <strong>{Math.round(totals.calories)}</strong>
            <small>kcal consumed</small>
          </div>

          <div className="meal-total-card">
            <div className="meal-total-icon">
              <Beef size={18} />
            </div>
            <span>Protein</span>
            <strong>{totals.protein.toFixed(1)}g</strong>
            <small>Total protein</small>
          </div>

          <div className="meal-total-card">
            <div className="meal-total-icon">
              <Wheat size={18} />
            </div>
            <span>Carbohydrates</span>
            <strong>{totals.carbs.toFixed(1)}g</strong>
            <small>Total carbs</small>
          </div>

          <div className="meal-total-card">
            <div className="meal-total-icon">
              <Droplets size={18} />
            </div>
            <span>Fat</span>
            <strong>{totals.fat.toFixed(1)}g</strong>
            <small>Total fat</small>
          </div>
        </div>
      </section>

      <section className="meal-card">
        <div className="meal-overview-heading">
          <div>
            <h2>Add food entry</h2>
            <p>Record a food and its serving amount.</p>
          </div>

          <div className="meal-overview-icon">
            <Plus size={21} />
          </div>
        </div>

        <form onSubmit={addSelectedFood}>
          <div className="meal-diary-form-grid">
            <div className="meal-diary-field">
              <label htmlFor="diary-food">Choose food</label>
              <select
                id="diary-food"
                value={foodId}
                onChange={(event) => setFoodId(event.target.value)}
                required
                disabled={loading || saving}
              >
                <option value="">Select a food</option>

                {allFoods.map((food, index) => (
                  <option
                    key={`${food.id}-${index}`}
                    value={food.id}
                  >
                    {food.name} — {food.calories} kcal
                    {food.isCustom ? " (Personal)" : ""}
                  </option>
                ))}
              </select>
            </div>

            <div className="meal-diary-field">
              <label htmlFor="diary-meal">Meal</label>
              <select
                id="diary-meal"
                value={meal}
                onChange={(event) => setMeal(event.target.value)}
                disabled={saving}
              >
                {mealNames.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            <div className="meal-diary-field">
              <label htmlFor="diary-servings">Servings</label>
              <input
                id="diary-servings"
                type="number"
                min="0.25"
                max="20"
                step="0.25"
                value={servings}
                onChange={(event) =>
                  setServings(Number(event.target.value))
                }
                required
                disabled={saving}
              />
            </div>

            <button
              type="submit"
              className="meal-save-button meal-diary-submit"
              disabled={saving || loading || !foodId}
            >
              {saving ? (
                <RefreshCw size={17} className="spin" />
              ) : (
                <Plus size={17} />
              )}
              {saving ? "Adding..." : "Add Entry"}
            </button>
          </div>
        </form>
      </section>

      <div className="meal-section-heading">
        <div>
          <h2>Today's meals</h2>
          <p>Your food entries organised by meal.</p>
        </div>

        <span className="meal-food-count">
          {logs.length} entries recorded
        </span>
      </div>

      {loading ? (
        <div className="meal-planner-loading">
          <RefreshCw size={26} className="spin" />
          <strong>Loading your food diary</strong>
          <span>Getting your recorded meals...</span>
        </div>
      ) : (
        <div className="meal-cards">
          {mealNames.map((mealName) => {
            const entries = logs.filter(
              (item) => item.meal === mealName
            );

            const mealTotals = entries.reduce(
              (sum, item) => ({
                calories: sum.calories + Number(item.calories || 0),
                protein: sum.protein + Number(item.protein || 0),
                carbs: sum.carbs + Number(item.carbs || 0),
                fat: sum.fat + Number(item.fat || 0)
              }),
              { calories: 0, protein: 0, carbs: 0, fat: 0 }
            );

            return (
              <section className="meal-card" key={mealName}>
                <div className="meal-card-header">
                  <div className="meal-card-title">
                    <div className="meal-card-icon">
                      {mealIcons[mealName]}
                    </div>

                    <div>
                      <h3>{mealName}</h3>
                      <span>{entries.length} recorded entries</span>
                    </div>
                  </div>

                  <div className="meal-card-calories">
                    <strong>{Math.round(mealTotals.calories)}</strong>
                    <span>kcal</span>
                  </div>
                </div>

                <div className="meal-card-macros">
                  <span>
                    P <strong>{mealTotals.protein.toFixed(1)}g</strong>
                  </span>
                  <span>
                    C <strong>{mealTotals.carbs.toFixed(1)}g</strong>
                  </span>
                  <span>
                    F <strong>{mealTotals.fat.toFixed(1)}g</strong>
                  </span>
                </div>

                <div className="meal-food-list">
                  {entries.length === 0 ? (
                    <div className="meal-empty-state">
                      <Apple size={23} />
                      <strong>No food recorded yet</strong>
                      <span>Your {mealName.toLowerCase()} entries will appear here.</span>
                    </div>
                  ) : (
                    entries.map((item, index) => {
                      const logId = getLogId(item);
                      const isDeleting = deletingIds.includes(logId);

                      return (
                        <div
                          className="meal-food-item"
                          key={logId || `${item.name}-${index}`}
                        >
                          <div className="meal-food-symbol">
                            <Apple size={16} />
                          </div>

                          <div className="meal-food-details">
                            <strong>{item.name}</strong>
                            <span>
                              {item.servings} serving(s)
                            </span>
                            <small>
                              P {Number(item.protein || 0).toFixed(1)}g
                              {" · "}
                              C {Number(item.carbs || 0).toFixed(1)}g
                              {" · "}
                              F {Number(item.fat || 0).toFixed(1)}g
                            </small>
                          </div>

                          <strong className="meal-diary-calories">
                            {Math.round(Number(item.calories) || 0)} kcal
                          </strong>

                          <button
                            type="button"
                            className="meal-remove-button"
                            onClick={() => removeEntry(logId)}
                            title="Remove entry"
                            aria-label={`Remove ${item.name}`}
                            disabled={!logId || isDeleting}
                          >
                            {isDeleting ? (
                              <RefreshCw
                                size={15}
                                className="spin"
                              />
                            ) : (
                              <Trash2 size={15} />
                            )}
                          </button>
                        </div>
                      );
                    })
                  )}
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default FoodDiary;
