import React, { useEffect, useState } from "react";
import api, { extractError } from "../../api/api.js";
import { useToast } from "../../context/ToastContext.jsx";
import StatusChip from "../../components/StatusChip.jsx";

const MONTHS = ["", "January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

function money(n) {
  return `₹${Number(n).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export default function MyPayroll() {
  const { pushToast } = useToast();
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/payroll/me")
      .then(({ data }) => setRows(data.payroll))
      .catch((err) => pushToast(extractError(err, "Could not load your payroll."), "error"))
      .finally(() => setLoading(false));
  }, []);

  return (
    <>
      <div className="dash__header">
        <div>
          <h1>Payroll</h1>
          <p>Your payslip history, most recent first.</p>
        </div>
      </div>

      <div className="panel">
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Period</th>
                <th>Basic</th>
                <th>Allowances</th>
                <th>Deductions</th>
                <th>Net pay</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr className="empty-row"><td colSpan={6}>Loading payslips…</td></tr>
              ) : rows.length === 0 ? (
                <tr className="empty-row"><td colSpan={6}>No payslips yet. Your first one will appear once HR runs payroll.</td></tr>
              ) : (
                rows.map((p) => (
                  <tr key={p.id}>
                    <td className="cell-strong">{MONTHS[p.month]} {p.year}</td>
                    <td className="mono">{money(p.basic_salary)}</td>
                    <td className="mono">{money(p.allowances)}</td>
                    <td className="mono">{money(p.deductions)}</td>
                    <td className="mono cell-strong">{money(p.net_salary)}</td>
                    <td><StatusChip status={p.status} /></td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
