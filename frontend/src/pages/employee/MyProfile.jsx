import React, { useEffect, useState } from "react";
import api, { extractError } from "../../api/api.js";
import { useToast } from "../../context/ToastContext.jsx";

export default function MyProfile() {
  const { pushToast } = useToast();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ phone: "", address: "" });
  const [saving, setSaving] = useState(false);

  const load = () => {
    setLoading(true);
    api
      .get("/employees/me")
      .then(({ data }) => {
        setProfile(data.employee);
        setForm({ phone: data.employee.phone || "", address: data.employee.address || "" });
      })
      .catch((err) => pushToast(extractError(err, "Could not load your profile."), "error"))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const handleChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await api.patch(`/employees/${profile.id}`, form);
      setProfile(data.employee);
      pushToast("Profile updated.", "success");
    } catch (err) {
      pushToast(extractError(err, "Could not update your profile."), "error");
    } finally {
      setSaving(false);
    }
  };

  if (loading || !profile) {
    return (
      <>
        <div className="dash__header"><div><h1>My Profile</h1></div></div>
        <div className="panel"><div className="panel__body"><p>Loading your profile…</p></div></div>
      </>
    );
  }

  const initials = `${profile.first_name[0]}${profile.last_name[0]}`.toUpperCase();

  return (
    <>
      <div className="dash__header">
        <div>
          <h1>My Profile</h1>
          <p>View your employment details and keep your contact information current.</p>
        </div>
      </div>

      <div className="panel">
        <div className="panel__body">
          <div className="profile-header">
            <div className="profile-avatar" style={{ background: profile.photo_color || "#1c2331" }}>{initials}</div>
            <div>
              <h2>{profile.first_name} {profile.last_name}</h2>
              <p>{profile.designation || "Staff"} · {profile.department_name || "Unassigned"} · {profile.employee_code}</p>
            </div>
          </div>

          <div className="profile-grid">
            <div className="field"><label>Email</label><input value={profile.email} disabled /></div>
            <div className="field"><label>Date of joining</label><input value={profile.date_of_joining} disabled /></div>
            <div className="field"><label>Date of birth</label><input value={profile.dob || "Not set"} disabled /></div>
            <div className="field"><label>Employment status</label><input value={profile.employment_status} disabled /></div>
            <div className="field"><label>Reporting manager</label><input value={profile.manager_first_name ? `${profile.manager_first_name} ${profile.manager_last_name}` : "Unassigned"} disabled /></div>
            <div className="field"><label>Employee code</label><input value={profile.employee_code} disabled /></div>
          </div>
          <p className="field-hint" style={{ marginTop: 4 }}>These fields are managed by HR. Contact an administrator to request changes.</p>
        </div>
      </div>

      <div className="panel">
        <div className="panel__head"><h2>Contact information</h2></div>
        <div className="panel__body">
          <form onSubmit={handleSave} noValidate>
            <div className="field-row">
              <div className="field"><label>Phone</label><input name="phone" value={form.phone} onChange={handleChange} placeholder="Add a phone number" /></div>
              <div className="field"><label>Address</label><input name="address" value={form.address} onChange={handleChange} placeholder="Add your address" /></div>
            </div>
            <button type="submit" className={`btn btn--dark ${saving ? "btn--loading" : ""}`} disabled={saving}>Save changes</button>
          </form>
        </div>
      </div>
    </>
  );
}
