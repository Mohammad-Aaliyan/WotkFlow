
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { WifiOff, RefreshCw } from "lucide-react";

const OfflinePage = () => {
  const navigate = useNavigate();

  return (
    <main className="min-h-screen flex items-center justify-center bg-[#f7f9f6] px-5 py-12">
      <div className="w-full max-w-xl rounded-3xl border border-gray-200 bg-white p-8 text-center shadow-sm sm:p-12">
        <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-2xl bg-amber-50 text-amber-600">
          <WifiOff size={38} />
        </div>

        <p className="mb-3 text-sm font-bold uppercase tracking-[0.2em] text-amber-700">
          Connection lost
        </p>

        <h1 className="mb-4 text-3xl font-bold text-gray-900">
          You're offline
        </h1>

        <p className="mb-8 leading-7 text-gray-600">
          WotkFlow needs an internet connection to load your account and
          synchronize your fitness data. Check your connection and try again.
        </p>

        <button
          onClick={() => {
            if (navigator.onLine) {
              navigate(0);
            }
          }}
          className="mx-auto flex items-center justify-center gap-2 rounded-xl bg-green-700 px-6 py-3 font-semibold text-white transition hover:bg-green-800"
        >
          <RefreshCw size={18} />
          Try again
        </button>
      </div>
    </main>
  );
};

const OfflineGuard = ({ children }) => {
  const [isOnline, setIsOnline] = useState(() => navigator.onLine);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  if (!isOnline) {
    return <OfflinePage />;
  }

  return children;
};

export default OfflineGuard;
