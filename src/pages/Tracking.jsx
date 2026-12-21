import { useEffect, useState } from "react";
import { useParams } from "react-router";
import {
  MapContainer,
  TileLayer,
  Marker,
  Polyline,
  CircleMarker,
  Popup,
  useMap,
} from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { BaseUrl } from "../../env.config";

function MapUpdater({ positions }) {
  const map = useMap();

  useEffect(() => {
    if (positions.length > 0) {
      const bounds = L.latLngBounds(positions);
      map.fitBounds(bounds, { padding: [45, 45], maxZoom: 7 });
    }
  }, [positions, map]);

  return null;
}

function formatDate(value) {
  if (!value) return "Not available";

  return new Date(value).toLocaleString(undefined, {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatStatus(status) {
  return (status || "pending")
    .replaceAll("_", " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function TrackingMap({ shipment }) {
  const simulation = shipment.simulation || {};

  const origin = [
    Number(shipment.origin_latitude),
    Number(shipment.origin_longitude),
  ];

  const current = [
    Number(simulation.current_latitude),
    Number(simulation.current_longitude),
  ];

  const destination = [
    Number(shipment.destination_latitude),
    Number(shipment.destination_longitude),
  ];

  const validPosition = (position) =>
    position.every(Number.isFinite) &&
    Math.abs(position[0]) <= 90 &&
    Math.abs(position[1]) <= 180;

  const hasOrigin = validPosition(origin);
  const hasDestination = validPosition(destination);
  const hasCurrent = validPosition(current);

  const route = (simulation.route_points || [])
    .map((point) => [Number(point.latitude), Number(point.longitude)])
    .filter(validPosition);

  const currentStep = Math.max(
    0,
    Math.min(Number(simulation.current_step) || 0, route.length - 1),
  );

  const completedRoute = route.slice(0, currentStep + 1);
  const remainingRoute = route.slice(currentStep);

  const positions =
    route.length > 0
      ? route
      : [
          ...(hasOrigin ? [origin] : []),
          ...(hasDestination ? [destination] : []),
        ];

  if (positions.length === 0) {
    return (
      <div className="tracking-map-empty">
        <span>Map location unavailable</span>
        <p>Location coordinates have not been provided yet.</p>
      </div>
    );
  }

  return (
    <MapContainer
      center={hasCurrent ? current : positions[0]}
      zoom={5}
      scrollWheelZoom={true}
      className="tracking-map"
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />

      <MapUpdater positions={positions} />

      {hasOrigin && (
        <Marker position={origin}>
          <Popup>
            Origin: {shipment.origin_city}, {shipment.origin_country}
          </Popup>
        </Marker>
      )}

      {remainingRoute.length > 1 && (
        <Polyline
          positions={remainingRoute}
          pathOptions={{
            color: "#d4d4d4",
            weight: 4,
            opacity: 0.8,
            dashArray: "7 8",
          }}
        />
      )}

      {completedRoute.length > 1 && (
        <Polyline
          positions={completedRoute}
          pathOptions={{
            color: "#eab308",
            weight: 5,
            opacity: 1,
          }}
        />
      )}

      {hasCurrent && (
        <CircleMarker
          center={current}
          radius={11}
          pathOptions={{
            color: "#171717",
            fillColor: "#facc15",
            fillOpacity: 1,
            weight: 3,
          }}
        >
          <Popup>
            <strong>Current package location</strong>
          </Popup>
        </CircleMarker>
      )}

      {hasDestination && (
        <Marker position={destination}>
          <Popup>
            Destination: {shipment.destination_city},{" "}
            {shipment.destination_country}
          </Popup>
        </Marker>
      )}
    </MapContainer>
  );
}
export default function Tracking() {
  const { code } = useParams();

  const [shipment, setShipment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [lastUpdated, setLastUpdated] = useState(null);

  useEffect(() => {
    let mounted = true;

    const fetchShipment = async () => {
      try {
        const response = await fetch(
          `${BaseUrl}track/${encodeURIComponent(code)}/`,
        );

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(
            data.message || "We could not find this tracking number.",
          );
        }

        if (mounted) {
          setShipment(data.shipment);
          setError("");
          setLastUpdated(new Date());
        }
      } catch (err) {
        if (mounted) {
          setError(err.message || "Unable to load shipment information.");
        }
      } finally {
        if (mounted) setLoading(false);
      }
    };

    setLoading(true);
    fetchShipment();

    const interval = setInterval(fetchShipment, 10000);

    return () => {
      mounted = false;
      clearInterval(interval);
    };
  }, [code]);

  if (loading && !shipment) {
    return (
      <div className="tracking-state">
        <div className="tracking-loader" />
        <h2>Finding your package</h2>
        <p>Please wait while we retrieve your shipment details.</p>
      </div>
    );
  }

  if (error && !shipment) {
    return (
      <div className="tracking-state">
        <div className="tracking-error-icon">!</div>
        <h2>Shipment not found</h2>
        <p>{error}</p>
        <button onClick={() => window.location.reload()}>Try again</button>
      </div>
    );
  }

  const checkpoints = shipment.checkpoints || [];
  const simulation = shipment.simulation || {};

  return (
    <main className="drop-tracking-page">
      <header className="tracking-header">
        <a href="/" className="tracking-logo">
          <span>Drop</span>Pickup<span className="tracking-logo-dot">.</span>
        </a>

        <div className="tracking-header-right">
          <span className="tracking-live-dot" />
          Live shipment tracking
        </div>
      </header>

      <section className="tracking-intro">
        <span className="tracking-eyebrow">SHIPMENT TRACKING</span>
        <h1>Your package is on its way.</h1>
        <p>
          Follow your shipment's journey and get the latest delivery updates.
        </p>
      </section>

      <section className="tracking-content">
        <div className="tracking-main-column">
          <div className="tracking-map-card">
            <div className="tracking-map-heading">
              <div>
                <h2>Shipment location</h2>
                <p>
                  {shipment.origin_city}, {shipment.origin_country}
                  <span className="tracking-route-arrow"> → </span>
                  {shipment.destination_city}, {shipment.destination_country}
                </p>
              </div>

              <span className="tracking-live-badge">
                <span className="tracking-live-dot" />
                LIVE
              </span>
            </div>

            <TrackingMap shipment={shipment} />

            <div className="tracking-map-footer">
              <div>
                <span className="tracking-location-dot current" />
                Current package location
              </div>
              <span>Updated: {lastUpdated?.toLocaleTimeString() || "—"}</span>
            </div>
          </div>

          <div className="tracking-timeline-card">
            <div className="tracking-section-heading">
              <div>
                <h2>Tracking history</h2>
                <p>Follow each stage of your shipment.</p>
              </div>
              <span>{checkpoints.length} checkpoints</span>
            </div>

            {checkpoints.length > 0 ? (
              <div className="tracking-timeline">
                {checkpoints.map((checkpoint, index) => (
                  <div
                    className={`tracking-timeline-item ${
                      checkpoint.completed ? "completed" : "pending"
                    }`}
                    key={checkpoint.id || `${checkpoint.order}-${index}`}
                  >
                    <div className="tracking-timeline-marker">
                      {checkpoint.completed ? "✓" : ""}
                    </div>

                    <div className="tracking-timeline-info">
                      <div className="tracking-checkpoint-top">
                        <h3>{checkpoint.status}</h3>
                        <span>
                          {checkpoint.completed ? "Completed" : "Pending"}
                        </span>
                      </div>

                      <p className="tracking-checkpoint-location">
                        {checkpoint.location_name}
                      </p>

                      <p className="tracking-checkpoint-description">
                        {checkpoint.description}
                      </p>

                      {checkpoint.completed && (
                        <span className="tracking-checkpoint-date">
                          {formatDate(checkpoint.checkpoint_time)}
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="tracking-no-history">
                No tracking checkpoints are available yet.
              </p>
            )}
          </div>
        </div>

        <aside className="tracking-sidebar">
          <div className="tracking-status-card">
            <span className="tracking-card-label">CURRENT STATUS</span>
            <h2>{formatStatus(shipment.status)}</h2>
            <p>
              Your shipment status is updated automatically as your package
              moves.
            </p>
          </div>

          <div className="tracking-detail-card">
            <span className="tracking-card-label">TRACKING NUMBER</span>
            <h3>{shipment.tracking_code}</h3>

            <div className="tracking-detail-divider" />

            <span className="tracking-card-label">PACKAGE DETAILS</span>
            <h3>{shipment.package_name}</h3>
            <p>{shipment.description || "No package description provided."}</p>

            {shipment.package_media &&
              (shipment.media_type === "video" ? (
                <video
                  className="tracking-package-image tracking-package-video"
                  src={shipment.package_media}
                  controls
                  playsInline
                  preload="metadata"
                  autoPlay
                  loop
                  mute
                >
                  Your browser does not support video playback.
                </video>
              ) : (
                <img
                  className="tracking-package-image"
                  src={shipment.package_media}
                  alt={shipment.package_name}
                />
              ))}

            <div className="tracking-detail-divider" />

            <div className="tracking-detail-row">
              <span>Sender</span>
              <strong>{shipment.sender_name || "Not provided"}</strong>
            </div>

            <div className="tracking-detail-row">
              <span>Receiver</span>
              <strong>{shipment.receiver_name || "Not provided"}</strong>
            </div>

            <div className="tracking-detail-divider" />

            <div className="tracking-detail-row">
              <span>Origin</span>
              <strong>
                {shipment.origin_city}, {shipment.origin_country}
              </strong>
            </div>

            <div className="tracking-detail-row">
              <span>Destination</span>
              <strong>
                {shipment.destination_city}, {shipment.destination_country}
              </strong>
            </div>

            <div className="tracking-detail-divider" />

            <span className="tracking-card-label">ESTIMATED DELIVERY</span>
            <h3 className="tracking-delivery-date">
              {shipment.estimated_delivery
                ? formatDate(shipment.estimated_delivery)
                : "To be confirmed"}
            </h3>
          </div>

          <div className="tracking-help-card">
            <h3>Need help with your shipment?</h3>
            <p>
              Contact our support team if you have questions about your
              delivery.
            </p>
            <a href="/">Contact support</a>
          </div>
        </aside>
      </section>

      <footer className="tracking-footer">
        <span>© {new Date().getFullYear()} DropPickup.</span>
        <span>Delivering with care.</span>
      </footer>
    </main>
  );
}
