import { createContext, useContext, useEffect, useState } from "react";
import { Link, Navigate, Route, Routes, useNavigate } from "react-router-dom";
import api, { clearToken, getToken, setToken } from "./api.js";

const AuthContext = createContext(null);

function useAuth() {
  return useContext(AuthContext);
}

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(Boolean(getToken()));

  useEffect(() => {
    const token = getToken();
    if (!token) return;

    api
      .get("/auth/me")
      .then(({ data }) => setUser(data.user))
      .catch(() => {
        clearToken();
      })
      .finally(() => setLoading(false));
  }, []);

  function saveSession(session) {
    setToken(session.token);
    setUser(session.user);
  }

  function logout() {
    clearToken();
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, saveSession, logout }}>
      {loading ? (
        <main className="loading-screen">
          <span className="loader" aria-label="Loading your workspace" />
        </main>
      ) : (
        <Routes>
          <Route path="/" element={<Navigate to={user ? "/dashboard" : "/login"} replace />} />
          <Route path="/login" element={user ? <Navigate to="/dashboard" replace /> : <AuthPage mode="login" />} />
          <Route path="/signup" element={user ? <Navigate to="/dashboard" replace /> : <AuthPage mode="signup" />} />
          <Route path="/dashboard" element={user ? <Dashboard /> : <Navigate to="/login" replace />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      )}
    </AuthContext.Provider>
  );
}

function Brand() {
  return (
    <Link className="brand" to="/" aria-label="Askeva home">
      <span className="brand-mark">A</span>
      <span>askeva</span>
    </Link>
  );
}

function AuthPage({ mode }) {
  const isSignup = mode === "signup";
  const { saveSession } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "", confirmPassword: "" });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  function updateField(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
    setError("");
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (isSignup && form.password !== form.confirmPassword) {
      setError("Your passwords don't match.");
      return;
    }

    setSubmitting(true);
    setError("");
    try {
      const endpoint = isSignup ? "/auth/signup" : "/auth/login";
      const payload = isSignup
        ? { name: form.name, email: form.email, password: form.password }
        : { email: form.email, password: form.password };
      const { data } = await api.post(endpoint, payload);
      saveSession(data);
      navigate("/dashboard", { replace: true });
    } catch (requestError) {
      setError(requestError.response?.data?.message || "We couldn't connect. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="auth-layout">
      <section className="auth-panel">
        <Brand />
        <div className="auth-content">
          <div className="eyebrow"><span className="eyebrow-line" /> YOUR SPACE, IN FOCUS</div>
          <h1>{isSignup ? <>Make room for<br />great work.</> : <>A clearer day<br />starts here.</>}</h1>
          <p className="auth-intro">
            {isSignup
              ? "Create your account and bring everything you need into one calm, focused workspace."
              : "Welcome back. Sign in to pick up right where your best work begins."}
          </p>
          <form className="auth-form" onSubmit={handleSubmit}>
            {isSignup && (
              <label className="field">
                <span>Your name</span>
                <input name="name" value={form.name} onChange={updateField} placeholder="Alex Morgan" autoComplete="name" minLength="2" maxLength="80" required />
              </label>
            )}
            <label className="field">
              <span>Email address</span>
              <input name="email" type="email" value={form.email} onChange={updateField} placeholder="you@example.com" autoComplete="email" required />
            </label>
            <label className="field">
              <span>Password</span>
              <input name="password" type="password" value={form.password} onChange={updateField} placeholder="At least 8 characters" autoComplete={isSignup ? "new-password" : "current-password"} minLength="8" required />
            </label>
            {isSignup && (
              <label className="field">
                <span>Confirm password</span>
                <input name="confirmPassword" type="password" value={form.confirmPassword} onChange={updateField} placeholder="Enter your password again" autoComplete="new-password" minLength="8" required />
              </label>
            )}
            {error && <p className="form-error" role="alert">{error}</p>}
            <button className="primary-button" type="submit" disabled={submitting}>
              {submitting ? "Please wait..." : isSignup ? "Create your account" : "Sign in to your workspace"}
              {!submitting && <span aria-hidden="true">↗</span>}
            </button>
          </form>
          <p className="auth-switch">
            {isSignup ? "Already have an account?" : "New to Askeva?"}{" "}
            <Link to={isSignup ? "/login" : "/signup"}>{isSignup ? "Sign in" : "Create an account"}</Link>
          </p>
        </div>
        <p className="panel-footer">A little more clarity, every day.</p>
      </section>
    </main>
  );
}

function Dashboard() {
  const { user, logout } = useAuth();
  const firstName = user.name.trim().split(/\s+/)[0];
  const initial = firstName.charAt(0).toUpperCase();

  return (
    <main className="dashboard-page">
      <header className="dashboard-nav">
        <Brand />
        <div className="nav-right">
          <span className="nav-status"><span className="live-dot" /> YOUR WORKSPACE</span>
          <span className="avatar" aria-label={`${user.name}'s profile`}>{initial}</span>
          <button className="logout-button" onClick={logout}>Sign out <span aria-hidden="true">↗</span></button>
        </div>
      </header>
      <section className="welcome-card">
        <div className="welcome-content">
          <div className="eyebrow"><span className="eyebrow-line" /> YOUR SPACE, IN FOCUS</div>
          <h1>Good to have<br />you here, <em>{firstName}.</em></h1>
          <p>Your workspace is ready.</p>
          <div className="welcome-meta"><span className="live-dot" /> YOU’RE SIGNED IN AS <strong>{user.email}</strong></div>
        </div>
      </section>
    </main>
  );
}

export default App;
