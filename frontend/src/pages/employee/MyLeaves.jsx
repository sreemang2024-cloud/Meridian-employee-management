import React, { useEffect, useState } from "react";
import api, { extractError } from "../../api/api.js";
import { useToast } from "../../context/ToastContext.jsx";
import StatusChip from "../../components/StatusChip.jsx";

export default function MyLeaves() {
  const { pushToast } = useToast();
  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ fromDate: "", toDate: "", reason: "" });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const load = () => {
    setLoading(true);
    api
      .get("/leaves")
      .then(({ data }) => setLeaves(data.leaves))
      .catch((err) => pushToast(extractError(err, "Could not load your leave requests."), "error"))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const handleChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!form.fromDate || !form.toDate) {
      setError("Select both a start and end date.");
      return;
    }
    if (form.toDate < form.fromDate) {
      setError("End date can't be before the start date.");
      return;
    }
    setSubmitting(true);
    try {
      const { data } = await api.post("/leaves", form);
      setLeaves((list) => [data.leave, ...list]);
      setForm({ fromDate: "", toDate: "", reason: "" });
      pushToast("Leave request submitted.", "success");
    } catch (err) {
      setError(extractError(err, "Could not submit your leave request."));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <div className="dash__header">
        <div>
          <h1>Leave</h1>
          <p>Apply for time off and track approval status.</p>
        </div>
      </div>

      <div className="panel">
        <div className="panel__head"><h2>Apply for leave</h2></div>
        <div className="panel__body">
          {error && <div className="form-error">{error}</div>}
          <form onSubmit={handleSubmit} noValidate>
            <div className="field-row">
              <div className="field"><label>From</label><input type="date" name="fromDate" value={form.fromDate} onChange={handleChange} /></div>
              <div className="field"><label>To</label><input type="date" name="toDate" value={form.toDate} onChange={handleChange} /></div>
            </div>
            <div className="field"><label>Reason</label><textarea rows={3} name="reason" value={form.reason} onChange={handleChange} placeholder="Optional" /></div>
            <button type="submit" className={`btn btn--dark ${submitting ? "btn--loading" : ""}`} disabled={submitting}>Submit request</button>
          </form>
        </div>
      </div>

      <div className="panel">
        <div className="panel__head"><h2>Your requests</h2></div>
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>From</th>
                <th>To</th>
                <th>Reason</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr className="empty-row"><td colSpan={4}>Loading requests…</td></tr>
              ) : leaves.length === 0 ? (
                <tr className="empty-row"><td colSpan={4}>You haven't applied for leave yet.</td></tr>
              ) : (
                leaves.map((l) => (
                  <tr key={l.id}>
                    <td className="mono">{l.from_date}</td>
                    <td className="mono">{l.to_date}</td>
                    <td>{l.reason || "—"}</td>
                    <td><StatusChip status={l.status} /></td>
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
