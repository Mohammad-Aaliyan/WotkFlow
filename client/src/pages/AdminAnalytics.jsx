
import { useEffect, useState } from "react";
import adminService from "../services/adminService";

const StatCard = ({ title, value, description }) => (
  <div className="admin-analytics-stat">
    <span>{title}</span>
    <strong>{value ?? 0}</strong>
    <small>{description}</small>
  </div>
);

const AdminAnalytics = () => {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadAnalytics = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await adminService.getAnalytics();
      setAnalytics(response.analytics);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load analytics."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAnalytics();
  }, []);

  if (loading) {
    return (
      <div className="admin-analytics-loading">
        Loading platform analytics...
      </div>
    );
  }

  if (error) {
    return (
      <div className="admin-analytics-error">
        <p>{error}</p>
        <button onClick={loadAnalytics}>Try again</button>
      </div>
    );
  }

  if (!analytics) {
    return <div className="admin-analytics-error">No analytics available.</div>;
  }

  const registrations = analytics.users.monthlyRegistrations || [];
  const maxRegistrations = Math.max(
    1,
    ...registrations.map((item) => item.count)
  );

  return (
    <div className="admin-analytics-page">
      <div className="admin-analytics-header">
        <div>
          <span className="admin-analytics-eyebrow">PLATFORM OVERVIEW</span>
          <h1>Analytics & Reports</h1>
          <p>Monitor user growth and platform activity.</p>
        </div>

        <button onClick={loadAnalytics} className="admin-analytics-refresh">
          Refresh data
        </button>
      </div>

      <section className="admin-analytics-section">
        <h2>User Statistics</h2>

        <div className="admin-analytics-grid">
          <StatCard
            title="Total Users"
            value={analytics.users.total}
            description="All registered accounts"
          />
          <StatCard
            title="Active Users"
            value={analytics.users.active}
            description="Currently enabled accounts"
          />
          <StatCard
            title="Disabled Users"
            value={analytics.users.disabled}
            description="Disabled accounts"
          />
        </div>
      </section>

      <section className="admin-analytics-section">
        <h2>User Growth</h2>

        <div className="admin-analytics-chart">
          <div className="admin-analytics-chart-heading">
            <div>
              <strong>New registrations</strong>
              <p>Monthly registrations over the last six months</p>
            </div>
            <span>6 months</span>
          </div>

          <div className="admin-analytics-bars">
            {registrations.map((item) => (
              <div className="admin-analytics-bar-item" key={item.month}>
                <strong>{item.count}</strong>
                <div className="admin-analytics-bar-track">
                  <div
                    className="admin-analytics-bar"
                    style={{
                      height: `${Math.max(
                        5,
                        (item.count / maxRegistrations) * 100
                      )}%`
                    }}
                  />
                </div>
                <span>{item.month}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="admin-analytics-section">
        <h2>Platform Activity</h2>

        <div className="admin-analytics-grid">
          <StatCard
            title="Workout Library"
            value={analytics.workouts.libraryItems}
            description="Workout records"
          />
          <StatCard
            title="Workout Sessions"
            value={analytics.workouts.completedSessions}
            description="Recorded workout sessions"
          />
          <StatCard
            title="Custom Foods"
            value={analytics.nutrition.customFoods}
            description="User-created food records"
          />
          <StatCard
            title="Food Logs"
            value={analytics.nutrition.foodLogs}
            description="Recorded food entries"
          />
          <StatCard
            title="Scans"
            value={analytics.scans.total}
            description="Stored scan records"
          />
          <StatCard
            title="Achievements"
            value={analytics.achievements.total}
            description="Available achievement records"
          />
        </div>
      </section>

      <p className="admin-analytics-note">
        Statistics are calculated from records currently stored in the
        WotkFlow database. Workout sessions are counted as stored sessions,
        not independently verified completed workouts.
      </p>
    </div>
  );
};

export default AdminAnalytics;
