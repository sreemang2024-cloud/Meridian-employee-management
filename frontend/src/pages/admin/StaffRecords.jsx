import React, { useEffect, useMemo, useState } from "react";
import api, { extractError } from "../../api/api.js";
import { useToast } from "../../context/ToastContext.jsx";
import Modal from "../../components/Modal.jsx";
import StatusChip from "../../components/StatusChip.jsx";

const emptyForm = {
  firstName: "", lastName: "", email: "", password: "",
  department: "", designation: "", phone: "", address: "",
  dob: "", gender: "", baseSalary: "",
};

export default function StaffRecords() {
  const { pushToast } = useToast();
  const [employees, setEmployees] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [deptFilter, setDeptFilter] = useState("all");

  const [showCreate, setShowCreate] = useState(false);
  const [createForm, setCreateForm] = useState(emptyForm);
  const [createError, setCreateError] = useState("");
  const [creating, setCreating] = useState(false);

  const [viewEmployee, setViewEmployee] = useState(null);
  const [editForm, setEditForm] = useState(null);
  const [savingEdit, setSavingEdit] = useState(false);

  const loadAll = () => {
    setLoading(true);
    Promise.all([api.get("/employees"), api.get("/employees/departments")])
      .then(([empRes, deptRes]) => {
        setEmployees(empRes.data.employees);
        setDepartments(deptRes.data.departments);
      })
      .catch((err) => pushToast(extractError(err, "Could not load staff records."), "error"))
      .finally(() => setLoading(false));
  };

  useEffect(loadAll, []);

  const filtered = useMemo(() => {
    return employees.filter((e) => {
      const matchesQuery =
        !query ||
        `${e.first_name} ${e.last_name} ${e.employee_code} ${e.email}`.toLowerCase().includes(query.toLowerCase());
      const matchesDept = deptFilter === "all" || String(e.department_id) === deptFilter;
      return matchesQuery && matchesDept;
    });
  }, [employees, query, deptFilter]);

  const handleCreateChange = (e) => setCreateForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    setCreateError("");
    if (!createForm.firstName || !createForm.lastName || !createForm.email || !createForm.password) {
      setCreateError("Name, email and password are required.");
      return;
    }
    setCreating(true);
    try {
      const { data } = await api.post("/employees", {
        ...createForm,
        baseSalary: createForm.baseSalary ? Number(createForm.baseSalary) : 0,
      });
      setEmployees((list) => [data.employee, ...list]);
      pushToast(`${data.employee.first_name} ${data.employee.last_name} added to the roster.`, "success");
      setShowCreate(false);
      setCreateForm(emptyForm);
    } catch (err) {
      setCreateError(extractError(err, "Could not create employee record."));
    } finally {
      setCreating(false);
    }
  };

  const openView = (emp) => {
    setViewEmployee(emp);
    setEditForm({
      firstName: emp.first_name,
      lastName: emp.last_name,
      phone: emp.phone || "",
      address: emp.address || "",
      dob: emp.dob || "",
      gender: emp.gender || "",
      designation: emp.designation || "",
      departmentId: emp.department_id || "",
      employmentStatus: emp.employment_status,
      baseSalary: emp.base_salary,
    });
  };

  const handleEditChange = (e) => setEditForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const handleEditSave = async () => {
    setSavingEdit(true);
    try {
      const { data } = await api.patch(`/employees/${viewEmployee.id}`, {
        ...editForm,
        baseSalary: editForm.baseSalary === "" ? 0 : Number(editForm.baseSalary),
        departmentId: editForm.departmentId || null,
      });
      setEmployees((list) => list.map((e) => (e.id === data.employee.id ? data.employee : e)));
      pushToast("Employee record updated.", "success");
      setViewEmployee(null);
    } catch (err) {
      pushToast(extractError(err, "Could not update employee record."), "error");
    } finally {
      setSavingEdit(false);
    }
  };

  const handleDeactivate = async (emp) => {
    if (!window.confirm(`Deactivate ${emp.first_name} ${emp.last_name}? Their login will be disabled.`)) return;
    try {
      await api.delete(`/employees/${emp.id}`);
      setEmployees((list) => list.map((e) => (e.id === emp.id ? { ...e, employment_status: "terminated" } : e)));
      pushToast("Employee deactivated.", "success");
    } catch (err) {
      pushToast(extractError(err, "Could not deactivate employee."), "error");
    }
  };

  return (
    <>
      <div className="dash__header">
        <div>
          <h1>Staff Records</h1>
          <p>{employees.length} employee{employees.length === 1 ? "" : "s"} on the roster.</p>
        </div>
        <div className="dash__header-actions">
          <button className="btn btn--dark" onClick={() => setShowCreate(true)}>Add employee</button>
        </div>
      </div>

      <div className="panel">
        <div className="panel__head" style={{ gap: 12, flexWrap: "wrap" }}>
          <input
            type="text"
            placeholder="Search by name, code or email…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            style={{ flex: 1, minWidth: 220, padding: "9px 12px", border: "1px solid var(--line-strong)", borderRadius: "var(--radius)", fontSize: 13.5 }}
          />
          <select value={deptFilter} onChange={(e) => setDeptFilter(e.target.value)} style={{ padding: "9px 12px", border: "1px solid var(--line-strong)", borderRadius: "var(--radius)", fontSize: 13.5 }}>
            <option value="all">All departments</option>
            {departments.map((d) => (
              <option key={d.id} value={d.id}>{d.name}</option>
            ))}
          </select>
        </div>

        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Employee</th>
                <th>Code</th>
                <th>Department</th>
                <th>Designation</th>
                <th>Status</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr className="empty-row"><td colSpan={6}>Loading staff records…</td></tr>
              ) : filtered.length === 0 ? (
                <tr className="empty-row"><td colSpan={6}>No employees match your search.</td></tr>
              ) : (
                filtered.map((e) => (
                  <tr key={e.id}>
                    <td>
                      <div className="cell-strong">{e.first_name} {e.last_name}</div>
                      <div style={{ fontSize: 12, color: "var(--ink-faint)" }}>{e.email}</div>
                    </td>
                    <td className="mono">{e.employee_code}</td>
                    <td>{e.department_name || "—"}</td>
                    <td>{e.designation || "—"}</td>
                    <td><StatusChip status={e.employment_status} /></td>
                    <td>
                      <div className="row-actions">
                        <button className="icon-btn" title="View / edit" onClick={() => openView(e)}>✎</button>
                        {e.employment_status !== "terminated" && (
                          <button className="icon-btn icon-btn--danger" title="Deactivate" onClick={() => handleDeactivate(e)}>×</button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showCreate && (
        <Modal
          title="Add employee"
          onClose={() => { setShowCreate(false); setCreateError(""); }}
          footer={
            <>
              <button className="btn btn--ghost btn--sm" onClick={() => setShowCreate(false)}>Cancel</button>
              <button className={`btn btn--dark btn--sm ${creating ? "btn--loading" : ""}`} onClick={handleCreateSubmit} disabled={creating}>
                Create record
              </button>
            </>
          }
        >
          {createError && <div className="form-error">{createError}</div>}
          <form onSubmit={handleCreateSubmit} noValidate>
            <div className="field-row">
              <div className="field"><label>First name</label><input name="firstName" value={createForm.firstName} onChange={handleCreateChange} /></div>
              <div className="field"><label>Last name</label><input name="lastName" value={createForm.lastName} onChange={handleCreateChange} /></div>
            </div>
            <div className="field"><label>Email</label><input type="email" name="email" value={createForm.email} onChange={handleCreateChange} /></div>
            <div className="field"><label>Temporary password</label><input type="text" name="password" value={createForm.password} onChange={handleCreateChange} placeholder="Employee can change later" /></div>
            <div className="field-row">
              <div className="field">
                <label>Department</label>
                <select name="department" value={createForm.department} onChange={handleCreateChange}>
                  <option value="">Select</option>
                  {departments.map((d) => <option key={d.id} value={d.name}>{d.name}</option>)}
                </select>
              </div>
              <div className="field"><label>Designation</label><input name="designation" value={createForm.designation} onChange={handleCreateChange} placeholder="SDE I" /></div>
            </div>
            <div className="field-row">
              <div className="field"><label>Phone</label><input name="phone" value={createForm.phone} onChange={handleCreateChange} /></div>
              <div className="field"><label>Base salary</label><input type="number" name="baseSalary" value={createForm.baseSalary} onChange={handleCreateChange} /></div>
            </div>
            <div className="field"><label>Address</label><input name="address" value={createForm.address} onChange={handleCreateChange} /></div>
          </form>
        </Modal>
      )}

      {viewEmployee && editForm && (
        <Modal
          title={`${viewEmployee.first_name} ${viewEmployee.last_name}`}
          onClose={() => setViewEmployee(null)}
          footer={
            <>
              <button className="btn btn--ghost btn--sm" onClick={() => setViewEmployee(null)}>Cancel</button>
              <button className={`btn btn--dark btn--sm ${savingEdit ? "btn--loading" : ""}`} onClick={handleEditSave} disabled={savingEdit}>
                Save changes
              </button>
            </>
          }
        >
          <p className="field-hint" style={{ marginBottom: 18 }}>{viewEmployee.employee_code} · {viewEmployee.email}</p>
          <div className="field-row">
            <div className="field"><label>First name</label><input name="firstName" value={editForm.firstName} onChange={handleEditChange} /></div>
            <div className="field"><label>Last name</label><input name="lastName" value={editForm.lastName} onChange={handleEditChange} /></div>
          </div>
          <div className="field-row">
            <div className="field"><label>Phone</label><input name="phone" value={editForm.phone} onChange={handleEditChange} /></div>
            <div className="field"><label>Date of birth</label><input type="date" name="dob" value={editForm.dob || ""} onChange={handleEditChange} /></div>
          </div>
          <div className="field"><label>Address</label><input name="address" value={editForm.address} onChange={handleEditChange} /></div>
          <div className="field-row">
            <div className="field">
              <label>Department</label>
              <select name="departmentId" value={editForm.departmentId} onChange={handleEditChange}>
                <option value="">Unassigned</option>
                {departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
              </select>
            </div>
            <div className="field"><label>Designation</label><input name="designation" value={editForm.designation} onChange={handleEditChange} /></div>
          </div>
          <div className="field-row">
            <div className="field">
              <label>Employment status</label>
              <select name="employmentStatus" value={editForm.employmentStatus} onChange={handleEditChange}>
                <option value="active">Active</option>
                <option value="on-leave">On leave</option>
                <option value="terminated">Terminated</option>
              </select>
            </div>
            <div className="field"><label>Base salary</label><input type="number" name="baseSalary" value={editForm.baseSalary} onChange={handleEditChange} /></div>
          </div>
        </Modal>
      )}
    </>
  );
}
