
import { useEffect, useMemo, useState } from "react";
import {
  Search,
  Plus,
  X,
  Pencil,
  Trash2,
  Sparkles,
  LoaderCircle,
  Apple,
  Beef,
  Wheat,
  Milk,
  Leaf,
  Nut,
  Utensils,
  Check,
  AlertCircle
} from "lucide-react";
import {
  foodItems,
  addFoodLogToApi
} from "../services/nutritionService";
import customDataService from "../services/customDataService";

const categories = [
  "All",
  "Protein",
  "Grains",
  "Fruits",
  "Vegetables",
  "Dairy",
  "Nuts",
  "Other"
];

const meals = ["Breakfast", "Lunch", "Dinner", "Snacks"];

const emptyForm = {
  name: "",
  description: "",
  category: "Other",
  servingSize: "100",
  servingUnit: "g",
  calories: "",
  protein: "",
  carbohydrates: "",
  fat: ""
};

const categoryIcons = {
  Protein: Beef,
  Grains: Wheat,
  Fruits: Apple,
  Vegetables: Leaf,
  Dairy: Milk,
  Nuts: Nut,
  Other: Utensils
};

const getResponseData = (response) => {
  const data = response?.data ?? response;

  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.foods)) return data.foods;
  if (Array.isArray(data?.items)) return data.items;

  return [];
};

const normalizeFood = (food, isCustom = false) => {
  const servingSize = Number(food.servingSize || 1);
  const servingUnit = food.servingUnit || "serving";

  return {
    id: String(food._id || food.id),
    _id: food._id,
    name: food.name || "Unnamed food",
    description: food.description || "",
    category: food.category || "Other",
    serving: food.serving || `${servingSize} ${servingUnit}`,
    servingSize,
    servingUnit,
    calories: Number(food.calories) || 0,
    protein: Number(food.protein) || 0,
    carbs: Number(food.carbs ?? food.carbohydrates) || 0,
    fat: Number(food.fat) || 0,
    isCustom
  };
};

const formatNumber = (value) => {
  const number = Number(value) || 0;
  return Number.isInteger(number) ? number : number.toFixed(1);
};

