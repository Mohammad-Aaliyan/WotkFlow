
import { NavLink, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Dumbbell,
  Activity,
  CalendarDays,
  History,
  Utensils,
  ScanLine,
  Brain,
  BarChart3,
  Trophy,
  Medal,
  Bell,
  X,
  UserRound,
  Settings,
  LogOut
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

const navigation = [
  { label: "Overview", path: "/dashboard", icon: LayoutDashboard },
  { label: "Workouts", path: "/workouts", icon: Dumbbell },
  { label: "Exercise Library", path: "/exercises", icon: Activity },
  { label: "Training Planner", path: "/training-planner", icon: CalendarDays },
  { label: "Workout History", path: "/workout-history", icon: History },
  { label: "Nutrition", path: "/nutrition", icon: Utensils },
  { label: "AI Scan Center", path: "/scans", icon: ScanLine },
  { label: "AI Coach", path: "/coach", icon: Brain },
  { label: "Analytics", path: "/analytics", icon: BarChart3 },
  { label: "Achievements", path: "/achievements", icon: Trophy },
  { label: "Leaderboard", path: "/leaderboard", icon: Medal },
  { label: "Notifications", path: "/notifications", icon: Bell }
];

const Sidebar = ({ open, onClose }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await logout();
      navigate("/login");
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  return (
    <>
      {open && (
        <div
          className="sidebar-overlay"
          onClick={onClose}
        />
      )}

      <aside className={`sidebar ${open ? "sidebar-open" : ""}`}>
        <div className="sidebar-brand">
          <span className="brand-icon">
            <Activity size={21} />
          </span>

          <span>
            Wotk<span>Flow</span>
          </span>

          <button
            className="sidebar-close"
            onClick={onClose}
            aria-label="Close navigation"
          >
            <X size={20} />
          </button>
        </div>

        <div className="sidebar-label">WORKSPACE</div>

        <nav className="sidebar-navigation">
          {navigation.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === "/dashboard"}
                className={({ isActive }) =>
                  `sidebar-link ${isActive ? "active" : ""}`
                }
                onClick={onClose}
              >
                <Icon size={19} />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="sidebar-bottom">
          <NavLink
            to="/profile"
            end
            className={({ isActive }) =>
              `sidebar-link ${isActive ? "active" : ""}`
            }
            onClick={onClose}
          >
            <UserRound size={19} />
            <span>My Profile</span>
          </NavLink>

          {/* <NavLink
            to="/settings"
            className={({ isActive }) =>
              `sidebar-link ${isActive ? "disabled" : ""}`
            }
            onClick={onClose}
          >
            <Settings size={19} />
            <span>Settings</span>
          </NavLink> */}

          <div className="sidebar-user">
            <div className="user-avatar">
              {user?.avatar ? (
                <img src={user.avatar} alt="" />
              ) : (
                user?.name?.charAt(0)?.toUpperCase() || "U"
              )}
            </div>

            <div className="sidebar-user-info">
              <strong>{user?.name || "User"}</strong>
              <span>Level {user?.level || 1}</span>
            </div>

            <button
              onClick={handleLogout}
              title="Log out"
              aria-label="Log out"
            >
              <LogOut size={18} />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
