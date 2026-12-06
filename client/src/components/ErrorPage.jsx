
import { useNavigate } from "react-router-dom";
import { AlertTriangle, ArrowLeft, Home, ShieldAlert } from "lucide-react";

const ErrorPage = ({
  code = "500",
  title = "Something went wrong",
  message = "An unexpected error occurred. Please try again.",
  icon: Icon = AlertTriangle,
  showBack = true
}) => {
  const navigate = useNavigate();

  const goHome = () => {
    navigate("/", { replace: true });
  };

  const goBack = () => {
    if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate("/", { replace: true });
    }
  };

  return (
    <main className="min-h-screen flex items-center justify-center bg-[#f7f9f6] px-5 py-12">
      <div className="w-full max-w-xl rounded-3xl border border-gray-200 bg-white p-8 text-center shadow-sm sm:p-12">
        <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-2xl bg-green-50 text-green-700">
          <Icon size={38} />
        </div>

        <p className="mb-3 text-sm font-bold uppercase tracking-[0.2em] text-green-700">
          WotkFlow Error {code}
        </p>

        <h1 className="mb-4 text-3xl font-bold text-gray-900 sm:text-4xl">
          {title}
        </h1>

        <p className="mx-auto mb-8 max-w-md leading-7 text-gray-600">
          {message}
        </p>

        <div className="flex flex-col justify-center gap-3 sm:flex-row">
          {showBack && (
            <button
              onClick={goBack}
              className="flex items-center justify-center gap-2 rounded-xl border border-gray-300 px-6 py-3 font-semibold text-gray-700 transition hover:bg-gray-100"
            >
              <ArrowLeft size={18} />
              Go back
            </button>
          )}

          <button
            onClick={goHome}
            className="flex items-center justify-center gap-2 rounded-xl bg-green-700 px-6 py-3 font-semibold text-white transition hover:bg-green-800"
          >
            <Home size={18} />
            Go to home
          </button>
        </div>
      </div>
    </main>
  );
};

export const ForbiddenPage = () => (
  <ErrorPage
    code="403"
    title="Access denied"
    message="You don't have permission to access this page. If you believe this is a mistake, contact the platform administrator."
    icon={ShieldAlert}
  />
);

export const NotFoundPage = () => (
  <ErrorPage
    code="404"
    title="Page not found"
    message="The page you're looking for doesn't exist, may have been moved, or the address may be incorrect."
    icon={AlertTriangle}
  />
);

export default ErrorPage;
