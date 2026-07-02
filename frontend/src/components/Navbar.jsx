import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function Navbar() {
  const { user } = useAuth();
  const navigate = useNavigate();

  return (
    <header className="nav">
      <div className="container nav__row">
        <Link to="/" className="nav__brand">
          <span className="nav__brand-mark">MR</span>
          Meridian
        </Link>
        <nav className="nav__links">
          <a href="#modules">Modules</a>
          <a href="#operations">Operations</a>
          <a href="#access">Access</a>
        </nav>
        <div className="nav__actions">
          {user ? (
            <button
              className="btn btn--dark btn--sm"
              onClick={() => navigate(user.role === "admin" ? "/admin" : "/portal")}
            >
              Go to dashboard
            </button>
          ) : (
            <>
              <Link to="/login" className="btn btn--ghost btn--sm">Log in</Link>
              <Link to="/register" className="btn btn--dark btn--sm">Register now</Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
