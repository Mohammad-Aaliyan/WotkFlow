import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Wrench, RefreshCw, LogOut } from "lucide-react";
import { useAuth } from "../context/AuthContext";

const Maintenance = () => {
  const { platformName, logout } = useAuth();
  const navigate = useNavigate();
  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogout = async () => {
    try {
      setLoggingOut(true);
      await logout();
      navigate("/login", { replace: true });
    } catch (error) {
      console.error("Logout failed:", error);
      setLoggingOut(false);
    }
  };

  const handleRefresh = () => {
    window.location.reload();
  };

  return (
    <main className="min-h-screen flex items-center justify-center bg-gray-50 px-5 py-12">
      <div className="w-full max-w-lg rounded-3xl border border-gray-200 bg-white p-8 text-center shadow-sm">
        <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-2xl bg-green-50 text-green-700">
          <Wrench size={38} />
        </div>

        <p className="mb-3 text-sm font-semibold uppercase tracking-widest text-green-700">
          Scheduled maintenance
        </p>

        <h1 className="mb-4 text-3xl font-bold text-gray-900">
          We'll be back soon
        </h1>

        <p className="mb-8 leading-7 text-gray-600">
          {platformName || "WotkFlow"} is temporarily unavailable while we
          make improvements. Please check back shortly.
        </p>

        <div className="flex flex-col gap-3">
          <button
            onClick={handleRefresh}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-green-700 px-5 py-3 font-semibold text-white transition hover:bg-green-800"
          >
            <RefreshCw size={18} />
            Refresh website
          </button>

          <button
            onClick={handleLogout}
            disabled={loggingOut}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-gray-300 px-5 py-3 font-semibold text-gray-700 transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <LogOut size={18} />
            {loggingOut ? "Logging out..." : "Log out"}
          </button>
        </div>
      </div>
    </main>
  );
};

export default Maintenance;