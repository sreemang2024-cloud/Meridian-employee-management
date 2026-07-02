import React, { useEffect, useState } from "react";
import api, { extractError } from "../../api/api.js";
import { useToast } from "../../context/ToastContext.jsx";
import StatusChip from "../../components/StatusChip.jsx";

export default function MyAttendance() {
  const { pushToast } = useToast();
  const [rows, setRows] = useState([]);
  const [today, setToday] = useState(null);
  const [loading, setLoading] = useState(true);
  const [clocking, setClocking] = useState(false);

  const load = () => {
    setLoading(true);
    api
      .get("/attendance/me")
      .then(({ data }) => {
        setRows(data.attendance);
        setToday(data.today);
      })
      .catch((err) => pushToast(extractError(err, "Could not load attendance history."), "error"))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const clockIn = async () => {
    setClocking(true);
    try {
      const { data } = await api.post("/attendance/clock-in");
      setToday(data.attendance);
      load();
    } catch (err) {
      pushToast(extractError(err, "Could not clock in."), "error");
    } finally {
      setClocking(false);
    }
  };

  const clockOut = async () => {
    setClocking(true);
    try {
      const { data } = await api.post("/attendance/clock-out");
      setToday(data.attendance);
      load();
    } catch (err) {
      pushToast(extractError(err, "Could not clock out."), "error");
    } finally {
      setClocking(false);
    }
  };

  return (
    <>
      <div className="dash__header">
        <div>
          <h1>Attendance</h1>
          <p>Your clock-in history for the last 60 records.</p>
        </div>
        <div className="dash__header-actions">
          <button className={`btn btn--ghost ${clocking ? "btn--loading" : ""}`} onClick={clockIn} disabled={clocking || !!today?.check_in}>Clock in</button>
          <button className={`btn btn--dark ${clocking ? "btn--loading" : ""}`} onClick={clockOut} disabled={clocking || !today?.check_in || !!today?.check_out}>Clock out</button>
        </div>
      </div>

      <div className="panel">
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Check-in</th>
                <th>Check-out</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr className="empty-row"><td colSpan={4}>Loading attendance…</td></tr>
              ) : rows.length === 0 ? (
                <tr className="empty-row"><td colSpan={4}>No attendance records yet. Clock in to get started.</td></tr>
              ) : (
                rows.map((r) => (
                  <tr key={r.id}>
                    <td className="mono">{r.date}</td>
                    <td className="mono">{r.check_in || "—"}</td>
                    <td className="mono">{r.check_out || "—"}</td>
                    <td><StatusChip status={r.status} /></td>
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
