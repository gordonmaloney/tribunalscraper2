import { useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/useAuth";

const getAuthErrorMessage = (errorCode) => {
  if (errorCode === "email_unavailable") return "An account with that email already exists.";
  if (errorCode === "invalid_password") return "Password must be at least 12 characters.";
  if (errorCode === "invalid_email") return "Please enter a valid email address.";
  if (errorCode === "invalid_credentials") return "Email or password is incorrect.";
  if (errorCode === "rate_limited") return "Too many attempts, try again later.";
  if (errorCode === "server_error") return "Server error. Please try again in a moment.";
  if (errorCode === "request_failed") return "Request failed. Please try again.";
  if (errorCode?.includes("API base URL not configured")) {
    return "API connection is not configured yet. Add VITE_TENANTACT_API_URL.";
  }
  return `Could not authenticate (${errorCode || "unknown_error"}).`;
};

const AuthPage = () => {
  const { isAuthenticated, login, signup } = useAuth();
  const [mode, setMode] = useState("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [showLoginInstead, setShowLoginInstead] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  if (isAuthenticated) return <Navigate to="/" replace />;

  const from = location.state?.from?.pathname || "/";

  const onSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setShowLoginInstead(false);
    if (mode === "signup" && password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    setIsSubmitting(true);
    try {
      if (mode === "signup") {
        await signup({ email: email.trim(), password });
      } else {
        await login({ email: email.trim(), password });
      }
      navigate(from, { replace: true });
    } catch (err) {
      setError(getAuthErrorMessage(err.message));
      if (err.message === "email_unavailable") {
        setShowLoginInstead(true);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="container auth-page">
      <div className="card card-padding auth-card">
        <h1 className="auth-title">
          {mode === "signup" ? "Create account" : "Log in"}
        </h1>
        <p className="auth-subtitle">
          Bookmark cases and add notes to decisions.
        </p>
        <form onSubmit={onSubmit} className="auth-form">
          <div className="form-group">
            <label className="form-label">Email</label>
            <input className="form-input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </div>
          <div className="form-group">
            <label className="form-label">Password</label>
            <input className="form-input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          </div>
          {mode === "signup" && (
            <div className="form-group">
              <label className="form-label">Confirm password</label>
              <input
                className="form-input"
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
              />
            </div>
          )}

          {error && <div className="repeat-alert">{error}</div>}
          {showLoginInstead && mode === "signup" && (
            <div style={{ marginTop: "-0.25rem" }}>
              <button
                type="button"
                className="btn btn-text"
                onClick={() => {
                  setMode("login");
                  setError("");
                  setShowLoginInstead(false);
                }}
                disabled={isSubmitting}
              >
                This email already has an account. Log in instead
              </button>
            </div>
          )}

          <div className="auth-actions">
            <button type="submit" className="btn btn-primary auth-primary-btn" disabled={isSubmitting}>
              {isSubmitting ? "Please wait…" : mode === "signup" ? "Create account" : "Log in"}
            </button>
            <button
              type="button"
              className="btn btn-text auth-secondary-btn"
              onClick={() => setMode((current) => (current === "signup" ? "login" : "signup"))}
              disabled={isSubmitting}
            >
              {mode === "signup" ? "Have an account? Log in" : "Need an account? Sign up"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AuthPage;
