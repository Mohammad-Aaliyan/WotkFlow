import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Activity, ArrowRight, Eye, EyeOff, Lock, Mail } from "lucide-react";
import { useAuth } from "../context/AuthContext";

const Login = () => {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [form, setForm] = useState({
    email: "",
    password: ""
  });

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await login(form);
      const role = response.user.role;

      if (role === "admin") navigate("/admin");
      else if (role === "moderator") navigate("/moderator");
      else navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Unable to log in. Please check your details.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-decoration">
        <div className="auth-decoration-circle"></div>
        <div className="auth-decoration-content">
          <Activity size={45} />
          <h2>Build strength.<br />Find your flow.</h2>
          <p>Your journey starts with one step.</p>
        </div>
      </div>

      <div className="auth-form-side">
        <Link to="/" className="brand auth-brand">
          <span className="brand-icon"><Activity size={21} /></span>
          <span>Wotk<span>Flow</span></span>
        </Link>

        <form className="auth-form" onSubmit={handleSubmit}>
          <span className="section-label">WELCOME BACK</span>
          <h1>Log in to WotkFlow</h1>
          <p className="auth-subtitle">Continue your fitness journey.</p>

          {error && <div className="form-error">{error}</div>}

          <label>Email address</label>
          <div className="input-wrapper">
            <Mail size={18} />
            <input
              type="email"
              name="email"
              placeholder="you@example.com"
              value={form.email}
              onChange={handleChange}
              required
            />
          </div>

          <label>Password</label>
          <div className="input-wrapper">
            <Lock size={18} />
            <input
              type={showPassword ? "text" : "password"}
              name="password"
              placeholder="Enter your password"
              value={form.password}
              onChange={handleChange}
              required
            />
            <button
              type="button"
              className="password-toggle"
              onClick={() => setShowPassword(!showPassword)}
              aria-label="Toggle password visibility"
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>

          <div className="auth-options">
            <span></span>
            <Link to="/forgot-password">Forgot password?</Link>
          </div>

          <button className="primary-button auth-submit" disabled={loading}>
            {loading ? "Logging in..." : "Log in"}
            {!loading && <ArrowRight size={18} />}
          </button>

          <p className="auth-switch">
            Don't have an account? <Link to="/register">Create account</Link>
          </p>
        </form>
      </div>
    </div>
  );
};

export default Login;