import React, { useEffect, useState } from "react";
import api, { extractError } from "../../api/api.js";
import { useToast } from "../../context/ToastContext.jsx";

export default function AdminOverview() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const { pushToast } = useToast();

  const load = () => {
    setLoading(true);
    api
      .get("/stats/admin")
      .then(({ data }) => setStats(data))
      .catch((err) => pushToast(extractError(err, "Could not load dashboard stats."), "error"))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  return (
    <>
      <div className="dash__header">
        <div>
          <h1>Overview</h1>
          <p>A live snapshot of staff, attendance, payroll and project activity.</p>
        </div>
      </div>

      {loading || !stats ? (
        <div className="stat-cards">
          {[1, 2, 3, 4].map((i) => (
            <div className="stat-card" key={i}>
              <div className="stat-card__label">Loading…</div>
              <div className="stat-card__value">—</div>
            </div>
          ))}
        </div>
      ) : (
        <div className="stat-cards">
          <div className="stat-card">
            <div className="stat-card__label">Total employees</div>
            <div className="stat-card__value">{stats.totalEmployees}</div>
            <div className="stat-card__sub">Active on roster</div>
          </div>
          <div className="stat-card">
            <div className="stat-card__label">Present today</div>
            <div className="stat-card__value">{stats.presentToday}</div>
            <div className="stat-card__sub">Clocked in so far</div>
          </div>
          <div className="stat-card">
            <div className="stat-card__label">Active projects</div>
            <div className="stat-card__value">{stats.activeProjects}</div>
            <div className="stat-card__sub">In progress</div>
          </div>
          <div className="stat-card">
            <div className="stat-card__label">Pending leave</div>
            <div className="stat-card__value">{stats.pendingLeaves}</div>
            <div className="stat-card__sub">Awaiting your review</div>
          </div>
        </div>
      )}

      <div className="panel">
        <div className="panel__head">
          <h2>Headcount by department</h2>
        </div>
        <div className="panel__body">
          {stats?.byDept?.length ? (
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              {stats.byDept.map((d) => {
                const max = Math.max(...stats.byDept.map((x) => x.c), 1);
                return (
                  <div key={d.name}>
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 6 }}>
                      <span>{d.name}</span>
                      <span style={{ fontFamily: "var(--font-mono)", color: "var(--ink-faint)" }}>{d.c}</span>
                    </div>
                    <div style={{ height: 6, background: "var(--paper-dim)", borderRadius: 4, overflow: "hidden" }}>
                      <div
                        style={{
                          height: "100%",
                          width: `${(d.c / max) * 100}%`,
                          background: "var(--accent)",
                          transition: "width 0.6s var(--ease)",
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <p>No department data yet.</p>
          )}
        </div>
      </div>

      <div className="panel">
        <div className="panel__head">
          <h2>Pending payroll</h2>
        </div>
        <div className="panel__body">
          <p>{stats?.pendingPayroll ?? 0} payslip(s) awaiting release. Head to the Payroll section to review and mark them as paid.</p>
        </div>
      </div>
    </>
  );
}
