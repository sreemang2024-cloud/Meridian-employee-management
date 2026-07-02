import React from "react";

export default function StatusChip({ status }) {
  if (!status) return <span className="status-chip">—</span>;
  return <span className={`status-chip status-chip--${status}`}>{status.replace("-", " ")}</span>;
}