export default function FoodLibrary() {
  const [customFoods, setCustomFoods] = useState([]);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedMeal, setSelectedMeal] = useState("Breakfast");
  const [servingCounts, setServingCounts] = useState({});
  const [showForm, setShowForm] = useState(false);
  const [editingFood, setEditingFood] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [estimating, setEstimating] = useState(false);
  const [addingFood, setAddingFood] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadCustomFoods = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await customDataService.getFoods();
      const foods = getResponseData(response);

      setCustomFoods(foods.map((food) => normalizeFood(food, true)));
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.message ||
        "Unable to load your custom foods."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCustomFoods();
  }, []);

  const allFoods = useMemo(() => {
    const builtInFoods = foodItems.map((food) =>
      normalizeFood(food, false)
    );

    return [...builtInFoods, ...customFoods];
  }, [customFoods]);

  const filteredFoods = useMemo(() => {
    const query = search.trim().toLowerCase();

    return allFoods.filter((food) => {
      const matchesSearch =
        !query ||
        food.name.toLowerCase().includes(query) ||
        food.description.toLowerCase().includes(query);

      const matchesCategory =
        selectedCategory === "All" ||
        food.category === selectedCategory;

      return matchesSearch && matchesCategory;
    });
  }, [allFoods, search, selectedCategory]);

  const updateForm = (field, value) => {
    setForm((current) => ({
      ...current,
      [field]: value
    }));
  };

  const openCreateForm = () => {
    setEditingFood(null);
    setForm(emptyForm);
    setError("");
    setSuccess("");
    setShowForm(true);
  };

  const openEditForm = (food) => {
    setEditingFood(food);

    setForm({
      name: food.name,
      description: food.description,
      category: food.category,
      servingSize: String(food.servingSize || 100),
      servingUnit: food.servingUnit || "g",
      calories: String(food.calories),
      protein: String(food.protein),
      carbohydrates: String(food.carbs),
      fat: String(food.fat)
    });

    setError("");
    setSuccess("");
    setShowForm(true);
  };

  const closeForm = () => {
    if (saving || estimating) return;

    setShowForm(false);
    setEditingFood(null);
    setForm(emptyForm);
    setError("");
  };

  const estimateNutrition = async () => {
    if (!form.name.trim()) {
      setError("Enter a food name before requesting an estimate.");
      return;
    }

    try {
      setEstimating(true);
      setError("");
      setSuccess("");

      const response = await customDataService.analyzeFood({
        name: form.name.trim(),
        description: form.description,
        servingSize: Number(form.servingSize),
        servingUnit: form.servingUnit
      });

      const suggestion = response?.data?.suggestion ||
        response?.suggestion ||
        response?.data ||
        response;

      if (!suggestion || typeof suggestion !== "object") {
        throw new Error("The AI did not return a usable nutrition estimate.");
      }

      setForm((current) => ({
        ...current,
        calories: suggestion.calories != null
          ? String(suggestion.calories)
          : current.calories,
        protein: suggestion.protein != null
          ? String(suggestion.protein)
          : current.protein,
        carbohydrates: suggestion.carbohydrates != null
          ? String(suggestion.carbohydrates)
          : suggestion.carbs != null
            ? String(suggestion.carbs)
            : current.carbohydrates,
        fat: suggestion.fat != null
          ? String(suggestion.fat)
          : current.fat
      }));

      setSuccess(
        "AI estimate added. Review and correct the values before saving."
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.message ||
        "Could not estimate nutrition."
      );
    } finally {
      setEstimating(false);
    }
  };

  const saveCustomFood = async (event) => {
    event.preventDefault();

    if (!form.name.trim()) {
      setError("Food name is required.");
      return;
    }

    const servingSize = Number(form.servingSize);
    const calories = Number(form.calories);
    const protein = Number(form.protein);
    const carbohydrates = Number(form.carbohydrates);
    const fat = Number(form.fat);

    if (!Number.isFinite(servingSize) || servingSize <= 0) {
      setError("Serving size must be greater than zero.");
      return;
    }

    const nutritionValues = [
      calories,
      protein,
      carbohydrates,
      fat
    ];

    if (
      nutritionValues.some(
        (value) => !Number.isFinite(value) || value < 0
      )
    ) {
      setError("Enter valid, non-negative nutrition values.");
      return;
    }

    const payload = {
      name: form.name.trim(),
      description: form.description.trim(),
      category: form.category,
      servingSize,
      servingUnit: form.servingUnit,
      calories,
      protein,
      carbohydrates,
      fat
    };

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      if (editingFood?._id) {
        await customDataService.updateFood(
          editingFood._id,
          payload
        );
        setSuccess("Food updated successfully.");
      } else {
        await customDataService.createFood(payload);
        setSuccess("Custom food created successfully.");
      }

      setShowForm(false);
      setEditingFood(null);
      setForm(emptyForm);

      await loadCustomFoods();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.message ||
        "Unable to save this food."
      );
    } finally {
      setSaving(false);
    }
  };

  const deleteCustomFood = async (food) => {
    if (!food._id) return;

    const confirmed = window.confirm(
      `Delete "${food.name}" from your custom food library?`
    );

    if (!confirmed) return;

    try {
      setError("");
      setSuccess("");

      await customDataService.deleteFood(food._id);

      setCustomFoods((current) =>
        current.filter((item) => item._id !== food._id)
      );

      setSuccess("Custom food deleted.");
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.message ||
        "Unable to delete this food."
      );
    }
  };

  const addFoodToDiary = async (food) => {
    const servings = Number(servingCounts[food.id] || 1);

    if (!Number.isFinite(servings) || servings <= 0) {
      setError("Enter a serving amount greater than zero.");
      return;
    }

    try {
      setAddingFood(food.id);
      setError("");
      setSuccess("");

      await addFoodLogToApi(
        {
          ...food,
          carbs: food.carbs
        },
        selectedMeal,
        servings
      );

      setSuccess(
        `${food.name} added to your ${selectedMeal.toLowerCase()} diary.`
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.message ||
        "Unable to add this food to your diary."
      );
    } finally {
      setAddingFood("");
    }
  };

  return (
    <div className="food-library-page">
      <div className="page-heading">
        <div>
          <span className="eyebrow">NUTRITION</span>
          <h1>Food Library</h1>
          <p>
            Find foods, check their nutrition, and add them to your daily diary.
          </p>
        </div>

        <button
          type="button"
          className="primary-button"
          onClick={openCreateForm}
        >
          <Plus size={18} />
          Create food
        </button>
      </div>

      {error && (
        <div className="food-library-alert error">
          <AlertCircle size={18} />
          <span>{error}</span>
          <button type="button" onClick={() => setError("")}>
            <X size={16} />
          </button>
        </div>
      )}

      {success && (
        <div className="food-library-alert success">
          <Check size={18} />
          <span>{success}</span>
          <button type="button" onClick={() => setSuccess("")}>
            <X size={16} />
          </button>
        </div>
      )}

      <section className="food-library-toolbar">
        <div className="food-search">
          <Search size={19} />
          <input
            type="search"
            placeholder="Search foods..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        <div className="food-meal-select">
          <label htmlFor="food-meal">Add to meal</label>
          <select
            id="food-meal"
            value={selectedMeal}
            onChange={(event) => setSelectedMeal(event.target.value)}
          >
            {meals.map((meal) => (
              <option key={meal} value={meal}>
                {meal}
              </option>
            ))}
          </select>
        </div>
      </section>

      <div className="food-category-list">
        {categories.map((category) => (
          <button
            type="button"
            key={category}
            className={
              selectedCategory === category ? "active" : ""
            }
            onClick={() => setSelectedCategory(category)}
          >
            {category}
          </button>
        ))}
      </div>

      <div className="food-library-results">
        <div className="food-results-heading">
          <div>
            <h2>Available foods</h2>
            <p>
              {filteredFoods.length} food
              {filteredFoods.length === 1 ? "" : "s"} found
            </p>
          </div>
        </div>

        {loading ? (
          <div className="food-library-loading">
            <LoaderCircle className="spin" size={28} />
            <p>Loading your food library...</p>
          </div>
        ) : filteredFoods.length === 0 ? (
          <div className="food-library-empty">
            <Apple size={34} />
            <h3>No foods found</h3>
            <p>Try another search or create your own food entry.</p>
            <button
              type="button"
              className="primary-button"
              onClick={openCreateForm}
            >
              <Plus size={17} />
              Create food
            </button>
          </div>
        ) : (
          <div className="food-library-grid">
            {filteredFoods.map((food) => {
              const CategoryIcon =
                categoryIcons[food.category] || Utensils;

              return (
                <article className="food-library-card" key={food.id}>
                  <div className="food-card-top">
                    <div className="food-category-icon">
                      <CategoryIcon size={21} />
                    </div>

                    <div className="food-card-tags">
                      <span>{food.category}</span>
                      {food.isCustom && (
                        <span className="custom-food-tag">Custom</span>
                      )}
                    </div>

                    {food.isCustom && (
                      <div className="food-card-actions">
                        <button
                          type="button"
                          title="Edit food"
                          onClick={() => openEditForm(food)}
                        >
                          <Pencil size={15} />
                        </button>
                        <button
                          type="button"
                          title="Delete food"
                          onClick={() => deleteCustomFood(food)}
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    )}
                  </div>

                  <h3>{food.name}</h3>

                  {food.description && (
                    <p className="food-card-description">
                      {food.description}
                    </p>
                  )}

                  <p className="food-serving">
                    Per serving: {food.serving}
                  </p>

                  <div className="food-calories">
                    <strong>{formatNumber(food.calories)}</strong>
                    <span>kcal</span>
                  </div>

                  <div className="food-macros">
                    <div>
                      <strong>{formatNumber(food.protein)}g</strong>
                      <span>Protein</span>
                    </div>
                    <div>
                      <strong>{formatNumber(food.carbs)}g</strong>
                      <span>Carbs</span>
                    </div>
                    <div>
                      <strong>{formatNumber(food.fat)}g</strong>
                      <span>Fat</span>
                    </div>
                  </div>

                  <div className="food-add-row">
                    <label>
                      <span>Servings</span>
                      <input
                        type="number"
                        min="0.1"
                        step="0.1"
                        value={servingCounts[food.id] ?? "1"}
                        onChange={(event) =>
                          setServingCounts((current) => ({
                            ...current,
                            [food.id]: event.target.value
                          }))
                        }
                      />
                    </label>

                    <button
                      type="button"
                      className="food-add-button"
                      disabled={addingFood === food.id}
                      onClick={() => addFoodToDiary(food)}
                    >
                      {addingFood === food.id ? (
                        <LoaderCircle className="spin" size={17} />
                      ) : (
                        <Plus size={17} />
                      )}
                      Add
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {showForm && (
        <div
          className="food-form-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeForm();
          }}
        >
          <section
            className="food-form-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="food-form-title"
          >
            <div className="food-form-heading">
              <div>
                <span className="eyebrow">YOUR FOOD LIBRARY</span>
                <h2 id="food-form-title">
                  {editingFood ? "Edit food" : "Create custom food"}
                </h2>
                <p>
                  Nutrition values should match the serving size you enter.
                </p>
              </div>

              <button
                type="button"
                className="food-form-close"
                onClick={closeForm}
                disabled={saving || estimating}
                aria-label="Close form"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={saveCustomFood}>
              <div className="food-form-grid">
                <label className="food-form-field full">
                  Food name
                  <input
                    type="text"
                    value={form.name}
                    onChange={(event) =>
                      updateForm("name", event.target.value)
                    }
                    placeholder="e.g. Homemade chicken sandwich"
                    maxLength={100}
                    required
                  />
                </label>

                <label className="food-form-field full">
                  Description
                  <textarea
                    value={form.description}
                    onChange={(event) =>
                      updateForm("description", event.target.value)
                    }
                    placeholder="Optional food details..."
                    rows={2}
                    maxLength={500}
                  />
                </label>

                <label className="food-form-field">
                  Category
                  <select
                    value={form.category}
                    onChange={(event) =>
                      updateForm("category", event.target.value)
                    }
                  >
                    {categories
                      .filter((category) => category !== "All")
                      .map((category) => (
                        <option key={category} value={category}>
                          {category}
                        </option>
                      ))}
                  </select>
                </label>

                <div className="food-form-field">
                  Serving size
                  <div className="food-serving-inputs">
                    <input
                      type="number"
                      min="0.1"
                      step="0.1"
                      value={form.servingSize}
                      onChange={(event) =>
                        updateForm("servingSize", event.target.value)
                      }
                      required
                    />

                    <select
                      value={form.servingUnit}
                      onChange={(event) =>
                        updateForm("servingUnit", event.target.value)
                      }
                    >
                      <option value="g">g</option>
                      <option value="ml">ml</option>
                      <option value="piece">piece</option>
                      <option value="serving">serving</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="food-nutrition-heading">
                <div>
                  <h3>Nutrition information</h3>
                  <p>
                    Values for the serving size above, not the entire recipe
                    unless that is one serving.
                  </p>
                </div>

                <button
                  type="button"
                  className="ai-estimate-button"
                  onClick={estimateNutrition}
                  disabled={estimating || saving}
                >
                  {estimating ? (
                    <LoaderCircle className="spin" size={16} />
                  ) : (
                    <Sparkles size={16} />
                  )}
                  {estimating ? "Estimating..." : "AI estimate"}
                </button>
              </div>

              <div className="food-form-grid nutrition-fields">
                <label className="food-form-field">
                  Calories (kcal)
                  <input
                    type="number"
                    min="0"
                    step="0.1"
                    value={form.calories}
                    onChange={(event) =>
                      updateForm("calories", event.target.value)
                    }
                    required
                  />
                </label>

                <label className="food-form-field">
                  Protein (g)
                  <input
                    type="number"
                    min="0"
                    step="0.1"
                    value={form.protein}
                    onChange={(event) =>
                      updateForm("protein", event.target.value)
                    }
                    required
                  />
                </label>

                <label className="food-form-field">
                  Carbohydrates (g)
                  <input
                    type="number"
                    min="0"
                    step="0.1"
                    value={form.carbohydrates}
                    onChange={(event) =>
                      updateForm("carbohydrates", event.target.value)
                    }
                    required
                  />
                </label>

                <label className="food-form-field">
                  Fat (g)
                  <input
                    type="number"
                    min="0"
                    step="0.1"
                    value={form.fat}
                    onChange={(event) =>
                      updateForm("fat", event.target.value)
                    }
                    required
                  />
                </label>
              </div>

              <div className="food-form-note">
                <AlertCircle size={16} />
                AI nutrition values are estimates. Check food labels or a
                reliable nutrition source before relying on them.
              </div>

              {error && (
                <div className="food-form-error">{error}</div>
              )}

              {success && (
                <div className="food-form-success">{success}</div>
              )}

              <div className="food-form-footer">
                <button
                  type="button"
                  className="secondary-button"
                  onClick={closeForm}
                  disabled={saving || estimating}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="primary-button"
                  disabled={saving || estimating}
                >
                  {saving && (
                    <LoaderCircle className="spin" size={17} />
                  )}
                  {editingFood ? "Save changes" : "Save food"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </div>
  );
}
