
import { useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { Menu, ShieldCheck } from "lucide-react";
import AdminSidebar from "../components/AdminSidebar";

const pageTitles = {
  "/admin": "Admin Overview",
  "/admin/users": "User Management",
  "/admin/workouts": "Workout Management",
  "/admin/foods": "Food Management",
  "/admin/achievements": "Achievement Management",
  "/admin/nutrition": "Nutrition Records",
  "/admin/scans": "Scan Management",
  "/admin/analytics": "Analytics & Reports",
  "/admin/settings": "Platform Settings"
};

const AdminLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();

  const pageTitle = pageTitles[location.pathname] || "Admin Workspace";

  return (
    <div className="admin-layout">
      <AdminSidebar
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="admin-main">
        <header className="admin-header">
          <button
            className="admin-menu-button"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open admin navigation"
          >
            <Menu size={22} />
          </button>

          <div className="admin-header-title">
            <h1>{pageTitle}</h1>
            <span>Manage your WotkFlow platform</span>
          </div>

          <div className="admin-header-status">
            <ShieldCheck size={18} />
            <span>Admin Access</span>
          </div>
        </header>

        <main className="admin-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
