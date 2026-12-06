
import React from "react";
import { AlertTriangle, RefreshCw } from "lucide-react";

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);

    this.state = {
      hasError: false
    };
  }

  static getDerivedStateFromError() {
    return {
      hasError: true
    };
  }

  componentDidCatch(error, errorInfo) {
    console.error("WotkFlow application error:", error, errorInfo);
  }

  handleRefresh = () => {
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <main className="min-h-screen flex items-center justify-center bg-[#f7f9f6] px-5 py-12">
          <div className="w-full max-w-xl rounded-3xl border border-gray-200 bg-white p-8 text-center shadow-sm sm:p-12">
            <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-2xl bg-red-50 text-red-600">
              <AlertTriangle size={38} />
            </div>

            <p className="mb-3 text-sm font-bold uppercase tracking-[0.2em] text-red-600">
              WotkFlow Error 500
            </p>

            <h1 className="mb-4 text-3xl font-bold text-gray-900">
              Something went wrong
            </h1>

            <p className="mb-8 leading-7 text-gray-600">
              WotkFlow encountered an unexpected problem. You can try
              reloading the application.
            </p>

            <button
              onClick={this.handleRefresh}
              className="mx-auto flex items-center justify-center gap-2 rounded-xl bg-green-700 px-6 py-3 font-semibold text-white transition hover:bg-green-800"
            >
              <RefreshCw size={18} />
              Reload application
            </button>
          </div>
        </main>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
