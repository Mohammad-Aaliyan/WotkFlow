
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  UserRound,
  Mail,
  CalendarDays,
  Trophy,
  Activity,
  RefreshCw
} from "lucide-react";
import adminService from "../services/adminService";

const AdminUserDetails = () => {
  const { id } = useParams();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadUser = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await adminService.getUserDetails(id);
      setUser(response.user || response.data?.user || response.data || null);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load user details."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUser();
  }, [id]);

  if (loading) {
    return <div className="admin-loading">Loading user details...</div>;
  }

  if (error || !user) {
    return (
      <div className="admin-user-details-page">
        <Link to="/admin/users" className="admin-back-link">
          <ArrowLeft size={17} /> Back to users
        </Link>
        <div className="admin-error-message">
          {error || "User not found."}
        </div>
      </div>
    );
  }

  const joinedDate = user.createdAt
    ? new Date(user.createdAt).toLocaleDateString()
    : "Not available";

  const lastLogin = user.lastLogin
    ? new Date(user.lastLogin).toLocaleString()
    : "No recorded login";

  const roleLabel =
    user.role === "admin" ? "Admin" : "User";

  return (
    <div className="admin-user-details-page">
      <div className="admin-page-heading">
        <div>
          <Link to="/admin/users" className="admin-back-link">
            <ArrowLeft size={17} /> Back to users
          </Link>
          <span className="admin-eyebrow">USER MANAGEMENT</span>
          <h1>User Details</h1>
          <p>Account information and activity overview.</p>
        </div>

        <button
          className="admin-secondary-button"
          onClick={loadUser}
          disabled={loading}
        >
          <RefreshCw size={16} /> Refresh
        </button>
      </div>

      <section className="admin-user-profile-card">
        <div className="admin-user-profile-avatar">
          {user.avatar ? (
            <img src={user.avatar} alt="" />
          ) : (
            <UserRound size={36} />
          )}
        </div>

        <div className="admin-user-profile-info">
          <h2>{user.name || user.username}</h2>
          <p>@{user.username}</p>
          <div className="admin-user-profile-tags">
            <span
              className={`admin-status-pill ${
                user.isActive ? "active" : "inactive"
              }`}
            >
              {user.isActive ? "Active account" : "Inactive account"}
            </span>
            <span className="admin-role-tag">{roleLabel}</span>
          </div>
        </div>
      </section>

      <div className="admin-user-detail-grid">
        <section className="admin-detail-card">
          <div className="admin-detail-card-heading">
            <Mail size={19} />
            <h3>Contact information</h3>
          </div>

          <div className="admin-detail-row">
            <span>Email address</span>
            <strong>{user.email || "Not provided"}</strong>
          </div>

          <div className="admin-detail-row">
            <span>Email verified</span>
            <strong>{user.isEmailVerified ? "Yes" : "No"}</strong>
          </div>

          <div className="admin-detail-row">
            <span>Account username</span>
            <strong>{user.username || "Not provided"}</strong>
          </div>
        </section>

        <section className="admin-detail-card">
          <div className="admin-detail-card-heading">
            <CalendarDays size={19} />
            <h3>Account information</h3>
          </div>

          <div className="admin-detail-row">
            <span>Joined</span>
            <strong>{joinedDate}</strong>
          </div>

          <div className="admin-detail-row">
            <span>Last login</span>
            <strong>{lastLogin}</strong>
          </div>

          <div className="admin-detail-row">
            <span>Account status</span>
            <strong>{user.isActive ? "Active" : "Inactive"}</strong>
          </div>

          <div className="admin-detail-row">
            <span>Role</span>
            <strong>{roleLabel}</strong>
          </div>
        </section>

        <section className="admin-detail-card">
          <div className="admin-detail-card-heading">
            <Trophy size={19} />
            <h3>Fitness progress</h3>
          </div>

          <div className="admin-detail-row">
            <span>Fitness level</span>
            <strong>{user.fitnessLevel || "Not set"}</strong>
          </div>

          <div className="admin-detail-row">
            <span>XP</span>
            <strong>{user.xp ?? 0}</strong>
          </div>

          <div className="admin-detail-row">
            <span>Level</span>
            <strong>{user.level ?? 1}</strong>
          </div>

          <div className="admin-detail-row">
            <span>Badges</span>
            <strong>{user.badges?.length ?? 0}</strong>
          </div>
        </section>

        <section className="admin-detail-card">
          <div className="admin-detail-card-heading">
            <Activity size={19} />
            <h3>Profile information</h3>
          </div>

          <div className="admin-detail-row">
            <span>Bio</span>
            <strong>{user.bio || "No bio provided"}</strong>
          </div>
        </section>
      </div>
    </div>
  );
};

export default AdminUserDetails;
