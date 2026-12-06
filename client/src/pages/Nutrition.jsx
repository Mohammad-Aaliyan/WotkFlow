
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Apple,
  Flame,
  Beef,
  Wheat,
  Droplets,
  BookOpen,
  CalendarDays,
  ArrowRight,
  Utensils,
  RefreshCw,
  AlertCircle
} from "lucide-react";

import { getFoodLogsFromApi } from "../services/nutritionService";

const targets = {
  calories: 2200,
  protein: 140,
  carbs: 250,
  fat: 70
};

const Nutrition = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const loadNutrition = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await getFoodLogsFromApi();

        if (active) {
          setLogs(Array.isArray(data) ? data : []);
        }
      } catch (err) {
        if (active) {
          setError(
            err.response?.data?.message ||
              err.message ||
              "Unable to load your nutrition data."
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadNutrition();

    return () => {
      active = false;
    };
  }, []);

  const totals = useMemo(
    () =>
      logs.reduce(
        (total, item) => ({
          calories: total.calories + (Number(item.calories) || 0),
          protein: total.protein + (Number(item.protein) || 0),
          carbs: total.carbs + (Number(item.carbs) || 0),
          fat: total.fat + (Number(item.fat) || 0)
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

  const progress = (value, target) =>
    target > 0
      ? Math.min(100, Math.round((value / target) * 100))
      : 0;

  const macros = [
    {
      name: "Protein",
      value: totals.protein,
      target: targets.protein,
      icon: Beef
    },
    {
      name: "Carbs",
      value: totals.carbs,
      target: targets.carbs,
      icon: Wheat
    },
    {
      name: "Fat",
      value: totals.fat,
      target: targets.fat,
      icon: Droplets
    }
  ];

  return (
    <div className="nutrition-page">
      <div className="page-heading-row">
        <div>
          <span className="section-label">
            FUEL YOUR PROGRESS
          </span>

          <h1>Nutrition</h1>

          <p>
            Understand your food intake and build healthier habits.
          </p>
        </div>

        <Link to="/food-diary" className="primary-button">
          <Apple size={17} />
          Log food
        </Link>
      </div>

      {error && (
        <div className="form-error">
          <AlertCircle size={17} />
          {error}
        </div>
      )}

      {loading ? (
        <div className="workout-empty">
          <RefreshCw className="spin" size={25} />
          <p>Loading your nutrition data...</p>
        </div>
      ) : (
        <>
          <section className="nutrition-calorie-card">
            <div className="calorie-main">
              <div className="calorie-heading">
                <span>DAILY CALORIES</span>
                <Flame size={20} />
              </div>

              <strong>
                {Math.round(totals.calories).toLocaleString()}
              </strong>

              <span className="calorie-target">
                of {targets.calories.toLocaleString()} kcal target
              </span>

              <div className="nutrition-progress-track">
                <div
                  style={{
                    width: `${progress(
                      totals.calories,
                      targets.calories
                    )}%`
                  }}
                />
              </div>

              <div className="calorie-footer">
                <span>
                  {Math.max(
                    0,
                    targets.calories - totals.calories
                  ).toLocaleString()} kcal remaining
                </span>

                <span>
                  {progress(
                    totals.calories,
                    targets.calories
                  )}%
                </span>
              </div>
            </div>

            <div className="calorie-side-icon">
              <Apple size={42} />
            </div>
          </section>

          <div className="nutrition-section-heading">
            <div>
              <h2>Macronutrients</h2>
              <p>
                Your daily protein, carbohydrate and fat intake.
              </p>
            </div>
          </div>

          <div className="macro-grid">
            {macros.map((macro) => {
              const Icon = macro.icon;
              const percentage = progress(
                macro.value,
                macro.target
              );

              return (
                <article className="macro-card" key={macro.name}>
                  <div className="macro-card-top">
                    <span className="macro-icon">
                      <Icon size={19} />
                    </span>

                    <span>{macro.name}</span>
                  </div>

                  <strong>
                    {macro.value.toFixed(1)} <small>g</small>
                  </strong>

                  <div className="macro-progress-track">
                    <div
                      style={{
                        width: `${percentage}%`
                      }}
                    />
                  </div>

                  <div className="macro-card-footer">
                    <span>Target: {macro.target}g</span>
                    <span>{percentage}%</span>
                  </div>
                </article>
              );
            })}
          </div>
        </>
      )}

      <div className="nutrition-section-heading">
        <div>
          <h2>Nutrition tools</h2>
          <p>Manage your meals and food records.</p>
        </div>
      </div>

      <div className="nutrition-tools-grid">
        <Link
          to="/food-library"
          className="nutrition-tool-card"
        >
          <span>
            <BookOpen size={22} />
          </span>

          <strong>Food Library</strong>

          <p>
            Browse foods and their nutrition information.
          </p>

          <ArrowRight size={17} />
        </Link>

        <Link
          to="/meal-planner"
          className="nutrition-tool-card"
        >
          <span>
            <CalendarDays size={22} />
          </span>

          <strong>Meal Planner</strong>

          <p>
            Organise your meals throughout the day.
          </p>

          <ArrowRight size={17} />
        </Link>

        <Link
          to="/food-diary"
          className="nutrition-tool-card"
        >
          <span>
            <Utensils size={22} />
          </span>

          <strong>Food Diary</strong>

          <p>
            Record what you eat and review daily totals.
          </p>

          <ArrowRight size={17} />
        </Link>
      </div>

      <p className="nutrition-disclaimer">
        Nutrition values are approximate starter database estimates,
        not medical or dietary advice. Daily targets are example
        values and can be changed in a later profile settings module.
      </p>
    </div>
  );
};

export default Nutrition;
