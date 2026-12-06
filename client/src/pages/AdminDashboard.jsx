
import { useCallback, useEffect, useState } from "react";
import {
  Users,
  UserCheck,
  UserX,
  ShieldCheck,
  Dumbbell,
  Utensils,
  ScanLine,
  Trophy,
  CalendarCheck,
  Activity,
  RefreshCw,
  AlertCircle,
  Clock
} from "lucide-react";

import adminService from "../services/adminService";

const StatCard = ({ title, value, icon: Icon, description }) => (
  <div className="admin-stat-card">
    <div className="admin-stat-top">
      <span>{title}</span>
      <div className="admin-stat-icon">
        <Icon size={21} />
      </div>
    </div>
    <strong>{Number(value || 0).toLocaleString()}</strong>
    <span className="admin-stat-description">{description}</span>
  </div>
);

const formatDate = (date) => {
  if (!date) return "Not available";

  return new Date(date).toLocaleDateString(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric"
  });
};

const AdminDashboard = () => {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadDashboard = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await adminService.getDashboard();
      setDashboard(response);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load dashboard information."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  if (loading) {
    return (
      <div className="admin-loading">
        <RefreshCw className="admin-loading-icon" size={28} />
        <p>Loading administration dashboard...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="admin-error">
        <AlertCircle size={25} />
        <div>
          <strong>Dashboard unavailable</strong>
          <p>{error}</p>
          <button onClick={loadDashboard}>
            <RefreshCw size={16} />
            Try again
          </button>
        </div>
      </div>
    );
  }

  const stats = dashboard?.stats || {};
  const users = stats.users || {};
  const recentUsers = dashboard?.recentUsers || [];

  return (
    <div className="admin-dashboard">
      <section className="admin-welcome">
        <div>
          <span className="admin-eyebrow">PLATFORM OVERVIEW</span>
          <h2>Welcome to WotkFlow Admin</h2>
          <p>
            Monitor your platform, manage accounts and keep everything
            running smoothly.
          </p>
        </div>

        <button
          className="admin-refresh-button"
          onClick={loadDashboard}
        >
          <RefreshCw size={16} />
          Refresh data
        </button>
      </section>

      <section className="admin-stats-grid">
        <StatCard
          title="Total Users"
          value={users.total}
          icon={Users}
          description="Registered accounts"
        />
        <StatCard
          title="Active Users"
          value={users.active}
          icon={UserCheck}
          description="Currently active accounts"
        />
        <StatCard
          title="Inactive Users"
          value={users.inactive}
          icon={UserX}
          description="Deactivated accounts"
        />
        <StatCard
          title="Administrators"
          value={users.admins}
          icon={ShieldCheck}
          description="Admin accounts"
        />
        <StatCard
          title="Workouts"
          value={stats.workouts}
          icon={Dumbbell}
          description="Created workout records"
        />
        <StatCard
          title="Workout Sessions"
          value={stats.workoutSessions}
          icon={CalendarCheck}
          description="Recorded workout sessions"
        />
        <StatCard
          title="Exercises"
          value={stats.exercises}
          icon={Activity}
          description="Custom exercise records"
        />
        <StatCard
          title="Food Records"
          value={stats.foods}
          icon={Utensils}
          description="Custom food records"
        />
        <StatCard
          title="Food Logs"
          value={stats.foodLogs}
          icon={Utensils}
          description="Recorded food entries"
        />
        <StatCard
          title="Meal Plans"
          value={stats.mealPlans}
          icon={CalendarCheck}
          description="Saved meal plans"
        />
        <StatCard
          title="AI Scans"
          value={stats.scans}
          icon={ScanLine}
          description="Recorded scan entries"
        />
        <StatCard
          title="Achievements"
          value={stats.achievements}
          icon={Trophy}
          description="Available achievements"
        />
      </section>

      <section className="admin-dashboard-bottom">
        <div className="admin-panel-card admin-recent-users">
          <div className="admin-panel-heading">
            <div>
              <h3>Recently Registered Users</h3>
              <p>Latest accounts created on WotkFlow</p>
            </div>
            <Users size={21} />
          </div>

          {recentUsers.length === 0 ? (
            <div className="admin-empty-state">
              No registered users found.
            </div>
          ) : (
            <div className="admin-table-wrapper">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>User</th>
                    <th>Role</th>
                    <th>Status</th>
                    <th>Joined</th>
                  </tr>
                </thead>

                <tbody>
                  {recentUsers.map((user) => (
                    <tr key={user._id}>
                      <td>
                        <div className="admin-table-user">
                          <div className="admin-table-avatar">
                            {user.name?.charAt(0)?.toUpperCase() || "U"}
                          </div>
                          <div>
                            <strong>{user.name}</strong>
                            <span>@{user.username}</span>
                          </div>
                        </div>
                      </td>

                      <td>
                        <span className={`admin-role-badge ${user.role}`}>
                          {user.role}
                        </span>
                      </td>

                      <td>
                        <span
                          className={`admin-status-badge ${
                            user.isActive ? "active" : "inactive"
                          }`}
                        >
                          {user.isActive ? "Active" : "Inactive"}
                        </span>
                      </td>

                      <td>{formatDate(user.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="admin-panel-card admin-quick-summary">
          <div className="admin-panel-heading">
            <div>
              <h3>Platform Summary</h3>
              <p>Account and activity overview</p>
            </div>
            <Activity size={21} />
          </div>

          <div className="admin-summary-item">
            <span>Moderators</span>
            <strong>{users.moderators || 0}</strong>
          </div>

          <div className="admin-summary-item">
            <span>Total notifications</span>
            <strong>{stats.notifications || 0}</strong>
          </div>

          <div className="admin-summary-item">
            <span>Registered accounts</span>
            <strong>{users.total || 0}</strong>
          </div>

          <div className="admin-summary-note">
            <Clock size={17} />
            <span>
              Statistics are loaded from your WotkFlow database.
            </span>
          </div>
        </div>
      </section>
    </div>
  );
};

export default AdminDashboard;
