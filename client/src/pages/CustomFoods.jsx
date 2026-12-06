
import { useEffect, useState } from "react";
import {
  Apple,
  Plus,
  Sparkles,
  Search,
  Trash2,
  Pencil,
  Save,
  X,
  LoaderCircle,
  Utensils,
  RefreshCw
} from "lucide-react";

import customDataService from "../services/customDataService";

const emptyForm = {
  name: "",
  description: "",
  category: "Other",
  servingSize: 100,
  servingUnit: "g",
  calories: 0,
  protein: 0,
  carbohydrates: 0,
  fat: 0
};

const CustomFoods = () => {
  const [foods, setFoods] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [aiResult, setAiResult] = useState(null);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const loadFoods = async () => {
    try {
      setLoading(true);
      const result = await customDataService.getFoods();
      setFoods(result.data || []);
      setError("");
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load your custom foods."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadFoods();
  }, []);

  const updateField = (event) => {
    const { name, value } = event.target;

    setForm((current) => ({
      ...current,
      [name]: [
        "servingSize",
        "calories",
        "protein",
        "carbohydrates",
        "fat"
      ].includes(name)
        ? value
        : value
    }));
  };

  const analyzeFood = async () => {
    if (!form.name.trim() && !form.description.trim()) {
      setError("Enter a food name or description first.");
      return;
    }

    try {
      setAnalyzing(true);
      setError("");
      setMessage("");
      setAiResult(null);

      const result = await customDataService.analyzeFood({
        name: form.name,
        description: form.description,
        servingSize: Number(form.servingSize),
        servingUnit: form.servingUnit
      });

      const suggestion = result.data;

      setForm((current) => ({
        ...current,
        name: suggestion.name ?? current.name,
        description: suggestion.description ?? current.description,
        category: suggestion.category ?? current.category,
        servingSize: suggestion.servingSize ?? current.servingSize,
        servingUnit: suggestion.servingUnit ?? current.servingUnit,
        calories: suggestion.calories ?? current.calories,
        protein: suggestion.protein ?? current.protein,
        carbohydrates:
          suggestion.carbohydrates ?? current.carbohydrates,
        fat: suggestion.fat ?? current.fat
      }));

      setAiResult(suggestion);
      setMessage("AI suggestions received. Review and edit the values before saving.");
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "AI analysis failed. Check your API configuration."
      );
    } finally {
      setAnalyzing(false);
    }
  };

  const saveFood = async (event) => {
    event.preventDefault();

    if (!form.name.trim()) {
      setError("Food name is required.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setMessage("");

      const payload = {
        ...form,
        servingSize: Number(form.servingSize),
        calories: Number(form.calories),
        protein: Number(form.protein),
        carbohydrates: Number(form.carbohydrates),
        fat: Number(form.fat)
      };

      if (editingId) {
        await customDataService.updateFood(editingId, payload);
        setMessage("Food updated successfully.");
      } else {
        await customDataService.createFood(payload);
        setMessage("Food saved successfully.");
      }

      setForm(emptyForm);
      setEditingId(null);
      setAiResult(null);
      await loadFoods();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to save this food."
      );
    } finally {
      setSaving(false);
    }
  };

  const editFood = (food) => {
    setEditingId(food._id);

    setForm({
      name: food.name || "",
      description: food.description || "",
      category: food.category || "Other",
      servingSize: food.servingSize ?? 100,
      servingUnit: food.servingUnit || "g",
      calories: food.calories ?? 0,
      protein: food.protein ?? 0,
      carbohydrates: food.carbohydrates ?? 0,
      fat: food.fat ?? 0
    });

    setAiResult(null);
    setMessage("");
    setError("");

    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });
  };

  const removeFood = async (id) => {
    if (!window.confirm("Delete this custom food?")) return;

    try {
      await customDataService.deleteFood(id);
      setFoods((current) => current.filter((food) => food._id !== id));
      setMessage("Food deleted successfully.");

      if (editingId === id) {
        resetForm();
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to delete this food."
      );
    }
  };

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
    setAiResult(null);
    setError("");
    setMessage("");
  };

  const filteredFoods = foods.filter((food) =>
    food.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="custom-data-page">
      <div className="custom-data-heading">
        <div>
          <span className="custom-data-eyebrow">YOUR PERSONAL LIBRARY</span>
          <h1>Custom Foods</h1>
          <p>
            Add your own foods and use AI to estimate their nutritional values.
          </p>
        </div>

        <div className="custom-data-heading-icon">
          <Apple size={30} />
        </div>
      </div>

      {(error || message) && (
        <div className={`custom-data-alert ${error ? "error" : "success"}`}>
          <span>{error || message}</span>
          <button
            type="button"
            onClick={() => {
              setError("");
              setMessage("");
            }}
            aria-label="Dismiss message"
          >
            <X size={17} />
          </button>
        </div>
      )}

      <div className="custom-food-layout">
        <section className="custom-data-panel">
          <div className="custom-data-panel-heading">
            <div>
              <h2>{editingId ? "Edit food" : "Add your own food"}</h2>
              <p>Enter the details or let AI help you.</p>
            </div>
            <Utensils size={22} />
          </div>

          <form onSubmit={saveFood} className="custom-data-form">
            <div className="custom-form-field">
              <label htmlFor="food-name">Food name</label>
              <input
                id="food-name"
                name="name"
                value={form.name}
                onChange={updateField}
                placeholder="e.g. Homemade chicken biryani"
                required
              />
            </div>

            <div className="custom-form-field">
              <label htmlFor="food-description">Description / ingredients</label>
              <textarea
                id="food-description"
                name="description"
                value={form.description}
                onChange={updateField}
                placeholder="Describe ingredients, cooking method and portion..."
                rows={3}
              />
            </div>

            <div className="custom-form-grid">
              <div className="custom-form-field">
                <label htmlFor="food-category">Category</label>
                <select
                  id="food-category"
                  name="category"
                  value={form.category}
                  onChange={updateField}
                >
                  <option>Other</option>
                  <option>Breakfast</option>
                  <option>Lunch</option>
                  <option>Dinner</option>
                  <option>Snack</option>
                  <option>Fruit</option>
                  <option>Vegetable</option>
                  <option>Protein</option>
                  <option>Dairy</option>
                  <option>Grains</option>
                </select>
              </div>

              <div className="custom-form-field">
                <label htmlFor="food-serving">Serving amount</label>
                <input
                  id="food-serving"
                  name="servingSize"
                  type="number"
                  min="0"
                  step="any"
                  value={form.servingSize}
                  onChange={updateField}
                />
              </div>

              <div className="custom-form-field">
                <label htmlFor="food-unit">Serving unit</label>
                <select
                  id="food-unit"
                  name="servingUnit"
                  value={form.servingUnit}
                  onChange={updateField}
                >
                  <option value="g">Grams (g)</option>
                  <option value="ml">Millilitres (ml)</option>
                  <option value="piece">Piece</option>
                  <option value="cup">Cup</option>
                  <option value="serving">Serving</option>
                  <option value="tbsp">Tablespoon</option>
                  <option value="tsp">Teaspoon</option>
                </select>
              </div>
            </div>

            <div className="custom-ai-banner">
              <div className="custom-ai-banner-icon">
                <Sparkles size={20} />
              </div>

              <div>
                <strong>AI nutrition assistant</strong>
                <p>
                  Get estimated calories and macros from your food description.
                </p>
              </div>

              <button
                type="button"
                onClick={analyzeFood}
                disabled={analyzing}
              >
                {analyzing ? (
                  <LoaderCircle size={16} className="custom-spin" />
                ) : (
                  <Sparkles size={16} />
                )}
                {analyzing ? "Analyzing" : "Analyze"}
              </button>
            </div>

            {aiResult && (
              <div className="custom-ai-result">
                <div className="custom-ai-result-heading">
                  <Sparkles size={17} />
                  <strong>AI analysis received</strong>
                </div>

                <p>
                  These are estimates, not laboratory measurements. Review
                  the values and correct them before saving.
                </p>

                {aiResult.confidence !== undefined && (
                  <span className="custom-confidence">
                    AI confidence: {String(aiResult.confidence)}
                  </span>
                )}

                {Array.isArray(aiResult.assumptions) &&
                  aiResult.assumptions.length > 0 && (
                    <ul>
                      {aiResult.assumptions.map((item, index) => (
                        <li key={index}>{item}</li>
                      ))}
                    </ul>
                  )}
              </div>
            )}

            <div className="custom-macro-heading">
              <h3>Nutritional information</h3>
              <span>For the serving size above</span>
            </div>

            <div className="custom-form-grid custom-macro-grid">
              <div className="custom-form-field">
                <label htmlFor="food-calories">Calories (kcal)</label>
                <input
                  id="food-calories"
                  name="calories"
                  type="number"
                  min="0"
                  step="any"
                  value={form.calories}
                  onChange={updateField}
                />
              </div>

              <div className="custom-form-field">
                <label htmlFor="food-protein">Protein (g)</label>
                <input
                  id="food-protein"
                  name="protein"
                  type="number"
                  min="0"
                  step="any"
                  value={form.protein}
                  onChange={updateField}
                />
              </div>

              <div className="custom-form-field">
                <label htmlFor="food-carbs">Carbohydrates (g)</label>
                <input
                  id="food-carbs"
                  name="carbohydrates"
                  type="number"
                  min="0"
                  step="any"
                  value={form.carbohydrates}
                  onChange={updateField}
                />
              </div>

              <div className="custom-form-field">
                <label htmlFor="food-fat">Fat (g)</label>
                <input
                  id="food-fat"
                  name="fat"
                  type="number"
                  min="0"
                  step="any"
                  value={form.fat}
                  onChange={updateField}
                />
              </div>
            </div>

            <div className="custom-form-actions">
              <button
                type="button"
                className="custom-button secondary"
                onClick={resetForm}
              >
                <RefreshCw size={16} />
                Clear
              </button>

              <button
                type="submit"
                className="custom-button primary"
                disabled={saving}
              >
                {saving ? (
                  <LoaderCircle size={17} className="custom-spin" />
                ) : (
                  <Save size={17} />
                )}
                {saving ? "Saving..." : editingId ? "Update food" : "Save food"}
              </button>
            </div>
          </form>
        </section>

        <section className="custom-data-panel custom-food-list-panel">
          <div className="custom-data-panel-heading">
            <div>
              <h2>Your foods</h2>
              <p>{foods.length} custom foods saved</p>
            </div>
            <button
              type="button"
              className="custom-icon-button"
              onClick={loadFoods}
              aria-label="Refresh foods"
            >
              <RefreshCw size={18} />
            </button>
          </div>

          <div className="custom-search">
            <Search size={18} />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search your foods..."
            />
          </div>

          {loading ? (
            <div className="custom-empty-state">
              <LoaderCircle size={25} className="custom-spin" />
              <p>Loading your foods...</p>
            </div>
          ) : filteredFoods.length === 0 ? (
            <div className="custom-empty-state">
              <Apple size={32} />
              <h3>No custom foods found</h3>
              <p>Add your first food using the form.</p>
            </div>
          ) : (
            <div className="custom-food-list">
              {filteredFoods.map((food) => (
                <article className="custom-food-item" key={food._id}>
                  <div className="custom-food-item-icon">
                    <Apple size={20} />
                  </div>

                  <div className="custom-food-item-content">
                    <div className="custom-food-item-title">
                      <h3>{food.name}</h3>
                      <span>{food.category}</span>
                    </div>

                    <p>
                      {food.servingSize} {food.servingUnit} ·{" "}
                      {food.calories} kcal
                    </p>

                    <div className="custom-food-macros">
                      <span>P {food.protein}g</span>
                      <span>C {food.carbohydrates}g</span>
                      <span>F {food.fat}g</span>
                    </div>
                  </div>

                  <div className="custom-item-actions">
                    <button
                      type="button"
                      onClick={() => editFood(food)}
                      aria-label={`Edit ${food.name}`}
                    >
                      <Pencil size={16} />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeFood(food._id)}
                      aria-label={`Delete ${food.name}`}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default CustomFoods;
