import React from "react";
import { Link } from "react-router-dom";
import Navbar from "../components/Navbar.jsx";
import Footer from "../components/Footer.jsx";
import useReveal from "../components/useReveal.js";

const modules = [
  { code: "01", title: "Staff Records", desc: "Centralised profiles, department history and employment status for every person on the roster." },
  { code: "02", title: "Payroll Processing", desc: "Monthly payslips with allowances, deductions and net pay, generated and released by admins." },
  { code: "03", title: "Attendance", desc: "Daily clock-in and clock-out, with an admin register covering the whole team at a glance." },
  { code: "04", title: "Project Assignments", desc: "Track active engagements, assign roles, and see who is working on what, in real time." },
  { code: "05", title: "Leave Requests", desc: "Employees apply, admins approve or reject — attendance updates automatically on approval." },
  { code: "06", title: "Announcements", desc: "A single channel for admins to post company-wide updates that surface on every dashboard." },
];

const marqueeItems = [
  "STAFF RECORDS", "PAYROLL", "ATTENDANCE", "PROJECTS", "LEAVE", "ANNOUNCEMENTS",
  "STAFF RECORDS", "PAYROLL", "ATTENDANCE", "PROJECTS", "LEAVE", "ANNOUNCEMENTS",
];

export default function Landing() {
  const heroRef = useReveal();
  const modulesRef = useReveal();
  const opsRef = useReveal();
  const accessRef = useReveal();
  const ctaRef = useReveal();

  return (
    <>
      <Navbar />

      <section className="hero" ref={heroRef}>
        <div className="container">
          <div className="eyebrow reveal">Workforce operations, in one ledger</div>
          <div className="hero__grid" style={{ marginTop: 20 }}>
            <div>
              <h1 className="hero__title reveal">
                Run your people <em>and</em> your payroll from one clean system.
              </h1>
              <p className="hero__sub reveal">
                Meridian brings staff records, payroll, attendance and project work into a
                single, sharply organised console — separate views for admins and employees,
                nothing else in the way.
              </p>
              <div className="hero__actions reveal">
                <Link to="/register" className="btn btn--dark">Register now</Link>
                <Link to="/login" className="btn btn--ghost">Log in</Link>
              </div>
            </div>

            <div className="hero__panel reveal">
              <div className="hero__panel-head">
                <span><span className="hero__panel-dot" />Payroll — July 2026</span>
                <span>Live</span>
              </div>
              <div className="hero__stat-row">
                <span className="hero__stat-label">Employees on roster</span>
                <span className="hero__stat-value">128</span>
              </div>
              <div className="hero__stat-row">
                <span className="hero__stat-label">Present today</span>
                <span className="hero__stat-value">119 / 128</span>
              </div>
              <div className="hero__stat-row">
                <span className="hero__stat-label">Active projects</span>
                <span className="hero__stat-value">14</span>
              </div>
              <div className="hero__stat-row">
                <span className="hero__stat-label">Payroll status</span>
                <span className="hero__stat-value">Released</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="marquee">
        <div className="marquee__track">
          {marqueeItems.map((item, i) => (
            <span key={i}>{item}</span>
          ))}
        </div>
      </div>

      <section className="section" id="modules" ref={modulesRef}>
        <div className="container">
          <div className="section-head reveal">
            <div className="eyebrow">Everything HR needs to track</div>
            <h2>Six modules. One record of truth.</h2>
            <p>Every section is backed by a real relational schema — no placeholder screens, no mock data once you're signed in.</p>
          </div>
          <div className="tab-grid reveal">
            {modules.map((m) => (
              <div className="tab-card" key={m.code}>
                <div>
                  <div className="tab-card__code">{m.code}</div>
                  <h3>{m.title}</h3>
                  <p>{m.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section section--tight" id="operations" ref={opsRef}>
        <div className="container">
          <div className="split reveal">
            <div>
              <div className="eyebrow">Payroll, done properly</div>
              <h2 style={{ fontSize: "clamp(28px, 3.4vw, 38px)", marginTop: 16 }}>
                Every payslip is calculated, not guessed.
              </h2>
              <ul className="feature-list">
                <li>
                  <span className="feature-list__num">01</span>
                  <div className="feature-list__body">
                    <h4>Basic, allowances, deductions</h4>
                    <p>Net pay is computed server-side from the three components admins enter — no manual arithmetic.</p>
                  </div>
                </li>
                <li>
                  <span className="feature-list__num">02</span>
                  <div className="feature-list__body">
                    <h4>Monthly cycles</h4>
                    <p>One payslip per employee per month, with a clear pending or paid status.</p>
                  </div>
                </li>
                <li>
                  <span className="feature-list__num">03</span>
                  <div className="feature-list__body">
                    <h4>Employee visibility</h4>
                    <p>Every employee sees their own payslip history — nobody else's.</p>
                  </div>
                </li>
              </ul>
            </div>
            <div className="split__media">
              <div className="ledger-card">
                <div className="ledger-card__row"><span>Employee</span><span>Jane Doe — EMP-0001</span></div>
                <div className="ledger-card__row"><span>Basic salary</span><span>₹50,000.00</span></div>
                <div className="ledger-card__row"><span>Allowances</span><span>+ ₹5,000.00</span></div>
                <div className="ledger-card__row"><span>Deductions</span><span>− ₹2,000.00</span></div>
                <div className="ledger-card__row"><span>Net payable</span><span>₹53,000.00</span></div>
                <div className="ledger-card__row">
                  <span>Status</span>
                  <span><span className="pill pill--pending">PENDING</span></span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section section--tight" ref={accessRef} id="access">
        <div className="container">
          <div className="split split--reverse reveal">
            <div className="split__media">
              <div className="hero__panel">
                <div className="hero__panel-head">
                  <span><span className="hero__panel-dot" />Attendance — Today</span>
                  <span>07:41 AM</span>
                </div>
                <div className="hero__stat-row"><span className="hero__stat-label">Jane Doe</span><span className="hero__stat-value">Clocked in 09:02</span></div>
                <div className="hero__stat-row"><span className="hero__stat-label">Arjun Mehta</span><span className="hero__stat-value">Clocked in 08:55</span></div>
                <div className="hero__stat-row"><span className="hero__stat-label">Priya Iyer</span><span className="hero__stat-value">On leave</span></div>
              </div>
            </div>
            <div>
              <div className="eyebrow">Two logins, two views</div>
              <h2 style={{ fontSize: "clamp(28px, 3.4vw, 38px)", marginTop: 16 }}>
                Admins manage everyone. Employees manage themselves.
              </h2>
              <ul className="feature-list">
                <li>
                  <span className="feature-list__num">01</span>
                  <div className="feature-list__body">
                    <h4>Admin console</h4>
                    <p>Create staff records, run payroll, review attendance, assign projects, approve leave.</p>
                  </div>
                </li>
                <li>
                  <span className="feature-list__num">02</span>
                  <div className="feature-list__body">
                    <h4>Employee portal</h4>
                    <p>Clock in and out, view payslips, update contact details, and see assigned projects — nothing more, nothing less.</p>
                  </div>
                </li>
              </ul>
              <div className="hero__actions" style={{ marginTop: 32 }}>
                <Link to="/register" className="btn btn--dark">Register now</Link>
                <Link to="/login" className="btn btn--ghost">Log in</Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="container">
        <div className="stat-strip reveal" ref={ctaRef}>
          <div className="stat-strip__item">
            <div className="stat-strip__num">06</div>
            <div className="stat-strip__label">Core modules</div>
          </div>
          <div className="stat-strip__item">
            <div className="stat-strip__num">2</div>
            <div className="stat-strip__label">Access levels</div>
          </div>
          <div className="stat-strip__item">
            <div className="stat-strip__num">100%</div>
            <div className="stat-strip__label">Server-verified data</div>
          </div>
          <div className="stat-strip__item">
            <div className="stat-strip__num">0</div>
            <div className="stat-strip__label">Placeholder buttons</div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="cta-band reveal">
            <div>
              <h2>Set up your organisation's ledger today.</h2>
              <p>Register as an employee in seconds, or set up the admin account with your organisation's setup code.</p>
            </div>
            <div className="cta-band__actions">
              <Link to="/register" className="btn btn--accent">Register now</Link>
              <Link to="/login" className="btn btn--ghost" style={{ borderColor: "rgba(243,245,239,0.3)", color: "#f3f5ef" }}>Log in</Link>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </>
  );
}
