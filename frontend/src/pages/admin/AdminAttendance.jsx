import React, { useEffect, useState } from "react";
import api, { extractError } from "../../api/api.js";
import { useToast } from "../../context/ToastContext.jsx";
import StatusChip from "../../components/StatusChip.jsx";

function todayStr() {
  return new Date().toISOString().slice(0, 10);
}

export default function AdminAttendance() {
  const { pushToast } = useToast();
  const [date, setDate] = useState(todayStr());
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);

  const load = (d) => {
    setLoading(true);
    api
      .get("/attendance", { params: { date: d } })
      .then(({ data }) => setRows(data.attendance))
      .catch((err) => pushToast(extractError(err, "Could not load attendance."), "error"))
      .finally(() => setLoading(false));
  };

  useEffect(() => load(date), [date]);

  const markStatus = async (employeeId, status) => {
    setUpdatingId(employeeId);
    try {
      await api.post("/attendance/mark", { employeeId, date, status });
      load(date);
      pushToast("Attendance updated.", "success");
    } catch (err) {
      pushToast(extractError(err, "Could not update attendance."), "error");
    } finally {
      setUpdatingId(null);
    }
  };

  const presentCount = rows.filter((r) => r.status === "present").length;

  return (
    <>
      <div className="dash__header">
        <div>
          <h1>Attendance</h1>
          <p>{presentCount} of {rows.length} present on {date}.</p>
        </div>
        <div className="dash__header-actions">
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} style={{ padding: "9px 12px", border: "1px solid var(--line-strong)", borderRadius: "var(--radius)", fontSize: 13.5 }} />
        </div>
      </div>

      <div className="panel">
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Employee</th>
                <th>Code</th>
                <th>Check-in</th>
                <th>Check-out</th>
                <th>Status</th>
                <th>Mark as</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr className="empty-row"><td colSpan={6}>Loading attendance…</td></tr>
              ) : rows.length === 0 ? (
                <tr className="empty-row"><td colSpan={6}>No employees found.</td></tr>
              ) : (
                rows.map((r) => (
                  <tr key={r.employee_code}>
                    <td className="cell-strong">{r.first_name} {r.last_name}</td>
                    <td className="mono">{r.employee_code}</td>
                    <td className="mono">{r.check_in || "—"}</td>
                    <td className="mono">{r.check_out || "—"}</td>
                    <td><StatusChip status={r.status || "absent"} /></td>
                    <td>
                      <div className="row-actions">
                        {["present", "absent", "leave", "half-day"].map((s) => (
                          <button
                            key={s}
                            className="btn btn--ghost btn--sm"
                            style={{ padding: "6px 10px", fontSize: 12 }}
                            disabled={updatingId === r.employee_id}
                            onClick={() => markStatus(r.employee_id, s)}
                          >
                            {s}
                          </button>
                        ))}
                      </div>
                    </td>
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
