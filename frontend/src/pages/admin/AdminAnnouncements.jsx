import React, { useEffect, useState } from "react";
import api, { extractError } from "../../api/api.js";
import { useToast } from "../../context/ToastContext.jsx";

export default function AdminAnnouncements() {
  const { pushToast } = useToast();
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ title: "", body: "" });
  const [posting, setPosting] = useState(false);

  const load = () => {
    setLoading(true);
    api
      .get("/announcements")
      .then(({ data }) => setAnnouncements(data.announcements))
      .catch((err) => pushToast(extractError(err, "Could not load announcements."), "error"))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const handleChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const handlePost = async (e) => {
    e.preventDefault();
    if (!form.title || !form.body) {
      pushToast("Add a title and a message before posting.", "error");
      return;
    }
    setPosting(true);
    try {
      const { data } = await api.post("/announcements", form);
      setAnnouncements((list) => [data.announcement, ...list]);
      setForm({ title: "", body: "" });
      pushToast("Announcement posted.", "success");
    } catch (err) {
      pushToast(extractError(err, "Could not post announcement."), "error");
    } finally {
      setPosting(false);
    }
  };

  return (
    <>
      <div className="dash__header">
        <div>
          <h1>Announcements</h1>
          <p>Post updates that appear on every employee's dashboard.</p>
        </div>
      </div>

      <div className="panel">
        <div className="panel__head"><h2>New announcement</h2></div>
        <div className="panel__body">
          <form onSubmit={handlePost} noValidate>
            <div className="field"><label>Title</label><input name="title" value={form.title} onChange={handleChange} placeholder="Office closed on Friday" /></div>
            <div className="field"><label>Message</label><textarea name="body" rows={4} value={form.body} onChange={handleChange} placeholder="Details for the team…" /></div>
            <button type="submit" className={`btn btn--dark ${posting ? "btn--loading" : ""}`} disabled={posting}>Post announcement</button>
          </form>
        </div>
      </div>

      <div className="panel">
        <div className="panel__head"><h2>Recent announcements</h2></div>
        <div className="panel__body">
          {loading ? (
            <p>Loading…</p>
          ) : announcements.length === 0 ? (
            <p>No announcements posted yet.</p>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
              {announcements.map((a) => (
                <div key={a.id} style={{ borderBottom: "1px solid var(--line)", paddingBottom: 16 }}>
                  <div style={{ display: "flex", justifyContent: "space-between" }}>
                    <strong style={{ fontSize: 14 }}>{a.title}</strong>
                    <span style={{ fontFamily: "var(--font-mono)", fontSize: 12, color: "var(--ink-faint)" }}>{new Date(a.posted_on).toLocaleString()}</span>
                  </div>
                  <p style={{ marginTop: 6, fontSize: 13.5 }}>{a.body}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
