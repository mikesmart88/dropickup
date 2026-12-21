
import { useState } from "react";
import { useNavigate } from "react-router";
import Navbar from "../components/Navbar";
import {
  ArrowRight,
  Package,
  Globe2,
  ShieldCheck,
  Truck
} from "lucide-react";

export default function Home() {
  const [trackingCode, setTrackingCode] = useState("");
  const navigate = useNavigate();

  const handleTrack = (e) => {
    e.preventDefault();

    if (!trackingCode.trim()) return;

    navigate(`/track/${encodeURIComponent(trackingCode.trim())}`);
  };

  return (
    <div className="drop-home">
      <Navbar />

      <main>
        <section className="drop-hero">
          <div className="drop-hero-content">

            <div className="drop-eyebrow">
              <span className="drop-pulse"></span>
              SHIPPING MADE SIMPLE
            </div>

            <h1>
              Your world.
              <br />
              Your packages.
              <br />
              <span>One destination.</span>
            </h1>

            <p className="drop-hero-description">
              Wherever your package is headed, stay connected
              every step of the journey. Simple, convenient
              and stress-free shipment tracking.
            </p>

            <div className="drop-tracking-box" id="track">
              <label>Track your shipment</label>

              <form onSubmit={handleTrack}>
                <div className="drop-input-wrapper">
                  <Package size={21} />
                  <input
                    type="text"
                    placeholder="Enter your tracking number"
                    value={trackingCode}
                    onChange={(e) =>
                      setTrackingCode(e.target.value)
                    }
                  />
                </div>

                <button type="submit">
                  Track Package
                  <ArrowRight size={18} />
                </button>
              </form>

              <small>
                Enter your tracking number to view your shipment.
              </small>
            </div>

            <div className="drop-trust">
              <div>
                <Globe2 />
                <span>Global destinations</span>
              </div>
              <div>
                <ShieldCheck />
                <span>Shipment updates</span>
              </div>
            </div>
          </div>

          <div className="drop-hero-visual">
            <div className="drop-visual-circle"></div>

            <div className="drop-floating-card drop-card-top">
              <div className="drop-card-icon">
                <Truck size={23} />
              </div>
              <div>
                <strong>On its way</strong>
                <span>Your package is moving</span>
              </div>
            </div>

            <div className="drop-package-scene">
              <div className="drop-package">
                <div className="drop-package-top"></div>
                <div className="drop-package-front">
                  <div className="drop-package-tape"></div>
                  <div className="drop-package-label">
                    <span>DP</span>
                    <small>SHIPMENT</small>
                  </div>
                </div>
                <div className="drop-package-side"></div>
              </div>
            </div>

            <div className="drop-floating-card drop-card-bottom">
              <div className="drop-mini-check">✓</div>
              <div>
                <strong>Stay in control</strong>
                <span>Track every step</span>
              </div>
            </div>

            <div className="drop-visual-decoration">
              <span></span>
              <span></span>
              <span></span>
            </div>
          </div>
        </section>

        <section className="drop-benefits" id="how-it-works">
          <div className="drop-benefit">
            <div className="drop-benefit-icon">
              <Package />
            </div>
            <div>
              <h3>Easy tracking</h3>
              <p>Find your shipment with your tracking number.</p>
            </div>
          </div>

          <div className="drop-benefit">
            <div className="drop-benefit-icon">
              <Globe2 />
            </div>
            <div>
              <h3>Worldwide destinations</h3>
              <p>Follow shipments across international routes.</p>
            </div>
          </div>

          <div className="drop-benefit">
            <div className="drop-benefit-icon">
              <Truck />
            </div>
            <div>
              <h3>Delivery updates</h3>
              <p>See the progress of your shipment journey.</p>
            </div>
          </div>
        </section>

        <section className="drop-about" id="about">
          <span>THE DROPPICKUP EXPERIENCE</span>
          <h2>Every journey deserves a clear destination.</h2>
          <p>
            We make it easy to follow your packages and
            understand where they are headed.
          </p>
        </section>
      </main>

      <footer className="drop-footer">
        <div className="drop-footer-brand">
          <strong>Dropickup.</strong>
          <span>Every package has a journey.</span>
        </div>
        <span>© {new Date().getFullYear()} Dropickup. All rights reserved.</span>
      </footer>
    </div>
  );
}
