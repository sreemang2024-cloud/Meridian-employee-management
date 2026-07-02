import React from "react";
import { Routes, Route } from "react-router-dom";
import DashboardLayout from "../components/DashboardLayout.jsx";
import EmployeeOverview from "./employee/EmployeeOverview.jsx";
import MyProfile from "./employee/MyProfile.jsx";
import MyAttendance from "./employee/MyAttendance.jsx";
import MyPayroll from "./employee/MyPayroll.jsx";
import MyProjects from "./employee/MyProjects.jsx";
import MyLeaves from "./employee/MyLeaves.jsx";

const navItems = [
  { to: "/portal", code: "01", label: "Overview", end: true },
  { to: "/portal/profile", code: "02", label: "My Profile" },
  { to: "/portal/attendance", code: "03", label: "Attendance" },
  { to: "/portal/payroll", code: "04", label: "Payroll" },
  { to: "/portal/projects", code: "05", label: "Projects" },
  { to: "/portal/leaves", code: "06", label: "Leave" },
];

export default function EmployeeDashboard() {
  return (
    <Routes>
      <Route element={<DashboardLayout navItems={navItems} brandLabel="Meridian / Portal" />}>
        <Route index element={<EmployeeOverview />} />
        <Route path="profile" element={<MyProfile />} />
        <Route path="attendance" element={<MyAttendance />} />
        <Route path="payroll" element={<MyPayroll />} />
        <Route path="projects" element={<MyProjects />} />
        <Route path="leaves" element={<MyLeaves />} />
      </Route>
    </Routes>
  );
}
