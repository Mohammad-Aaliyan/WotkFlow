import { useEffect, useState } from "react";
import { Download, Smartphone, X } from "lucide-react";

const PWAInstallButton = () => {
  const [installPrompt, setInstallPrompt] = useState(null);
  const [installed, setInstalled] = useState(false);
  const [showInstructions, setShowInstructions] = useState(false);

  useEffect(() => {
    const isStandalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      window.navigator.standalone === true;

    setInstalled(isStandalone);

    const handleBeforeInstall = (event) => {
      event.preventDefault();
      setInstallPrompt(event);
    };

    const handleInstalled = () => {
      setInstalled(true);
      setInstallPrompt(null);
      setShowInstructions(false);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstall);
    window.addEventListener("appinstalled", handleInstalled);

    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstall);
      window.removeEventListener("appinstalled", handleInstalled);
    };
  }, []);

  const handleInstall = async () => {
    if (!installPrompt) {
      setShowInstructions((current) => !current);
      return;
    }

    await installPrompt.prompt();

    const result = await installPrompt.userChoice;

    if (result.outcome === "accepted") {
      setInstallPrompt(null);
    }
  };

  if (installed) {
    return null;
  }

  return (
    <div className="pwa-install-container">
      <button
        type="button"
        className="pwa-install-button"
        onClick={handleInstall}
      >
        {installPrompt ? (
          <Download size={18} />
        ) : (
          <Smartphone size={18} />
        )}

        <span>Install WotkFlow</span>
      </button>

      {showInstructions && (
        <div className="pwa-install-instructions">
          <button
            type="button"
            className="pwa-instructions-close"
            onClick={() => setShowInstructions(false)}
            aria-label="Close installation instructions"
          >
            <X size={17} />
          </button>

          <strong>Add WotkFlow to your home screen</strong>

          <p>
            In Chrome, open the browser menu (⋮), then choose
            <strong> Install app</strong> or <strong>Add to Home screen</strong>.
          </p>
        </div>
      )}
    </div>
  );
};

export default PWAInstallButton;