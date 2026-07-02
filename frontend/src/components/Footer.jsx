import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useToast } from "../context/ToastContext.jsx";

export default function Footer() {
  const [email, setEmail] = useState("");
  const { pushToast } = useToast();

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (!email.includes("@")) {
      pushToast("Enter a valid email address.", "error");
      return;
    }
    pushToast("You're on the list. We'll be in touch.", "success");
    setEmail("");
  };

  return (
    <footer className="footer">
      <div className="container">
        <div className="footer__top">
          <div>
            <div className="footer__brand">Meridian</div>
            <p className="footer__desc">
              A single system of record for staff, payroll, attendance and project work —
              built for teams that run tight books.
            </p>
            <form className="footer__form" style={{ marginTop: 22 }} onSubmit={handleSubscribe}>
              <input
                type="email"
                placeholder="you@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              <button type="submit">Notify me</button>
            </form>
          </div>

          <div className="footer__col">
            <div className="footer__col-title">Product</div>
            <a href="#modules">Modules</a>
            <a href="#operations">Operations</a>
            <a href="#access">Access</a>
          </div>

          <div className="footer__col">
            <div className="footer__col-title">Account</div>
            <Link to="/login">Log in</Link>
            <Link to="/register">Register now</Link>
          </div>

          <div className="footer__col">
            <div className="footer__col-title">Company</div>
            <span>About</span>
            <span>Careers</span>
            <span>Contact</span>
          </div>

          <div className="footer__col">
            <div className="footer__col-title">Registered office</div>
            <span>Meridian Systems Pvt. Ltd.</span>
            <span>Chennai, Tamil Nadu, India</span>
            <span>ops@meridian.example</span>
          </div>
        </div>

        <div className="footer__bottom">
          <span>© {new Date().getFullYear()} Meridian Systems. All rights reserved.</span>
          <div>
            <a href="#">Privacy</a>
            <a href="#">Terms</a>
            <a href="#">Security</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
