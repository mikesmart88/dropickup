
import { Link } from "react-router";

export default function Navbar() {
  return (
    <nav className="drop-navbar">
      <Link to="/" className="drop-brand">
        <div className="drop-logo">
          <span className="drop-circle">d</span>
          <span className="drop-circle">p</span>
        </div>
        <span className="drop-brand-name">Dropickup</span>
      </Link>

      <div className="drop-nav-links">
        <Link to="/">Home</Link>
        <a href="#how-it-works">How it works</a>
        <a href="#about">About us</a>
      </div>

      <a href="#track" className="drop-nav-button">
        Track Package <span>↗</span>
      </a>
    </nav>
  );
}
