import React from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function DashboardLayout({ navItems, brandLabel }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const initials = (user?.email || "?").slice(0, 2).toUpperCase();

  return (
    <div className="dash">
      <aside className="dash__sidebar">
        <div className="dash__brand">
          <span className="dash__brand-mark">MR</span>
          {brandLabel}
        </div>

        <nav className="dash__nav">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) => `dash__nav-item${isActive ? " is-active" : ""}`}
            >
              <span className="dash__nav-code">{item.code}</span>
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="dash__footer">
          <div className="dash__user">
            <div className="dash__avatar">{initials}</div>
            <div>
              <div className="dash__user-name">{user?.email}</div>
              <div className="dash__user-role">{user?.role}</div>
            </div>
          </div>
          <button className="dash__logout" onClick={handleLogout}>Log out</button>
        </div>
      </aside>

      <main className="dash__main">
        <Outlet />
      </main>
    </div>
  );
}
