import React, { useEffect, useState } from "react";
import api, { extractError } from "../../api/api.js";
import { useToast } from "../../context/ToastContext.jsx";
import StatusChip from "../../components/StatusChip.jsx";

export default function AdminLeaves() {
  const { pushToast } = useToast();
  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actingId, setActingId] = useState(null);
  const [filter, setFilter] = useState("pending");

  const load = () => {
    setLoading(true);
    api
      .get("/leaves")
      .then(({ data }) => setLeaves(data.leaves))
      .catch((err) => pushToast(extractError(err, "Could not load leave requests."), "error"))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const act = async (leave, status) => {
    setActingId(leave.id);
    try {
      const { data } = await api.patch(`/leaves/${leave.id}`, { status });
      setLeaves((list) => list.map((l) => (l.id === leave.id ? data.leave : l)));
      pushToast(`Leave request ${status}.`, "success");
    } catch (err) {
      pushToast(extractError(err, "Could not update leave request."), "error");
    } finally {
      setActingId(null);
    }
  };

  const visible = filter === "all" ? leaves : leaves.filter((l) => l.status === filter);

  return (
    <>
      <div className="dash__header">
        <div>
          <h1>Leave Requests</h1>
          <p>Review and respond to employee leave applications.</p>
        </div>
      </div>

      <div className="subtabs">
        {["pending", "approved", "rejected", "all"].map((f) => (
          <button key={f} className={filter === f ? "is-active" : ""} onClick={() => setFilter(f)}>
            {f[0].toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>

      <div className="panel">
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Employee</th>
                <th>From</th>
                <th>To</th>
                <th>Reason</th>
                <th>Status</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr className="empty-row"><td colSpan={6}>Loading requests…</td></tr>
              ) : visible.length === 0 ? (
                <tr className="empty-row"><td colSpan={6}>No leave requests here.</td></tr>
              ) : (
                visible.map((l) => (
                  <tr key={l.id}>
                    <td className="cell-strong">{l.first_name} {l.last_name}</td>
                    <td className="mono">{l.from_date}</td>
                    <td className="mono">{l.to_date}</td>
                    <td>{l.reason || "—"}</td>
                    <td><StatusChip status={l.status} /></td>
                    <td>
                      {l.status === "pending" && (
                        <div className="row-actions">
                          <button className="btn btn--ghost btn--sm" disabled={actingId === l.id} onClick={() => act(l, "approved")}>Approve</button>
                          <button className="btn btn--danger btn--sm" disabled={actingId === l.id} onClick={() => act(l, "rejected")}>Reject</button>
                        </div>
                      )}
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
