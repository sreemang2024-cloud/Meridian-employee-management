import React from "react";
import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <div className="notfound">
      <p className="notfound__code">404</p>
      <h1>This page isn't on file.</h1>
      <p>The record you're looking for doesn't exist or has been moved.</p>
      <Link to="/" className="btn btn--dark">Return home</Link>
    </div>
  );
}
