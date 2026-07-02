import React, { useEffect, useMemo, useState } from "react";
import api, { extractError } from "../../api/api.js";
import { useToast } from "../../context/ToastContext.jsx";
import Modal from "../../components/Modal.jsx";
import StatusChip from "../../components/StatusChip.jsx";

const MONTHS = ["", "January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

function money(n) {
  return `₹${Number(n).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export default function AdminPayroll() {
  const { pushToast } = useToast();
  const [payroll, setPayroll] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);

  const [showGenerate, setShowGenerate] = useState(false);
  const now = new Date();
  const [form, setForm] = useState({ employeeId: "", month: now.getMonth() + 1, year: now.getFullYear(), basicSalary: "", allowances: "0", deductions: "0" });
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);
  const [payingId, setPayingId] = useState(null);

  const load = () => {
    setLoading(true);
    Promise.all([api.get("/payroll"), api.get("/employees")])
      .then(([pr, er]) => {
        setPayroll(pr.data.payroll);
        setEmployees(er.data.employees.filter((e) => e.employment_status !== "terminated"));
      })
      .catch((err) => pushToast(extractError(err, "Could not load payroll."), "error"))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const handleEmployeeSelect = (e) => {
    const empId = e.target.value;
    const emp = employees.find((x) => String(x.id) === empId);
    setForm((f) => ({ ...f, employeeId: empId, basicSalary: emp ? String(emp.base_salary) : f.basicSalary }));
  };

  const handleChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const netPreview = useMemo(() => {
    const basic = Number(form.basicSalary || 0);
    const allow = Number(form.allowances || 0);
    const ded = Number(form.deductions || 0);
    return basic + allow - ded;
  }, [form]);

  const handleGenerate = async (e) => {
    e.preventDefault();
    setFormError("");
    if (!form.employeeId || !form.basicSalary) {
      setFormError("Choose an employee and enter a basic salary.");
      return;
    }
    setSaving(true);
    try {
      const { data } = await api.post("/payroll", {
        employeeId: Number(form.employeeId),
        month: Number(form.month),
        year: Number(form.year),
        basicSalary: Number(form.basicSalary),
        allowances: Number(form.allowances || 0),
        deductions: Number(form.deductions || 0),
      });
      setPayroll((list) => {
        const exists = list.some((p) => p.id === data.payroll.id);
        return exists ? list.map((p) => (p.id === data.payroll.id ? data.payroll : p)) : [data.payroll, ...list];
      });
      pushToast("Payslip generated.", "success");
      setShowGenerate(false);
    } catch (err) {
      setFormError(extractError(err, "Could not generate payslip."));
    } finally {
      setSaving(false);
    }
  };

  const markPaid = async (row) => {
    setPayingId(row.id);
    try {
      const { data } = await api.patch(`/payroll/${row.id}/pay`);
      setPayroll((list) => list.map((p) => (p.id === row.id ? data.payroll : p)));
      pushToast("Payslip marked as paid.", "success");
    } catch (err) {
      pushToast(extractError(err, "Could not update payslip."), "error");
    } finally {
      setPayingId(null);
    }
  };

  return (
    <>
      <div className="dash__header">
        <div>
          <h1>Payroll</h1>
          <p>Generate and release monthly payslips for your team.</p>
        </div>
        <div className="dash__header-actions">
          <button className="btn btn--dark" onClick={() => setShowGenerate(true)}>Generate payslip</button>
        </div>
      </div>

      <div className="panel">
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Employee</th>
                <th>Period</th>
                <th>Basic</th>
                <th>Allowances</th>
                <th>Deductions</th>
                <th>Net</th>
                <th>Status</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr className="empty-row"><td colSpan={8}>Loading payroll…</td></tr>
              ) : payroll.length === 0 ? (
                <tr className="empty-row"><td colSpan={8}>No payslips generated yet.</td></tr>
              ) : (
                payroll.map((p) => (
                  <tr key={p.id}>
                    <td className="cell-strong">{p.first_name} {p.last_name}</td>
                    <td>{MONTHS[p.month]} {p.year}</td>
                    <td className="mono">{money(p.basic_salary)}</td>
                    <td className="mono">{money(p.allowances)}</td>
                    <td className="mono">{money(p.deductions)}</td>
                    <td className="mono cell-strong">{money(p.net_salary)}</td>
                    <td><StatusChip status={p.status} /></td>
                    <td>
                      {p.status === "pending" && (
                        <button className={`btn btn--ghost btn--sm ${payingId === p.id ? "btn--loading" : ""}`} onClick={() => markPaid(p)} disabled={payingId === p.id}>
                          Mark paid
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showGenerate && (
        <Modal
          title="Generate payslip"
          onClose={() => { setShowGenerate(false); setFormError(""); }}
          footer={
            <>
              <button className="btn btn--ghost btn--sm" onClick={() => setShowGenerate(false)}>Cancel</button>
              <button className={`btn btn--dark btn--sm ${saving ? "btn--loading" : ""}`} onClick={handleGenerate} disabled={saving}>
                Generate
              </button>
            </>
          }
        >
          {formError && <div className="form-error">{formError}</div>}
          <form onSubmit={handleGenerate} noValidate>
            <div className="field">
              <label>Employee</label>
              <select value={form.employeeId} onChange={handleEmployeeSelect}>
                <option value="">Select employee</option>
                {employees.map((e) => (
                  <option key={e.id} value={e.id}>{e.first_name} {e.last_name} — {e.employee_code}</option>
                ))}
              </select>
            </div>
            <div className="field-row">
              <div className="field">
                <label>Month</label>
                <select name="month" value={form.month} onChange={handleChange}>
                  {MONTHS.slice(1).map((m, i) => <option key={m} value={i + 1}>{m}</option>)}
                </select>
              </div>
              <div className="field"><label>Year</label><input type="number" name="year" value={form.year} onChange={handleChange} /></div>
            </div>
            <div className="field"><label>Basic salary</label><input type="number" name="basicSalary" value={form.basicSalary} onChange={handleChange} /></div>
            <div className="field-row">
              <div className="field"><label>Allowances</label><input type="number" name="allowances" value={form.allowances} onChange={handleChange} /></div>
              <div className="field"><label>Deductions</label><input type="number" name="deductions" value={form.deductions} onChange={handleChange} /></div>
            </div>
            <div className="field-hint">Net payable: <strong style={{ color: "var(--ink)" }}>{money(netPreview)}</strong></div>
          </form>
        </Modal>
      )}
    </>
  );
}
