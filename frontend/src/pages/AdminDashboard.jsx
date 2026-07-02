import React from "react";
import { Routes, Route } from "react-router-dom";
import DashboardLayout from "../components/DashboardLayout.jsx";
import AdminOverview from "./admin/AdminOverview.jsx";
import StaffRecords from "./admin/StaffRecords.jsx";
import AdminPayroll from "./admin/AdminPayroll.jsx";
import AdminAttendance from "./admin/AdminAttendance.jsx";
import AdminProjects from "./admin/AdminProjects.jsx";
import AdminLeaves from "./admin/AdminLeaves.jsx";
import AdminAnnouncements from "./admin/AdminAnnouncements.jsx";

const navItems = [
  { to: "/admin", code: "01", label: "Overview", end: true },
  { to: "/admin/staff", code: "02", label: "Staff Records" },
  { to: "/admin/payroll", code: "03", label: "Payroll" },
  { to: "/admin/attendance", code: "04", label: "Attendance" },
  { to: "/admin/projects", code: "05", label: "Projects" },
  { to: "/admin/leaves", code: "06", label: "Leave Requests" },
  { to: "/admin/announcements", code: "07", label: "Announcements" },
];

export default function AdminDashboard() {
  return (
    <Routes>
      <Route element={<DashboardLayout navItems={navItems} brandLabel="Meridian / Admin" />}>
        <Route index element={<AdminOverview />} />
        <Route path="staff" element={<StaffRecords />} />
        <Route path="payroll" element={<AdminPayroll />} />
        <Route path="attendance" element={<AdminAttendance />} />
        <Route path="projects" element={<AdminProjects />} />
        <Route path="leaves" element={<AdminLeaves />} />
        <Route path="announcements" element={<AdminAnnouncements />} />
      </Route>
    </Routes>
  );
}
