import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";

export default function Login() {
  const { login } = useAuth();
  const { pushToast } = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!form.email || !form.password) {
      setError("Enter both your email and password.");
      return;
    }
    setLoading(true);
    const res = await login(form.email.trim(), form.password);
    setLoading(false);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    pushToast("Welcome back.", "success");
    navigate(res.user.role === "admin" ? "/admin" : "/portal");
  };

  return (
    <div className="auth-shell">
      <div className="auth-shell__side">
        <Link to="/" className="auth-card__brand" style={{ color: "#f3f5ef" }}>
          <span className="nav__brand-mark">MR</span>
          Meridian
        </Link>
        <p className="auth-shell__quote">
          "The register doesn't lie. <span>Every hour, every payslip, every project</span> — in one place, for everyone who needs it."
        </p>
        <div style={{ fontFamily: "var(--font-mono)", fontSize: 12, color: "rgba(243,245,239,0.5)", position: "relative", zIndex: 1 }}>
          MERIDIAN WORKFORCE SYSTEM — EST. 2026
        </div>
      </div>

      <div className="auth-shell__form-wrap">
        <div className="auth-card">
          <Link to="/" className="auth-card__brand">
            <span className="nav__brand-mark" style={{ background: "var(--ink)", color: "var(--accent-tint)" }}>MR</span>
            Meridian
          </Link>
          <h1>Log in</h1>
          <p className="auth-card__sub">Use your registered email and password to access your dashboard.</p>

          {error && <div className="form-error">{error}</div>}

          <form onSubmit={handleSubmit} noValidate>
            <div className="field">
              <label htmlFor="email">Email</label>
              <input id="email" name="email" type="email" autoComplete="email" value={form.email} onChange={handleChange} placeholder="you@company.com" />
            </div>
            <div className="field">
              <label htmlFor="password">Password</label>
              <input id="password" name="password" type="password" autoComplete="current-password" value={form.password} onChange={handleChange} placeholder="••••••••" />
            </div>
            <button type="submit" className={`btn btn--dark btn--full ${loading ? "btn--loading" : ""}`} disabled={loading}>
              Log in
            </button>
          </form>

          <p className="form-note">
            New here? <Link to="/register">Register now</Link>
          </p>
          <p className="field-hint" style={{ textAlign: "center", marginTop: 18 }}>
            Demo admin — admin@ems.local / Admin@123
          </p>
        </div>
      </div>
    </div>
  );
}
