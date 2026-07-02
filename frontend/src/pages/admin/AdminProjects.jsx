import React, { useEffect, useState } from "react";
import api, { extractError } from "../../api/api.js";
import { useToast } from "../../context/ToastContext.jsx";
import Modal from "../../components/Modal.jsx";
import StatusChip from "../../components/StatusChip.jsx";

export default function AdminProjects() {
  const { pushToast } = useToast();
  const [projects, setProjects] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);

  const [showCreate, setShowCreate] = useState(false);
  const [createForm, setCreateForm] = useState({ name: "", client: "", description: "", startDate: "", endDate: "" });
  const [createError, setCreateError] = useState("");
  const [creating, setCreating] = useState(false);

  const [assignProject, setAssignProject] = useState(null);
  const [assignEmployeeId, setAssignEmployeeId] = useState("");
  const [assignRole, setAssignRole] = useState("Contributor");
  const [assigning, setAssigning] = useState(false);

  const load = () => {
    setLoading(true);
    Promise.all([api.get("/projects"), api.get("/employees")])
      .then(([pr, er]) => {
        setProjects(pr.data.projects);
        setEmployees(er.data.employees.filter((e) => e.employment_status === "active"));
      })
      .catch((err) => pushToast(extractError(err, "Could not load projects."), "error"))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const handleCreateChange = (e) => setCreateForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const handleCreate = async (e) => {
    e.preventDefault();
    setCreateError("");
    if (!createForm.name) {
      setCreateError("Project name is required.");
      return;
    }
    setCreating(true);
    try {
      const { data } = await api.post("/projects", createForm);
      setProjects((list) => [data.project, ...list]);
      pushToast("Project created.", "success");
      setShowCreate(false);
      setCreateForm({ name: "", client: "", description: "", startDate: "", endDate: "" });
    } catch (err) {
      setCreateError(extractError(err, "Could not create project."));
    } finally {
      setCreating(false);
    }
  };

  const changeStatus = async (project, status) => {
    try {
      const { data } = await api.patch(`/projects/${project.id}`, { status });
      setProjects((list) => list.map((p) => (p.id === project.id ? { ...p, ...data.project } : p)));
      pushToast("Project status updated.", "success");
    } catch (err) {
      pushToast(extractError(err, "Could not update project."), "error");
    }
  };

  const openAssign = (project) => {
    setAssignProject(project);
    setAssignEmployeeId("");
    setAssignRole("Contributor");
  };

  const handleAssign = async () => {
    if (!assignEmployeeId) return;
    setAssigning(true);
    try {
      await api.post(`/projects/${assignProject.id}/assign`, { employeeId: Number(assignEmployeeId), roleInProject: assignRole });
      pushToast("Employee assigned to project.", "success");
      load();
      setAssignProject(null);
    } catch (err) {
      pushToast(extractError(err, "Could not assign employee."), "error");
    } finally {
      setAssigning(false);
    }
  };

  const unassign = async (project, employeeId) => {
    try {
      await api.delete(`/projects/${project.id}/assign/${employeeId}`);
      pushToast("Employee removed from project.", "success");
      load();
    } catch (err) {
      pushToast(extractError(err, "Could not remove employee."), "error");
    }
  };

  return (
    <>
      <div className="dash__header">
        <div>
          <h1>Projects</h1>
          <p>{projects.length} project{projects.length === 1 ? "" : "s"} on record.</p>
        </div>
        <div className="dash__header-actions">
          <button className="btn btn--dark" onClick={() => setShowCreate(true)}>New project</button>
        </div>
      </div>

      {loading ? (
        <div className="panel"><div className="panel__body"><p>Loading projects…</p></div></div>
      ) : projects.length === 0 ? (
        <div className="panel"><div className="empty-state"><h3>No projects yet</h3><p>Create your first project to start assigning employees.</p></div></div>
      ) : (
        projects.map((p) => (
          <div className="panel" key={p.id}>
            <div className="panel__head">
              <div>
                <h2>{p.name}</h2>
                <p style={{ fontSize: 13, marginTop: 4 }}>{p.client || "Internal"} {p.description ? `· ${p.description}` : ""}</p>
              </div>
              <div className="row-actions" style={{ alignItems: "center" }}>
                <StatusChip status={p.status} />
                <select value={p.status} onChange={(e) => changeStatus(p, e.target.value)} style={{ padding: "7px 10px", border: "1px solid var(--line-strong)", borderRadius: "var(--radius)", fontSize: 13 }}>
                  <option value="active">Active</option>
                  <option value="on-hold">On hold</option>
                  <option value="completed">Completed</option>
                </select>
                <button className="btn btn--ghost btn--sm" onClick={() => openAssign(p)}>Assign</button>
              </div>
            </div>
            <div className="panel__body">
              {p.team.length === 0 ? (
                <p style={{ fontSize: 13, color: "var(--ink-faint)" }}>No one assigned yet.</p>
              ) : (
                <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
                  {p.team.map((t) => (
                    <div key={t.employee_id} className="pill" style={{ background: "var(--paper-dim)", color: "var(--ink)", padding: "6px 12px", display: "flex", alignItems: "center", gap: 8 }}>
                      <span>{t.first_name} {t.last_name} · {t.role_in_project}</span>
                      <button onClick={() => unassign(p, t.employee_id)} style={{ background: "none", border: "none", color: "var(--stamp-red)", cursor: "pointer", fontSize: 14, lineHeight: 1 }}>×</button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        ))
      )}

      {showCreate && (
        <Modal
          title="New project"
          onClose={() => { setShowCreate(false); setCreateError(""); }}
          footer={
            <>
              <button className="btn btn--ghost btn--sm" onClick={() => setShowCreate(false)}>Cancel</button>
              <button className={`btn btn--dark btn--sm ${creating ? "btn--loading" : ""}`} onClick={handleCreate} disabled={creating}>Create project</button>
            </>
          }
        >
          {createError && <div className="form-error">{createError}</div>}
          <form onSubmit={handleCreate} noValidate>
            <div className="field"><label>Project name</label><input name="name" value={createForm.name} onChange={handleCreateChange} /></div>
            <div className="field"><label>Client</label><input name="client" value={createForm.client} onChange={handleCreateChange} placeholder="Internal" /></div>
            <div className="field"><label>Description</label><textarea name="description" rows={3} value={createForm.description} onChange={handleCreateChange} /></div>
            <div className="field-row">
              <div className="field"><label>Start date</label><input type="date" name="startDate" value={createForm.startDate} onChange={handleCreateChange} /></div>
              <div className="field"><label>End date</label><input type="date" name="endDate" value={createForm.endDate} onChange={handleCreateChange} /></div>
            </div>
          </form>
        </Modal>
      )}

      {assignProject && (
        <Modal
          title={`Assign to ${assignProject.name}`}
          onClose={() => setAssignProject(null)}
          footer={
            <>
              <button className="btn btn--ghost btn--sm" onClick={() => setAssignProject(null)}>Cancel</button>
              <button className={`btn btn--dark btn--sm ${assigning ? "btn--loading" : ""}`} onClick={handleAssign} disabled={assigning || !assignEmployeeId}>Assign</button>
            </>
          }
        >
          <div className="field">
            <label>Employee</label>
            <select value={assignEmployeeId} onChange={(e) => setAssignEmployeeId(e.target.value)}>
              <option value="">Select employee</option>
              {employees.map((e) => <option key={e.id} value={e.id}>{e.first_name} {e.last_name} — {e.employee_code}</option>)}
            </select>
          </div>
          <div className="field"><label>Role on project</label><input value={assignRole} onChange={(e) => setAssignRole(e.target.value)} /></div>
        </Modal>
      )}
    </>
  );
}
