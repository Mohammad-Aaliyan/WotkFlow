
import { NavLink, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  Dumbbell,
  Utensils,
  ScanLine,
  Trophy,
  BarChart3,
  Settings,
  ShieldCheck,
  X,
  LogOut,
  Activity
} from "lucide-react";
import { useAuth } from "../context/AuthContext";

const navigation = [
  { label: "Overview", path: "/admin", icon: LayoutDashboard, end: true },
  { label: "User Management", path: "/admin/users", icon: Users },
  { label: "Workouts", path: "/admin/workouts", icon: Dumbbell },
  { label: "Foods", path: "/admin/foods", icon: Utensils },
  { label: "Achievements", path: "/admin/achievements", icon: Trophy },
  { label: "Nutrition Records", path: "/admin/nutrition", icon: Utensils },
  { label: "Scan Management", path: "/admin/scans", icon: ScanLine },
  { label: "Analytics & Reports", path: "/admin/analytics", icon: BarChart3 },
  { label: "Platform Settings", path: "/admin/settings", icon: Settings }
];

const AdminSidebar = ({ open, onClose }) => {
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
      {open && <div className="admin-sidebar-overlay" onClick={onClose} />}

      <aside className={`admin-sidebar ${open ? "admin-sidebar-open" : ""}`}>
        <div className="admin-sidebar-brand">
          <span className="admin-brand-icon"><Activity size={21} /></span>
          <span>Wotk<span>Flow</span></span>
          <button
            className="admin-sidebar-close"
            onClick={onClose}
            aria-label="Close admin navigation"
          >
            <X size={20} />
          </button>
        </div>

        <div className="admin-workspace-label">
          <ShieldCheck size={15} />
          ADMIN WORKSPACE
        </div>

        <nav className="admin-navigation">
          {navigation.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.end}
                className={({ isActive }) =>
                  `admin-nav-link ${isActive ? "active" : ""}`
                }
                onClick={onClose}
              >
                <Icon size={19} />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="admin-sidebar-bottom">
          <div className="admin-sidebar-user">
            <div className="admin-user-avatar">
              {user?.avatar ? (
                <img src={user.avatar} alt="" />
              ) : (
                user?.name?.charAt(0)?.toUpperCase() || "A"
              )}
            </div>

            <div className="admin-user-info">
              <strong>{user?.name || "Administrator"}</strong>
              <span>Administrator</span>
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

export default AdminSidebar;
