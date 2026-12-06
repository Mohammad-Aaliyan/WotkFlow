
import { useEffect, useState } from "react";
import {
  Activity,
  CalendarDays,
  Clock3,
  Flame,
  Target,
  Utensils,
  Dumbbell,
  TrendingUp,
  RefreshCw
} from "lucide-react";
import api from "../services/api";

const periods = [
  { label: "7 Days", value: "week" },
  { label: "30 Days", value: "month" },
  { label: "12 Months", value: "year" }
];

const emptyData = {
  summary: {},
  activity: [],
  workoutCategories: [],
  goals: []
};

function StatCard({ icon: Icon, label, value, suffix = "", description }) {
  return (
    <div className="analytics-stat-card">
      <div className="analytics-stat-icon">
        <Icon size={20} />
      </div>
      <p>{label}</p>
      <h2>{Number(value || 0).toLocaleString()}{suffix}</h2>
      <span>{description}</span>
    </div>
  );
}

function Analytics() {
  const [period, setPeriod] = useState("week");
  const [data, setData] = useState(emptyData);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadAnalytics = async (selectedPeriod = period) => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get(
        `/analytics?period=${selectedPeriod}`
      );

      setData(response.data || emptyData);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load your analytics. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAnalytics(period);
  }, [period]);

  const summary = data.summary || {};
  const activity = data.activity || [];
  const categories = data.workoutCategories || [];
  const goals = data.goals || [];

  const maxMinutes = Math.max(
    1,
    ...activity.map((day) => Number(day.minutes) || 0)
  );

  const maxCalories = Math.max(
    1,
    ...activity.map((day) => Number(day.foodCalories) || 0)
  );

  const maxCategory = Math.max(
    1,
    ...categories.map((item) => Number(item.count) || 0)
  );

  return (
    <div className="analytics-page">
      <div className="analytics-heading">
        <div>
          <span className="analytics-eyebrow">YOUR PERFORMANCE</span>
          <h1>Fitness Analytics</h1>
          <p>Understand your progress and see how your habits are developing.</p>
        </div>

        <button
          className="analytics-refresh"
          onClick={() => loadAnalytics()}
          disabled={loading}
        >
          <RefreshCw size={17} />
          Refresh
        </button>
      </div>

      <div className="analytics-periods">
        {periods.map((item) => (
          <button
            key={item.value}
            className={period === item.value ? "active" : ""}
            onClick={() => setPeriod(item.value)}
          >
            {item.label}
          </button>
        ))}
      </div>

      {error && (
        <div className="analytics-error">
          <span>{error}</span>
          <button onClick={() => loadAnalytics()}>Try again</button>
        </div>
      )}

      {loading ? (
        <div className="analytics-loading">
          <RefreshCw className="analytics-spinner" size={25} />
          <p>Loading your progress...</p>
        </div>
      ) : (
        <>
          <div className="analytics-section-heading">
            <div>
              <h2>Performance overview</h2>
              <p>Your recorded activity for the selected period</p>
            </div>
          </div>

          <div className="analytics-stats-grid">
            <StatCard
              icon={Dumbbell}
              label="Workouts completed"
              value={summary.totalWorkouts}
              description="Completed workout sessions"
            />
            <StatCard
              icon={Clock3}
              label="Training time"
              value={summary.totalMinutes}
              suffix=" min"
              description="Total recorded workout time"
            />
            <StatCard
              icon={Flame}
              label="Calories burned"
              value={summary.totalCaloriesBurned}
              description="Estimated from your sessions"
            />
            <StatCard
              icon={Activity}
              label="Average completion"
              value={summary.averageCompletion}
              suffix="%"
              description="Average session completion"
            />
            <StatCard
              icon={CalendarDays}
              label="Active days"
              value={summary.activeDays}
              description="Days with a recorded workout"
            />
            <StatCard
              icon={Target}
              label="Exercises completed"
              value={summary.completedExercises}
              description={`${summary.totalExercises || 0} exercises recorded`}
            />
          </div>

          <div className="analytics-charts-grid">
            <section className="analytics-panel">
              <div className="analytics-panel-heading">
                <div>
                  <h3>Workout activity</h3>
                  <p>Training minutes per day or month</p>
                </div>
                <Clock3 size={19} />
              </div>

              {activity.some((day) => day.minutes > 0) ? (
                <div className="analytics-bar-chart">
                  {activity.map((day) => (
                    <div className="analytics-bar-item" key={day.date}>
                      <span className="analytics-bar-value">
                        {Math.round(day.minutes)}
                      </span>
                      <div className="analytics-bar-track">
                        <div
                          className="analytics-bar-fill"
                          style={{
                            height: `${Math.max(
                              day.minutes > 0 ? 5 : 0,
                              (day.minutes / maxMinutes) * 100
                            )}%`
                          }}
                        />
                      </div>
                      <span className="analytics-bar-label">
                        {day.label}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="analytics-empty">
                  <Activity size={28} />
                  <p>No workout sessions recorded in this period.</p>
                </div>
              )}
            </section>

            <section className="analytics-panel">
              <div className="analytics-panel-heading">
                <div>
                  <h3>Nutrition trends</h3>
                  <p>Logged food calories per day or month</p>
                </div>
                <Utensils size={19} />
              </div>

              {activity.some((day) => day.foodCalories > 0) ? (
                <div className="analytics-bar-chart nutrition-chart">
                  {activity.map((day) => (
                    <div className="analytics-bar-item" key={day.date}>
                      <span className="analytics-bar-value">
                        {Math.round(day.foodCalories)}
                      </span>
                      <div className="analytics-bar-track">
                        <div
                          className="analytics-bar-fill"
                          style={{
                            height: `${Math.max(
                              day.foodCalories > 0 ? 5 : 0,
                              (day.foodCalories / maxCalories) * 100
                            )}%`
                          }}
                        />
                      </div>
                      <span className="analytics-bar-label">
                        {day.label}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="analytics-empty">
                  <Utensils size={28} />
                  <p>No food entries recorded in this period.</p>
                </div>
              )}
            </section>
          </div>

          <div className="analytics-details-grid">
            <section className="analytics-panel">
              <div className="analytics-panel-heading">
                <div>
                  <h3>Nutrition summary</h3>
                  <p>Total nutrients logged during this period</p>
                </div>
                <Flame size={19} />
              </div>

              <div className="analytics-nutrition-summary">
                <div>
                  <span>Food calories</span>
                  <strong>{Number(summary.totalFoodCalories || 0).toLocaleString()} kcal</strong>
                </div>
                <div>
                  <span>Protein</span>
                  <strong>{summary.protein || 0} g</strong>
                </div>
                <div>
                  <span>Carbohydrates</span>
                  <strong>{summary.carbs || 0} g</strong>
                </div>
                <div>
                  <span>Fat</span>
                  <strong>{summary.fat || 0} g</strong>
                </div>
              </div>
            </section>

            <section className="analytics-panel">
              <div className="analytics-panel-heading">
                <div>
                  <h3>Workout distribution</h3>
                  <p>Sessions grouped by workout name</p>
                </div>
                <TrendingUp size={19} />
              </div>

              {categories.length > 0 ? (
                <div className="analytics-categories">
                  {categories.map((item) => (
                    <div className="analytics-category" key={item.name}>
                      <div className="analytics-category-label">
                        <span>{item.name}</span>
                        <strong>{item.count}</strong>
                      </div>
                      <div className="analytics-category-track">
                        <div
                          style={{
                            width: `${(item.count / maxCategory) * 100}%`
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="analytics-empty">
                  <Dumbbell size={28} />
                  <p>Your workout distribution will appear here.</p>
                </div>
              )}
            </section>
          </div>

          <section className="analytics-panel analytics-goals-panel">
            <div className="analytics-panel-heading">
              <div>
                <h3>Fitness goal progress</h3>
                <p>
                  {summary.completedGoals || 0} of {summary.totalGoals || 0} goals completed
                </p>
              </div>
              <Target size={19} />
            </div>

            {goals.length > 0 ? (
              <div className="analytics-goals-list">
                {goals.map((goal) => (
                  <div className="analytics-goal" key={goal.id}>
                    <div className="analytics-goal-top">
                      <div>
                        <strong>{goal.title}</strong>
                        <span>{goal.category}</span>
                      </div>
                      <strong>{goal.progress}%</strong>
                    </div>

                    <div className="analytics-goal-track">
                      <div style={{ width: `${goal.progress}%` }} />
                    </div>

                    <div className="analytics-goal-bottom">
                      <span>
                        {goal.currentValue} / {goal.targetValue} {goal.unit}
                      </span>
                      <span>{goal.status}</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="analytics-empty">
                <Target size={28} />
                <p>Create a fitness goal to start tracking your progress here.</p>
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}

export default Analytics;
