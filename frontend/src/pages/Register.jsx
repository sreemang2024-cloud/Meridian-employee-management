import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import api from "../api/api.js";

export default function Register() {
  const { register } = useAuth();
  const { pushToast } = useToast();
  const navigate = useNavigate();

  const [role, setRole] = useState("employee");
  const [departments, setDepartments] = useState([]);
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    department: "",
    designation: "",
    adminCode: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api
      .get("/employees/departments")
      .catch(() => null)
      .then((res) => {
        if (res?.data?.departments) setDepartments(res.data.departments);
      });
  }, []);

  const handleChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!form.firstName || !form.lastName || !form.email || !form.password) {
      setError("Fill in your name, email and password.");
      return;
    }
    if (form.password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    if (role === "admin" && !form.adminCode) {
      setError("Enter your organisation's admin setup code.");
      return;
    }

    setLoading(true);
    const payload = {
      firstName: form.firstName.trim(),
      lastName: form.lastName.trim(),
      email: form.email.trim(),
      password: form.password,
    };
    if (role === "admin") {
      payload.adminCode = form.adminCode.trim();
    } else {
      payload.department = form.department;
      payload.designation = form.designation || "Staff";
    }

    const res = await register(payload);
    setLoading(false);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    pushToast("Account created. Welcome to Meridian.", "success");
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
          "Two logins, <span>two very different views</span> of the same, single record of truth."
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
          <h1>Register now</h1>
          <p className="auth-card__sub">Create your account to get started.</p>

          <div className="role-toggle">
            <button type="button" className={role === "employee" ? "is-active" : ""} onClick={() => setRole("employee")}>
              Employee
            </button>
            <button type="button" className={role === "admin" ? "is-active" : ""} onClick={() => setRole("admin")}>
              Admin
            </button>
          </div>

          {error && <div className="form-error">{error}</div>}

          <form onSubmit={handleSubmit} noValidate>
            <div className="field-row">
              <div className="field">
                <label htmlFor="firstName">First name</label>
                <input id="firstName" name="firstName" value={form.firstName} onChange={handleChange} placeholder="Jane" />
              </div>
              <div className="field">
                <label htmlFor="lastName">Last name</label>
                <input id="lastName" name="lastName" value={form.lastName} onChange={handleChange} placeholder="Doe" />
              </div>
            </div>

            <div className="field">
              <label htmlFor="email">Email</label>
              <input id="email" name="email" type="email" autoComplete="email" value={form.email} onChange={handleChange} placeholder="you@company.com" />
            </div>

            <div className="field">
              <label htmlFor="password">Password</label>
              <input id="password" name="password" type="password" autoComplete="new-password" value={form.password} onChange={handleChange} placeholder="At least 6 characters" />
            </div>

            {role === "employee" ? (
              <div className="field-row">
                <div className="field">
                  <label htmlFor="department">Department</label>
                  <select id="department" name="department" value={form.department} onChange={handleChange}>
                    <option value="">Select</option>
                    {departments.map((d) => (
                      <option key={d.id} value={d.name}>{d.name}</option>
                    ))}
                  </select>
                </div>
                <div className="field">
                  <label htmlFor="designation">Designation</label>
                  <input id="designation" name="designation" value={form.designation} onChange={handleChange} placeholder="SDE II" />
                </div>
              </div>
            ) : (
              <div className="field">
                <label htmlFor="adminCode">Admin setup code</label>
                <input id="adminCode" name="adminCode" value={form.adminCode} onChange={handleChange} placeholder="Provided by your organisation" />
                <p className="field-hint">Required to register with administrator access.</p>
              </div>
            )}

            <button type="submit" className={`btn btn--dark btn--full ${loading ? "btn--loading" : ""}`} disabled={loading}>
              Create account
            </button>
          </form>

          <p className="form-note">
            Already registered? <Link to="/login">Log in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
