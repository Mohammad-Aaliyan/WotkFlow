
import { useEffect, useMemo, useState } from "react";
import {
  Apple,
  Plus,
  Trash2,
  Save,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
  ClipboardCheck,
  Search,
  Flame,
  Beef,
  Wheat,
  Droplets,
  Utensils,
  ChevronDown,
  Salad
} from "lucide-react";

import {
  foodItems,
  getMealPlanFromApi,
  saveMealPlanToApi,
  logPlannedMealsToApi
} from "../services/nutritionService";

import customDataService from "../services/customDataService";

const mealNames = ["Breakfast", "Lunch", "Dinner", "Snacks"];

const createId = () =>
  `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;

const createEmptyPlan = () => ({
  Breakfast: [],
  Lunch: [],
  Dinner: [],
  Snacks: []
});

const getResponseItems = (response) => {
  if (Array.isArray(response)) return response;
  if (Array.isArray(response?.data)) return response.data;
  if (Array.isArray(response?.foods)) return response.foods;
  if (Array.isArray(response?.items)) return response.items;
  return [];
};

const MealPlanner = () => {
  const [plan, setPlan] = useState(createEmptyPlan);
  const [customFoods, setCustomFoods] = useState([]);
  const [selectedMeal, setSelectedMeal] = useState("Breakfast");
  const [foodSelections, setFoodSelections] = useState({
    Breakfast: "",
    Lunch: "",
    Dinner: "",
    Snacks: ""
  });
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isLogging, setIsLogging] = useState(false);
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

  const totals = useMemo(() => {
    return mealNames.reduce(
      (result, mealName) => {
        const mealTotals = plan[mealName].reduce(
          (sum, food) => ({
            calories: sum.calories + Number(food.calories || 0),
            protein: sum.protein + Number(food.protein || 0),
            carbs: sum.carbs + Number(food.carbs || 0),
            fat: sum.fat + Number(food.fat || 0)
          }),
          { calories: 0, protein: 0, carbs: 0, fat: 0 }
        );

        result.calories += mealTotals.calories;
        result.protein += mealTotals.protein;
        result.carbs += mealTotals.carbs;
        result.fat += mealTotals.fat;

        return result;
      },
      { calories: 0, protein: 0, carbs: 0, fat: 0 }
    );
  }, [plan]);

  const loadPlan = async () => {
    try {
      setLoading(true);
      setError("");

      const [savedPlan, personalFoods] = await Promise.all([
        getMealPlanFromApi(),
        customDataService.getFoods()
      ]);

      const savedData =
        savedPlan?.plan ||
        savedPlan?.data?.plan ||
        savedPlan?.data ||
        savedPlan;

      const normalized = createEmptyPlan();

      mealNames.forEach((mealName) => {
        const savedItems = savedData?.[mealName];

        if (Array.isArray(savedItems)) {
          normalized[mealName] = savedItems.map((food) => ({
            ...food,
            planId: food.planId || createId(),
            servings: Math.max(0.01, Number(food.servings) || 1),
            calories: Number(food.calories) || 0,
            protein: Number(food.protein) || 0,
            carbs: Number(food.carbs) || 0,
            fat: Number(food.fat) || 0
          }));
        }
      });

      setPlan(normalized);
      setCustomFoods(getResponseItems(personalFoods));
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to load your meal plan."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPlan();
  }, []);

  const addFood = (food, mealName = selectedMeal) => {
    if (!food) return;

    setPlan((current) => ({
      ...current,
      [mealName]: [
        ...current[mealName],
        {
          planId: createId(),
          foodId: food.id || food._id,
          name: food.name,
          category: food.category || "",
          serving: food.serving || food.servingSize || "1 serving",
          servings: 1,
          calories: Number(food.calories) || 0,
          protein: Number(food.protein) || 0,
          carbs: Number(food.carbs ?? food.carbohydrates) || 0,
          fat: Number(food.fat) || 0
        }
      ]
    }));

    setMessage("");
    setError("");
  };

  const addSelectedFood = (mealName) => {
    const selectedId = foodSelections[mealName];

    if (!selectedId) return;

    const food = allFoods.find(
      (item) => String(item.id || item._id) === selectedId
    );

    if (!food) return;

    addFood(food, mealName);

    setFoodSelections((current) => ({
      ...current,
      [mealName]: ""
    }));
  };

  const removeFood = (mealName, planId) => {
    setPlan((current) => ({
      ...current,
      [mealName]: current[mealName].filter(
        (food) => food.planId !== planId
      )
    }));

    setMessage("");
  };

  const updateServings = (mealName, planId, value) => {
    const amount = Math.min(
      20,
      Math.max(0.25, Number(value) || 0.25)
    );

    setPlan((current) => ({
      ...current,
      [mealName]: current[mealName].map((food) => {
        if (food.planId !== planId) return food;

        const oldServings = Number(food.servings) || 1;
        const multiplier = amount / oldServings;

        return {
          ...food,
          servings: amount,
          calories: Number((food.calories * multiplier).toFixed(2)),
          protein: Number((food.protein * multiplier).toFixed(2)),
          carbs: Number((food.carbs * multiplier).toFixed(2)),
          fat: Number((food.fat * multiplier).toFixed(2))
        };
      })
    }));

    setMessage("");
  };

  const clearMeal = (mealName) => {
    setPlan((current) => ({
      ...current,
      [mealName]: []
    }));

    setMessage("");
  };

  const handleSave = async () => {
    if (saving || loading || isLogging) return;

    try {
      setSaving(true);
      setError("");
      setMessage("");

      await saveMealPlanToApi(plan);

      setMessage("Your meal plan has been saved.");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to save your meal plan."
      );
    } finally {
      setSaving(false);
    }
  };

  const getLocalDate = () => {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
  };

  const handleLogPlannedMeals = async () => {
    if (isLogging || loading || saving) return;

    const hasFoods = mealNames.some(
      (mealName) => plan[mealName].length > 0
    );

    if (!hasFoods) {
      setError("Add foods to your meal plan before logging them.");
      return;
    }

    try {
      setIsLogging(true);
      setError("");
      setMessage("");

      await saveMealPlanToApi(plan);

      const result = await logPlannedMealsToApi(getLocalDate());

      setMessage(
        result?.message ||
          "Your planned meals have been added to your Food Diary."
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to add planned meals to your Food Diary."
      );
    } finally {
      setIsLogging(false);
    }
  };

  const getMealCalories = (entries) =>
    entries.reduce(
      (sum, food) => sum + Number(food.calories || 0),
      0
    );

  if (loading) {
    return (
      <div className="meal-planner-page">
        <div className="meal-planner-loading">
          <RefreshCw size={27} className="spin" />
          <strong>Loading your meal planner</strong>
          <span>Getting your saved meals and food library...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="meal-planner-page">
      <header className="meal-planner-header">
        <div>
          <span className="meal-eyebrow">PLAN YOUR NUTRITION</span>
          <h1>Meal Planner</h1>
          <p>Organise your meals and keep track of daily nutrition.</p>
        </div>

        <div className="meal-header-actions">
          <button
            type="button"
            className="meal-log-button"
            onClick={handleLogPlannedMeals}
            disabled={saving || isLogging}
          >
            {isLogging ? (
              <RefreshCw size={17} className="spin" />
            ) : (
              <ClipboardCheck size={17} />
            )}
            {isLogging ? "Logging..." : "Log planned meals"}
          </button>

          <button
            type="button"
            className="meal-save-button"
            onClick={handleSave}
            disabled={saving || isLogging}
          >
            {saving ? (
              <RefreshCw size={17} className="spin" />
            ) : (
              <Save size={17} />
            )}
            {saving ? "Saving..." : "Save meal plan"}
          </button>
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
            <h2>Daily nutrition overview</h2>
            <p>Your estimated nutrition from all planned meals.</p>
          </div>

          <div className="meal-overview-icon">
            <Apple size={21} />
          </div>
        </div>

        <div className="meal-total-grid">
          <div className="meal-total-card calories">
            <div className="meal-total-icon">
              <Flame size={18} />
            </div>
            <span>Calories</span>
            <strong>{Math.round(totals.calories)}</strong>
            <small>kcal planned</small>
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

      <div className="meal-planner-content">
        <section className="meal-planner-main">
          <div className="meal-section-heading">
            <div>
              <h2>Your planned meals</h2>
              <p>Adjust servings and organise your daily meals.</p>
            </div>

            <span className="meal-food-count">
              {mealNames.reduce(
                (count, name) => count + plan[name].length,
                0
              )}{" "}
              foods planned
            </span>
          </div>

          <div className="meal-cards">
            {mealNames.map((mealName) => {
              const entries = plan[mealName];
              const calories = getMealCalories(entries);

              const mealIcon = {
                Breakfast: <Apple size={19} />,
                Lunch: <Salad size={19} />,
                Dinner: <Utensils size={19} />,
                Snacks: <Flame size={19} />
              };

              return (
                <article className="meal-card" key={mealName}>
                  <div className="meal-card-header">
                    <div className="meal-card-title">
                      <div className="meal-card-icon">
                        {mealIcon[mealName]}
                      </div>

                      <div>
                        <h3>{mealName}</h3>
                        <span>{entries.length} planned foods</span>
                      </div>
                    </div>

                    <div className="meal-card-calories">
                      <strong>{Math.round(calories)}</strong>
                      <span>kcal</span>
                    </div>
                  </div>

                  <div className="meal-card-macros">
                    <span>
                      P{" "}
                      <strong>
                        {entries
                          .reduce(
                            (sum, food) =>
                              sum + Number(food.protein || 0),
                            0
                          )
                          .toFixed(1)}
                        g
                      </strong>
                    </span>

                    <span>
                      C{" "}
                      <strong>
                        {entries
                          .reduce(
                            (sum, food) =>
                              sum + Number(food.carbs || 0),
                            0
                          )
                          .toFixed(1)}
                        g
                      </strong>
                    </span>

                    <span>
                      F{" "}
                      <strong>
                        {entries
                          .reduce(
                            (sum, food) =>
                              sum + Number(food.fat || 0),
                            0
                          )
                          .toFixed(1)}
                        g
                      </strong>
                    </span>
                  </div>

                  <div className="meal-food-list">
                    {entries.length === 0 ? (
                      <div className="meal-empty-state">
                        <Apple size={22} />
                        <strong>No foods added yet</strong>
                        <span>Add foods using the library.</span>
                      </div>
                    ) : (
                      entries.map((food) => (
                        <div className="meal-food-item" key={food.planId}>
                          <div className="meal-food-symbol">
                            <Apple size={16} />
                          </div>

                          <div className="meal-food-details">
                            <strong>{food.name}</strong>
                            <span>
                              {Math.round(food.calories)} kcal ·{" "}
                              P {Number(food.protein).toFixed(1)}g ·{" "}
                              C {Number(food.carbs).toFixed(1)}g
                            </span>
                            <small>{food.serving}</small>
                          </div>

                          <label className="meal-serving-control">
                            <span>Servings</span>
                            <input
                              type="number"
                              min="0.25"
                              max="20"
                              step="0.25"
                              value={food.servings}
                              onChange={(event) =>
                                updateServings(
                                  mealName,
                                  food.planId,
                                  event.target.value
                                )
                              }
                            />
                          </label>

                          <button
                            type="button"
                            className="meal-remove-button"
                            onClick={() =>
                              removeFood(mealName, food.planId)
                            }
                            title="Remove food"
                            aria-label={`Remove ${food.name}`}
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      ))
                    )}
                  </div>

                  <div className="meal-add-row">
                    <select
                      value={foodSelections[mealName]}
                      onChange={(event) =>
                        setFoodSelections((current) => ({
                          ...current,
                          [mealName]: event.target.value
                        }))
                      }
                      aria-label={`Select food for ${mealName}`}
                    >
                      <option value="">Choose a food...</option>
                      {allFoods.map((food, index) => (
                        <option
                          key={`${food.id || food._id || food.name}-${index}`}
                          value={String(food.id || food._id)}
                        >
                          {food.name}
                        </option>
                      ))}
                    </select>

                    <button
                      type="button"
                      onClick={() => addSelectedFood(mealName)}
                      disabled={!foodSelections[mealName]}
                    >
                      <Plus size={15} />
                      Add
                    </button>
                  </div>

                  {entries.length > 0 && (
                    <button
                      type="button"
                      className="meal-clear-button"
                      onClick={() => clearMeal(mealName)}
                    >
                      Clear {mealName.toLowerCase()}
                    </button>
                  )}
                </article>
              );
            })}
          </div>
        </section>

        <aside className="meal-food-library">
          <div className="meal-library-heading">
            <div className="meal-library-icon">
              <Apple size={20} />
            </div>

            <div>
              <h2>Food Library</h2>
              <p>Find foods for your meal plan.</p>
            </div>
          </div>

          <div className="meal-search">
            <Search size={17} />
            <input
              type="search"
              placeholder="Search foods..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>

          <div className="meal-library-target">
            <label htmlFor="meal-library-target">
              Add food to
            </label>

            <div>
              <select
                id="meal-library-target"
                value={selectedMeal}
                onChange={(event) => setSelectedMeal(event.target.value)}
              >
                {mealNames.map((mealName) => (
                  <option key={mealName} value={mealName}>
                    {mealName}
                  </option>
                ))}
              </select>

              <ChevronDown size={15} />
            </div>
          </div>

          <div className="meal-library-list">
            {filteredFoods.map((food, index) => (
              <div
                className="meal-library-item"
                key={`${food.id || food._id || food.name}-${index}`}
              >
                <div className="meal-library-food-icon">
                  <Apple size={16} />
                </div>

                <div className="meal-library-food-info">
                  <strong>{food.name}</strong>
                  <span>
                    {Math.round(Number(food.calories) || 0)} kcal
                  </span>
                  <small>
                    {food.isCustom ? "Personal food" : food.category || "Food"}
                  </small>
                </div>

                <button
                  type="button"
                  onClick={() => addFood(food)}
                  title={`Add ${food.name} to ${selectedMeal}`}
                  aria-label={`Add ${food.name}`}
                >
                  <Plus size={16} />
                </button>
              </div>
            ))}

            {filteredFoods.length === 0 && (
              <div className="meal-library-empty">
                <Search size={22} />
                <strong>No foods found</strong>
                <span>Try another search term.</span>
              </div>
            )}
          </div>

          <div className="meal-library-footer">
            <span>{allFoods.length} available foods</span>
            <span>{customFoods.length} personal foods</span>
          </div>
        </aside>
      </div>

      <div className="meal-planner-bottom-note">
        <ClipboardCheck size={17} />
        <p>
          Your meal plan is separate from your Food Diary. Save your plan,
          then select <strong>Log planned meals</strong> to add its foods
          to today's diary.
        </p>
      </div>
    </div>
  );
};

export default MealPlanner;
