import { useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Maintenance from "../pages/Maintenance";

const MaintenanceGate = ({ children }) => {
  const location = useLocation();

  const {
    user,
    loading,
    maintenanceMode,
    platformLoading,
    isAdmin
  } = useAuth();

  if (location.pathname === "/login") {
    return children;
  }

  if (loading || platformLoading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-3">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-gray-200 border-t-green-600" />
        <p>Loading WotkFlow...</p>
      </div>
    );
  }

  if (maintenanceMode && !isAdmin) {
    return <Maintenance />;
  }

  return children;
};

export default MaintenanceGate;