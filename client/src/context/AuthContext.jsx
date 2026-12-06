
import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback
} from "react";
import authService from "../services/authService";
import api from "../services/api";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [maintenanceMode, setMaintenanceMode] = useState(false);
  const [platformLoading, setPlatformLoading] = useState(true);
  const [platformName, setPlatformName] = useState("WotkFlow");

  const loadPlatformStatus = useCallback(async () => {
    try {
      const response = await api.get("/platform/status");

      setMaintenanceMode(response.data.maintenanceMode || false);
      setPlatformName(response.data.platformName || "WotkFlow");
    } catch (error) {
      console.error("Unable to load platform status:", error);
    } finally {
      setPlatformLoading(false);
    }
  }, []);

  const refreshUser = useCallback(async () => {
    try {
      const response = await authService.getMe();
      const updatedUser = response.user || response.data?.user || null;

      setUser(updatedUser);
      return updatedUser;
    } catch (error) {
      console.error("Unable to refresh user:", error);
      throw error;
    }
  }, []);

  useEffect(() => {
    let mounted = true;

    const loadUser = async () => {
      try {
        const response = await authService.getMe();

        if (mounted) {
          setUser(response.user || response.data?.user || null);
        }
      } catch {
        if (mounted) {
          setUser(null);
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    };

    loadUser();
    loadPlatformStatus();

    return () => {
      mounted = false;
    };
  }, [loadPlatformStatus]);

  useEffect(() => {
    const interval = setInterval(loadPlatformStatus, 30000);

    return () => clearInterval(interval);
  }, [loadPlatformStatus]);

  const register = async (userData) => {
    const response = await authService.register(userData);
    setUser(response.user);
    return response;
  };

  const login = async (credentials) => {
    const response = await authService.login(credentials);
    setUser(response.user);
    await loadPlatformStatus();
    return response;
  };

  const logout = async () => {
    try {
      await authService.logout();
    } finally {
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        setUser,
        refreshUser,
        loading,
        isAuthenticated: Boolean(user),
        isAdmin: user?.role === "admin",
        maintenanceMode,
        platformLoading,
        platformName,
        refreshPlatformStatus: loadPlatformStatus,
        register,
        login,
        logout
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
};
