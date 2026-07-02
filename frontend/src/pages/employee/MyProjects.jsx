import React, { useEffect, useState } from "react";
import api, { extractError } from "../../api/api.js";
import { useToast } from "../../context/ToastContext.jsx";
import StatusChip from "../../components/StatusChip.jsx";

export default function MyProjects() {
  const { pushToast } = useToast();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/projects")
      .then(({ data }) => setProjects(data.projects))
      .catch((err) => pushToast(extractError(err, "Could not load your projects."), "error"))
      .finally(() => setLoading(false));
  }, []);

  return (
    <>
      <div className="dash__header">
        <div>
          <h1>Projects</h1>
          <p>Engagements you're currently assigned to.</p>
        </div>
      </div>

      {loading ? (
        <div className="panel"><div className="panel__body"><p>Loading projects…</p></div></div>
      ) : projects.length === 0 ? (
        <div className="panel">
          <div className="empty-state">
            <h3>No projects yet</h3>
            <p>Once an admin assigns you to a project, it will show up here.</p>
          </div>
        </div>
      ) : (
        projects.map((p) => (
          <div className="panel" key={p.id}>
            <div className="panel__head">
              <div>
                <h2>{p.name}</h2>
                <p style={{ fontSize: 13, marginTop: 4 }}>{p.client || "Internal"}{p.description ? ` · ${p.description}` : ""}</p>
              </div>
              <StatusChip status={p.status} />
            </div>
            <div className="panel__body">
              <p style={{ fontSize: 13, color: "var(--ink-faint)" }}>
                {p.start_date ? `Started ${p.start_date}` : "Start date not set"}
                {p.end_date ? ` · Target end ${p.end_date}` : ""}
              </p>
              {p.team?.length > 0 && (
                <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: 14 }}>
                  {p.team.map((t) => (
                    <span key={t.employee_id} className="pill" style={{ background: "var(--paper-dim)", color: "var(--ink)", padding: "6px 12px" }}>
                      {t.first_name} {t.last_name} · {t.role_in_project}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        ))
      )}
    </>
  );
}
