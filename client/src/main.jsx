import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App";
import { AuthProvider } from "./context/AuthContext";
import MaintenanceGate from "./components/MaintenanceGate";
import PWAInstallButton from "./components/PWAInstallButton";
import "./index.css";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <MaintenanceGate>
          <App />
        </MaintenanceGate>
        <PWAInstallButton />
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>
);