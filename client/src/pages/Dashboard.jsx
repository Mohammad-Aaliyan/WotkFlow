
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  Clock3,
  Flame,
  Footprints,
  Heart,
  Plus,
  ScanLine,
  Sparkles,
  Target,
  Trophy,
  Dumbbell,
  Utensils,
  RefreshCw
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import api from "../services/api";

const Dashboard = () => {
  const { user } = useAuth();

  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadDashboard = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/dashboard");
      setDashboard(response.data);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load your dashboard. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const dashboardUser = dashboard?.user || {};
  const summary = dashboard?.summary || {};
  const today = dashboard?.today || {};
  const nutrition = today.nutrition || {};
  const activity = dashboard?.activity || [];
  const recentWorkouts = dashboard?.recentWorkouts || [];

  const xp = dashboardUser.xp ?? user?.xp ?? 0;
  const level = dashboardUser.level ?? user?.level ?? 1;
  const xpProgress = dashboardUser.xpProgress ?? 0;
  const xpRemaining = dashboardUser.xpToNextLevel ?? 500;

  const firstName =
    dashboardUser.name?.split(" ")[0] ||
    user?.name?.split(" ")[0] ||
    "Athlete";

  const maxMinutes = Math.max(
    1,
    ...activity.map((day) => Number(day.minutes) || 0)
  );

  const formatDate = (date) => {
    if (!date) return "Date unavailable";

    return new Date(date).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric"
    });
  };

  return (
    <div className="dashboard-page">
      <section className="dashboard-welcome">
        <div>
          <span className="section-label">YOUR FITNESS OVERVIEW</span>
          <h1>Welcome back, {firstName}.</h1>
          <p>Every small step moves you closer to your goals.</p>
        </div>

        <div className="welcome-actions">
          <div className="welcome-date">
            <CalendarDays size={17} />
            {new Date().toLocaleDateString("en-US", {
              weekday: "long",
              month: "long",
              day: "numeric"
            })}
          </div>

          <button
            className="dashboard-refresh"
            onClick={loadDashboard}
            disabled={loading}
            aria-label="Refresh dashboard"
          >
            <RefreshCw size={17} />
            Refresh
          </button>
        </div>
      </section>

      {error && (
        <div className="dashboard-error">
          <span>{error}</span>
          <button onClick={loadDashboard}>Try again</button>
        </div>
      )}

      {loading ? (
        <div className="dashboard-loading">
          <RefreshCw size={25} className="dashboard-spinner" />
          <p>Loading your fitness overview...</p>
        </div>
      ) : dashboard ? (
        <>
          <section className="dashboard-stats">
            <article className="stat-card">
              <div className="stat-card-top">
                <span>Workouts</span>
                <div className="stat-icon green">
                  <Dumbbell size={19} />
                </div>
              </div>
              <strong>{summary.workouts || 0}</strong>
              <span className="stat-caption">Completed this week</span>
            </article>

            <article className="stat-card">
              <div className="stat-card-top">
                <span>Active minutes</span>
                <div className="stat-icon orange">
                  <Clock3 size={19} />
                </div>
              </div>
              <strong>{summary.activeMinutes || 0}</strong>
              <span className="stat-caption">Training time this week</span>
            </article>

            <article className="stat-card">
              <div className="stat-card-top">
                <span>Calories burned</span>
                <div className="stat-icon red">
                  <Flame size={19} />
                </div>
              </div>
              <strong>
                {Number(summary.caloriesBurned || 0).toLocaleString()}
              </strong>
              <span className="stat-caption">Recorded this week</span>
            </article>

            <article className="stat-card">
              <div className="stat-card-top">
                <span>Steps</span>
                <div className="stat-icon blue">
                  <Footprints size={19} />
                </div>
              </div>
              <strong className="dashboard-unavailable-value">
                Not connected
              </strong>
              <span className="stat-caption">No step-tracking source yet</span>
            </article>
          </section>

          <section className="dashboard-grid">
            <article className="dashboard-card activity-card">
              <div className="card-heading">
                <div>
                  <h2>Activity overview</h2>
                  <p>Your recorded weekly training activity</p>
                </div>
                <span className="card-period">Last 7 days</span>
              </div>

              {activity.some((day) => day.minutes > 0) ? (
                <>
                  <div className="activity-chart">
                    {activity.map((item) => (
                      <div className="chart-column" key={item.date}>
                        <div className="chart-bar-area">
                          <div
                            className="chart-bar"
                            style={{
                              height: `${
                                item.minutes > 0
                                  ? Math.max(
                                      4,
                                      (item.minutes / maxMinutes) * 100
                                    )
                                  : 0
                              }%`
                            }}
                          />
                        </div>
                        <span>{item.day}</span>
                      </div>
                    ))}
                  </div>

                  <div className="chart-note">
                    <Activity size={16} />
                    {summary.activeDays || 0} active days recorded this week.
                  </div>
                </>
              ) : (
                <div className="dashboard-empty-chart">
                  <Activity size={28} />
                  <h3>No activity recorded yet</h3>
                  <p>Complete a workout and your weekly chart will update.</p>
                  <Link to="/workouts" className="text-link">
                    Explore workouts <ArrowRight size={15} />
                  </Link>
                </div>
              )}
            </article>

            <article className="dashboard-card level-card">
              <div className="card-heading">
                <div>
                  <h2>Your level</h2>
                  <p>Keep earning XP to progress</p>
                </div>
                <Trophy size={21} className="level-trophy" />
              </div>

              <div className="level-display">
                <div className="level-number">{level}</div>
                <div>
                  <strong>Level {level}</strong>
                  <span>
                    {dashboardUser.fitnessLevel
                      ? `${dashboardUser.fitnessLevel} athlete`
                      : "Fitness Explorer"}
                  </span>
                </div>
              </div>

              <div className="xp-details">
                <span>{xp.toLocaleString()} XP</span>
                <span>{xpRemaining} XP to next level</span>
              </div>

              <div className="progress-track">
                <div style={{ width: `${xpProgress}%` }} />
              </div>

              <Link to="/achievements" className="text-link">
                View achievements <ArrowRight size={15} />
              </Link>
            </article>
          </section>

          <section className="dashboard-grid lower-grid">
            <article className="dashboard-card workout-card">
              <div className="card-heading">
                <div>
                  <h2>Today's training</h2>
                  <p>Your recorded activity today</p>
                </div>
                <span className="small-icon">
                  <CalendarDays size={19} />
                </span>
              </div>

              {today.workouts > 0 ? (
                <div className="dashboard-today-complete">
                  <div className="empty-icon">
                    <Trophy size={27} />
                  </div>
                  <h3>Workout completed!</h3>
                  <p>
                    You have completed {today.workouts} workout
                    {today.workouts === 1 ? "" : "s"} today.
                  </p>
                  <Link to="/workout-history" className="text-link">
                    View workout history <ArrowRight size={15} />
                  </Link>
                </div>
              ) : (
                <div className="empty-workout">
                  <div className="empty-icon">
                    <Dumbbell size={27} />
                  </div>
                  <h3>No completed workout today</h3>
                  <p>Choose a workout and make a start on today's progress.</p>
                  <Link to="/workouts" className="primary-button">
                    <Plus size={17} /> Explore workouts
                  </Link>
                </div>
              )}
            </article>

            <article className="dashboard-card goals-card">
              <div className="card-heading">
                <div>
                  <h2>Daily goals</h2>
                  <p>Your recorded activity today</p>
                </div>
                <Target size={21} className="goal-icon" />
              </div>

              <div className="goal-item">
                <div className="goal-symbol">
                  <Dumbbell size={18} />
                </div>
                <div className="goal-info">
                  <strong>Complete a workout</strong>
                  <span>{today.workouts > 0 ? "1 of 1 completed" : "0 of 1 completed"}</span>
                  <div className="mini-progress">
                    <div
                      style={{
                        width: today.workouts > 0 ? "100%" : "0%"
                      }}
                    />
                  </div>
                </div>
              </div>

              <div className="goal-item">
                <div className="goal-symbol">
                  <Utensils size={18} />
                </div>
                <div className="goal-info">
                  <strong>Track your nutrition</strong>
                  <span>
                    {today.foodEntries > 0
                      ? `${today.foodEntries} food entries recorded`
                      : "No food entries recorded"}
                  </span>
                  <div className="mini-progress">
                    <div
                      style={{
                        width: today.foodEntries > 0 ? "100%" : "0%"
                      }}
                    />
                  </div>
                </div>
              </div>

              <div className="goal-item">
                <div className="goal-symbol">
                  <Footprints size={18} />
                </div>
                <div className="goal-info">
                  <strong>Daily steps</strong>
                  <span>Step tracking not connected</span>
                  <div className="mini-progress">
                    <div style={{ width: "0%" }} />
                  </div>
                </div>
              </div>
            </article>
          </section>

          <section className="dashboard-grid dashboard-nutrition-section">
            <article className="dashboard-card dashboard-nutrition-card">
              <div className="card-heading">
                <div>
                  <h2>Today's nutrition</h2>
                  <p>Totals from your food diary</p>
                </div>
                <Heart size={21} className="goal-icon" />
              </div>

              <div className="dashboard-nutrition-stats">
                <div>
                  <span>Calories</span>
                  <strong>{nutrition.calories || 0} kcal</strong>
                </div>
                <div>
                  <span>Protein</span>
                  <strong>{nutrition.protein || 0} g</strong>
                </div>
                <div>
                  <span>Carbs</span>
                  <strong>{nutrition.carbs || 0} g</strong>
                </div>
                <div>
                  <span>Fat</span>
                  <strong>{nutrition.fat || 0} g</strong>
                </div>
              </div>

              <Link to="/food-diary" className="text-link">
                Open food diary <ArrowRight size={15} />
              </Link>
            </article>

            <article className="dashboard-card dashboard-recent-card">
              <div className="card-heading">
                <div>
                  <h2>Recent workouts</h2>
                  <p>Your latest completed sessions</p>
                </div>
                <Dumbbell size={21} className="goal-icon" />
              </div>

              {recentWorkouts.length > 0 ? (
                <div className="dashboard-recent-list">
                  {recentWorkouts.map((workout) => (
                    <div className="dashboard-recent-item" key={workout.id}>
                      <div className="dashboard-recent-icon">
                        <Dumbbell size={18} />
                      </div>
                      <div className="dashboard-recent-info">
                        <strong>{workout.name}</strong>
                        <span>
                          {formatDate(workout.completedAt)} · {workout.duration} min
                        </span>
                      </div>
                      <span className="dashboard-recent-calories">
                        {workout.caloriesBurned} kcal
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="dashboard-recent-empty">
                  <p>Your completed workouts will appear here.</p>
                </div>
              )}

              <Link to="/workout-history" className="text-link">
                View all workouts <ArrowRight size={15} />
              </Link>
            </article>
          </section>

          <section className="quick-access-section">
            <div className="card-heading">
              <div>
                <h2>Quick access</h2>
                <p>Your most useful fitness tools</p>
              </div>
            </div>

            <div className="quick-access-grid">
              <Link to="/scans" className="quick-access-card">
                <div className="quick-icon">
                  <ScanLine size={22} />
                </div>
                <div>
                  <strong>AI Scan Center</strong>
                  <span>Explore fitness scanners</span>
                </div>
                <ArrowUpRight size={18} />
              </Link>

              <Link to="/coach" className="quick-access-card">
                <div className="quick-icon">
                  <Sparkles size={22} />
                </div>
                <div>
                  <strong>AI Fitness Coach</strong>
                  <span>Get training guidance</span>
                </div>
                <ArrowUpRight size={18} />
              </Link>

              <Link to="/nutrition" className="quick-access-card">
                <div className="quick-icon">
                  <Flame size={22} />
                </div>
                <div>
                  <strong>Nutrition Tracker</strong>
                  <span>Track your daily meals</span>
                </div>
                <ArrowUpRight size={18} />
              </Link>

              <Link to="/analytics" className="quick-access-card">
                <div className="quick-icon">
                  <Activity size={22} />
                </div>
                <div>
                  <strong>Progress Analytics</strong>
                  <span>Review your performance</span>
                </div>
                <ArrowUpRight size={18} />
              </Link>
            </div>
          </section>
        </>
      ) : null}
    </div>
  );
};

export default Dashboard;
