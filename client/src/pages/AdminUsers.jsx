
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Search,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  Eye,
  UserCheck,
  UserX,
  Users,
  X
} from "lucide-react";
import adminService from "../services/adminService";

const AdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    pages: 1,
    totalUsers: 0
  });
  const [search, setSearch] = useState("");
  const [role, setRole] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updating, setUpdating] = useState("");

  const loadUsers = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await adminService.getUsers({
        search,
        role,
        status,
        page,
        limit: 10
      });

      const data = response.data || response;

      setUsers(data.users || []);
      setPagination(
        data.pagination || {
          page: 1,
          pages: 1,
          totalUsers: 0
        }
      );
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load users.");
    } finally {
      setLoading(false);
    }
  }, [search, role, status, page]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const handleRoleChange = async (user, newRole) => {
    if (user.role === newRole) return;

    if (!["user", "admin"].includes(newRole)) {
      window.alert("Invalid account role.");
      return;
    }

    const confirmed = window.confirm(
      `Change ${user.name || user.username}'s role to ${newRole}?`
    );

    if (!confirmed) return;

    try {
      setUpdating(user._id);
      await adminService.updateUserRole(user._id, newRole);
      await loadUsers();
    } catch (err) {
      window.alert(
        err.response?.data?.message || "Unable to update user role."
      );
    } finally {
      setUpdating("");
    }
  };

  const handleStatusChange = async (user) => {
    const nextStatus = !user.isActive;

    const confirmed = window.confirm(
      `${nextStatus ? "Activate" : "Deactivate"} this account?`
    );

    if (!confirmed) return;

    try {
      setUpdating(user._id);
      await adminService.updateUserStatus(user._id, nextStatus);
      await loadUsers();
    } catch (err) {
      window.alert(
        err.response?.data?.message || "Unable to update account status."
      );
    } finally {
      setUpdating("");
    }
  };

  const clearFilters = () => {
    setSearch("");
    setRole("");
    setStatus("");
    setPage(1);
  };

  const getInitials = (user) => {
    const name = user.name || user.username || "U";

    return name
      .split(" ")
      .map((part) => part[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();
  };

  return (
    <div className="admin-users-page">
      <div className="admin-page-heading">
        <div>
          <span className="admin-eyebrow">ADMINISTRATION</span>
          <h1>User Management</h1>
          <p>View, manage, and control registered WotkFlow accounts.</p>
        </div>

        <button
          className="admin-secondary-button"
          onClick={loadUsers}
          disabled={loading}
        >
          <RefreshCw size={16} className={loading ? "admin-spin" : ""} />
          Refresh
        </button>
      </div>

      <div className="admin-user-summary">
        <div className="admin-user-summary-icon">
          <Users size={22} />
        </div>
        <div>
          <span>Total matching users</span>
          <strong>{pagination.totalUsers ?? users.length}</strong>
        </div>
      </div>

      <div className="admin-user-toolbar">
        <div className="admin-user-search">
          <Search size={18} />
          <input
            type="text"
            placeholder="Search name, username, or email..."
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(1);
            }}
          />

          {search && (
            <button
              onClick={() => {
                setSearch("");
                setPage(1);
              }}
              aria-label="Clear search"
            >
              <X size={16} />
            </button>
          )}
        </div>

        <select
          value={role}
          onChange={(event) => {
            setRole(event.target.value);
            setPage(1);
          }}
        >
          <option value="">All roles</option>
          <option value="user">User</option>
          <option value="admin">Admin</option>
        </select>

        <select
          value={status}
          onChange={(event) => {
            setStatus(event.target.value);
            setPage(1);
          }}
        >
          <option value="">All statuses</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>

        <button className="admin-clear-button" onClick={clearFilters}>
          Clear filters
        </button>
      </div>

      {error && <div className="admin-error-message">{error}</div>}

      <div className="admin-table-container">
        <div className="admin-table-header">
          <div>
            <h2>Registered Users</h2>
            <p>Manage account permissions and access.</p>
          </div>
          <span>{users.length} shown</span>
        </div>

        {loading ? (
          <div className="admin-loading">Loading users...</div>
        ) : users.length === 0 ? (
          <div className="admin-empty-state">
            <Users size={34} />
            <h3>No users found</h3>
            <p>Try changing your search or filters.</p>
          </div>
        ) : (
          <div className="admin-table-scroll">
            <table className="admin-users-table">
              <thead>
                <tr>
                  <th>User</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Fitness level</th>
                  <th>Joined</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {users.map((user) => (
                  <tr key={user._id}>
                    <td>
                      <div className="admin-user-cell">
                        {user.avatar ? (
                          <img src={user.avatar} alt="" />
                        ) : (
                          <div className="admin-user-avatar">
                            {getInitials(user)}
                          </div>
                        )}

                        <div>
                          <strong>{user.name || user.username}</strong>
                          <span>@{user.username}</span>
                          <small>{user.email}</small>
                        </div>
                      </div>
                    </td>

                    <td>
                      <select
                        className="admin-role-select"
                        value={user.role}
                        disabled={updating === user._id}
                        onChange={(event) =>
                          handleRoleChange(user, event.target.value)
                        }
                      >
                        <option value="user">User</option>
                        <option value="admin">Admin</option>
                      </select>
                    </td>

                    <td>
                      <span
                        className={`admin-status-pill ${
                          user.isActive ? "active" : "inactive"
                        }`}
                      >
                        {user.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>

                    <td>{user.fitnessLevel || "Not set"}</td>

                    <td>
                      {user.createdAt
                        ? new Date(user.createdAt).toLocaleDateString()
                        : "—"}
                    </td>

                    <td>
                      <div className="admin-user-actions">
                        <Link
                          to={`/admin/users/${user._id}`}
                          className="admin-icon-button"
                          title="View user"
                        >
                          <Eye size={17} />
                        </Link>

                        <button
                          className={`admin-icon-button ${
                            user.isActive ? "danger" : "success"
                          }`}
                          title={
                            user.isActive
                              ? "Deactivate account"
                              : "Activate account"
                          }
                          disabled={updating === user._id}
                          onClick={() => handleStatusChange(user)}
                        >
                          {user.isActive ? (
                            <UserX size={17} />
                          ) : (
                            <UserCheck size={17} />
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="admin-pagination">
          <span>
            Page {pagination.page || page} of {pagination.pages || 1}
          </span>

          <div>
            <button
              onClick={() => setPage((current) => Math.max(1, current - 1))}
              disabled={page <= 1 || loading}
              aria-label="Previous page"
            >
              <ChevronLeft size={18} />
            </button>

            <button
              onClick={() =>
                setPage((current) =>
                  Math.min(pagination.pages || 1, current + 1)
                )
              }
              disabled={page >= (pagination.pages || 1) || loading}
              aria-label="Next page"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminUsers;
