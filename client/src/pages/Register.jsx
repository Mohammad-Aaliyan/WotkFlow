import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Activity,
  ArrowRight,
  Eye,
  EyeOff,
  Lock,
  Mail,
  User,
  AtSign
} from "lucide-react";
import { useAuth } from "../context/AuthContext";

const Register = () => {
  const navigate = useNavigate();
  const { register } = useAuth();

  const [form, setForm] = useState({
    name: "",
    username: "",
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
      await register(form);
      navigate("/dashboard");
    } catch (err) {
      const message = err.response?.data?.message;
      const validationError = err.response?.data?.errors?.[0]?.msg;
      setError(message || validationError || "Unable to create your account.");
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
          <h2>Start where you are.<br />Grow from there.</h2>
          <p>Make consistency your greatest achievement.</p>
        </div>
      </div>

      <div className="auth-form-side">
        <Link to="/" className="brand auth-brand">
          <span className="brand-icon"><Activity size={21} /></span>
          <span>Wotk<span>Flow</span></span>
        </Link>

        <form className="auth-form register-form" onSubmit={handleSubmit}>
          <span className="section-label">CREATE YOUR ACCOUNT</span>
          <h1>Join WotkFlow</h1>
          <p className="auth-subtitle">Set up your account and get started.</p>

          {error && <div className="form-error">{error}</div>}

          <label>Full name</label>
          <div className="input-wrapper">
            <User size={18} />
            <input
              type="text"
              name="name"
              placeholder="Your full name"
              value={form.name}
              onChange={handleChange}
              maxLength={60}
              required
            />
          </div>

          <label>Username</label>
          <div className="input-wrapper">
            <AtSign size={18} />
            <input
              type="text"
              name="username"
              placeholder="Choose a username"
              value={form.username}
              onChange={handleChange}
              minLength={3}
              maxLength={25}
              pattern="[A-Za-z0-9_]{3,25}"
              title="Use 3–25 letters, numbers or underscores."
              required
            />
          </div>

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
              placeholder="At least 8 characters"
              value={form.password}
              onChange={handleChange}
              minLength={8}
              maxLength={72}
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

          <button className="primary-button auth-submit" disabled={loading}>
            {loading ? "Creating account..." : "Create account"}
            {!loading && <ArrowRight size={18} />}
          </button>

          <p className="auth-switch">
            Already have an account? <Link to="/login">Log in</Link>
          </p>

          <p className="auth-terms">
            By creating an account, you agree to use WotkFlow responsibly.
          </p>
        </form>
      </div>
    </div>
  );
};

export default Register;