import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Bell,
  Dumbbell,
  Trophy,
  Utensils,
  Sparkles,
  Settings,
  Check,
  CheckCheck,
  Trash2,
  LoaderCircle,
  Inbox
} from "lucide-react";

import api from "../services/api";

const icons = {
  workout: Dumbbell,
  achievement: Trophy,
  nutrition: Utensils,
  coach: Sparkles,
  system: Settings,
  general: Bell
};

const Notifications = () => {
  const navigate = useNavigate();

  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("all");

  const loadNotifications = useCallback(async () => {
    try {
      setError("");
      const response = await api.get("/notifications");

      setNotifications(response.data.notifications || []);
      setUnreadCount(response.data.unreadCount || 0);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Could not load notifications."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadNotifications();
  }, [loadNotifications]);

  const markRead = async (id) => {
    try {
      await api.patch(`/notifications/${id}/read`);
      await loadNotifications();
    } catch (err) {
      setError("Could not update notification.");
    }
  };

  const markAllRead = async () => {
    try {
      await api.patch("/notifications/read-all");
      await loadNotifications();
    } catch (err) {
      setError("Could not update notifications.");
    }
  };

  const deleteNotification = async (id) => {
    try {
      await api.delete(`/notifications/${id}`);
      await loadNotifications();
    } catch (err) {
      setError("Could not delete notification.");
    }
  };

  const clearAll = async () => {
    if (!window.confirm("Delete all your notifications?")) return;

    try {
      await api.delete("/notifications/clear");
      await loadNotifications();
    } catch (err) {
      setError("Could not clear notifications.");
    }
  };

  const openNotification = async (notification) => {
    if (!notification.read) {
      await markRead(notification._id);
    }

    if (notification.link) {
      navigate(notification.link);
    }
  };

  const visibleNotifications = notifications.filter((item) => {
    if (filter === "unread") return !item.read;
    if (filter === "read") return item.read;
    return true;
  });

  const formatDate = (date) => {
    return new Date(date).toLocaleString([], {
      dateStyle: "medium",
      timeStyle: "short"
    });
  };

  if (loading) {
    return (
      <div className="notifications-loading">
        <LoaderCircle className="profile-spinner" size={28} />
        Loading notifications...
      </div>
    );
  }

  return (
    <div className="notifications-page">
      <div className="notifications-heading">
        <div>
          <span className="profile-eyebrow">YOUR ACTIVITY</span>
          <h1>Notifications</h1>
          <p>
            Stay updated with your workouts, achievements and account.
          </p>
        </div>

        <div className="notifications-heading-count">
          <Bell size={19} />
          <span>{unreadCount} unread</span>
        </div>
      </div>

      <div className="notifications-toolbar">
        <div className="notifications-filters">
          {["all", "unread", "read"].map((item) => (
            <button
              key={item}
              type="button"
              className={filter === item ? "active" : ""}
              onClick={() => setFilter(item)}
            >
              {item.charAt(0).toUpperCase() + item.slice(1)}
            </button>
          ))}
        </div>

        <div className="notifications-actions">
          <button
            type="button"
            onClick={markAllRead}
            disabled={unreadCount === 0}
          >
            <CheckCheck size={16} />
            Mark all read
          </button>

          <button
            type="button"
            onClick={clearAll}
            disabled={notifications.length === 0}
          >
            <Trash2 size={16} />
            Clear all
          </button>
        </div>
      </div>

      {error && <div className="notifications-error">{error}</div>}

      <div className="notifications-list">
        {visibleNotifications.length === 0 ? (
          <div className="notifications-empty">
            <Inbox size={42} />
            <h3>You're all caught up</h3>
            <p>
              {filter === "unread"
                ? "You have no unread notifications."
                : "There are no notifications to display."}
            </p>
          </div>
        ) : (
          visibleNotifications.map((notification) => {
            const Icon = icons[notification.type] || Bell;

            return (
              <article
                key={notification._id}
                className={`notification-card ${
                  notification.read ? "read" : "unread"
                }`}
              >
                <button
                  type="button"
                  className="notification-main"
                  onClick={() => openNotification(notification)}
                >
                  <span className="notification-icon">
                    <Icon size={21} />
                  </span>

                  <span className="notification-content">
                    <strong>{notification.title}</strong>
                    <span>{notification.message}</span>
                    <small>{formatDate(notification.createdAt)}</small>
                  </span>

                  {!notification.read && (
                    <span className="notification-unread-dot" />
                  )}
                </button>

                <div className="notification-card-actions">
                  {!notification.read && (
                    <button
                      type="button"
                      title="Mark as read"
                      onClick={() => markRead(notification._id)}
                    >
                      <Check size={17} />
                    </button>
                  )}

                  <button
                    type="button"
                    title="Delete notification"
                    onClick={() => deleteNotification(notification._id)}
                  >
                    <Trash2 size={17} />
                  </button>
                </div>
              </article>
            );
          })
        )}
      </div>
    </div>
  );
};

export default Notifications;