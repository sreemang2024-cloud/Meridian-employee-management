import React, { useEffect, useState } from "react";
import api, { extractError } from "../../api/api.js";
import { useToast } from "../../context/ToastContext.jsx";

export default function EmployeeOverview() {
  const { pushToast } = useToast();
  const [profile, setProfile] = useState(null);
  const [today, setToday] = useState(null);
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [clocking, setClocking] = useState(false);

  const load = () => {
    setLoading(true);
    Promise.all([api.get("/employees/me"), api.get("/attendance/me"), api.get("/announcements")])
      .then(([profRes, attRes, annRes]) => {
        setProfile(profRes.data.employee);
        setToday(attRes.data.today);
        setAnnouncements(annRes.data.announcements.slice(0, 4));
      })
      .catch((err) => pushToast(extractError(err, "Could not load your dashboard."), "error"))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const clockIn = async () => {
    setClocking(true);
    try {
      const { data } = await api.post("/attendance/clock-in");
      setToday(data.attendance);
      pushToast("Clocked in. Have a productive day.", "success");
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
      pushToast("Clocked out. See you tomorrow.", "success");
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
          <h1>{loading ? "Welcome" : `Welcome, ${profile?.first_name}`}</h1>
          <p>{loading ? "Loading your workspace…" : `${profile?.designation || "Staff"} · ${profile?.department_name || "Unassigned"}`}</p>
        </div>
      </div>

      <div className="panel">
        <div className="panel__head"><h2>Today's attendance</h2></div>
        <div className="panel__body clock-widget">
          <div>
            <div className="clock-widget__time">{today?.check_in ? today.check_in.slice(0, 5) : "--:--"}</div>
            <div className="clock-widget__date">{today?.check_out ? `Clocked out at ${today.check_out.slice(0, 5)}` : today?.check_in ? "Currently clocked in" : "Not clocked in yet"}</div>
          </div>
          <div className="clock-widget__actions">
            <button className={`btn btn--ghost ${clocking ? "btn--loading" : ""}`} onClick={clockIn} disabled={clocking || !!today?.check_in}>
              Clock in
            </button>
            <button className={`btn btn--dark ${clocking ? "btn--loading" : ""}`} onClick={clockOut} disabled={clocking || !today?.check_in || !!today?.check_out}>
              Clock out
            </button>
          </div>
        </div>
      </div>

      <div className="panel">
        <div className="panel__head"><h2>Company announcements</h2></div>
        <div className="panel__body">
          {loading ? (
            <p>Loading…</p>
          ) : announcements.length === 0 ? (
            <p>No announcements yet.</p>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              {announcements.map((a) => (
                <div key={a.id} style={{ borderBottom: "1px solid var(--line)", paddingBottom: 14 }}>
                  <div style={{ display: "flex", justifyContent: "space-between" }}>
                    <strong style={{ fontSize: 14 }}>{a.title}</strong>
                    <span style={{ fontFamily: "var(--font-mono)", fontSize: 12, color: "var(--ink-faint)" }}>{new Date(a.posted_on).toLocaleDateString()}</span>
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
