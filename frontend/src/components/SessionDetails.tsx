// Responsibility: Show details of a single session.

import React, { useEffect, useMemo, useState } from "react";
import { useParams, Link } from "react-router-dom";
import {
  getSessionById,
  getSessionByCode,
  joinSession,
  getAttendeeCount,
  leaveSession,
  type Session,
} from "../api";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import type { LatLngExpression } from "leaflet";
import "leaflet/dist/leaflet.css";

// Safe wrapper for TileLayer (for React 19 + RL v5)
type SafeTileLayerProps = React.ComponentProps<typeof TileLayer> & {
  attribution?: string;
};
const SafeTileLayer: React.FC<SafeTileLayerProps> = (props) => (
  <TileLayer {...props} />
);

const DEFAULT_POSITION: [number, number] = [60.1699, 24.9384];
const DEFAULT_ZOOM = 13;

export default function SessionDetails() {
  const { id, code } = useParams();
  const sessionId = useMemo(() => id ?? code ?? "", [id, code]);

  const [session, setSession] = useState<Session | null>(null);
  const [count, setCount] = useState<number>(0);
  const [loading, setLoading] = useState(true);
  const [leaveCode, setLeaveCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [attendanceCode, setAttendanceCode] = useState<string | null>(null); // ✅ new state

  const [name, setName] = useState("");

  // Fetch session + attendee count
  useEffect(() => {
    let ignore = false;
    async function load() {
      try {
        setLoading(true);
        let sessionData: Session | null = null;
        if (id) sessionData = await getSessionById(sessionId);
        else if (code) sessionData = await getSessionByCode(sessionId);

        const attendeeCount = await getAttendeeCount(sessionId);

        if (!ignore) {
          setSession(sessionData);
          setCount(attendeeCount.count);
          setError(null);
        }
      } catch (err: any) {
        if (!ignore) setError(err?.message || "Failed to load session");
      } finally {
        if (!ignore) setLoading(false);
      }
    }
    if (sessionId) load();
    return () => {
      ignore = true;
    };
  }, [sessionId, id, code]);

  // ✅ Handle "Join" button
  async function handleJoin(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) {
      alert("Please enter your name.");
      return;
    }
     if (
    session &&
    typeof session.max_participants === "number" &&
    session.max_participants > 0 &&
    count >= session.max_participants
  ) {
    alert("Sorry, this session is already full!");
    return;
  }
    try {
      const res = await joinSession(sessionId, name.trim());
      setAttendanceCode(res.attendance_code); // store for copy button
      alert(`You're in! Save this attendance code: ${res.attendance_code}`);
      const c = await getAttendeeCount(sessionId);
      setCount(c.count);
      setName("");
    } catch (err: any) {
      alert(err?.message || "Failed to join");
    }
  }

  async function handleLeave(e: React.FormEvent) {
    e.preventDefault();
    if (!leaveCode.trim()) {
      alert("Please enter your attendance code.");
      return;
    }
    try {
      const result = await leaveSession(sessionId, leaveCode.trim());
      if (!result.success) {
        alert(result.message || "Invalid attendance code.");
        setLeaveCode("");
        return;
      }
      alert("You have been removed from the session.");
      const c = await getAttendeeCount(sessionId);
      setCount(c.count);
      setLeaveCode("");
    } catch (err: any) {
      alert(err?.message || "Failed to leave");
    }
  }

  function formatDateTime(iso: string) {
    try {
      const d = new Date(iso);
      return d.toLocaleString();
    } catch {
      return iso;
    }
  }

  if (loading) return <p>Loading session...</p>;
  if (error) return <p style={{ color: "crimson" }}>Error: {error}</p>;
  if (!session) return <p>Session not found.</p>;

  return (
    <div className="container my-4" style={{ maxWidth: 700 }}>
      <p>
        <Link to="/" className="text-decoration-none">
          ← Back to all sessions
        </Link>
      </p>

      <div className="card shadow-sm p-4">
        <h3 className="text-primary mb-2">{session.title}</h3>
        {session.description && (
          <p className="text-muted">{session.description}</p>
        )}

        <p className="mb-1">
          <strong>When:</strong> {formatDateTime(session.start_time)}
        </p>

        <p className="mb-3">
          <strong>Attending:</strong> {count}
          {typeof session.max_participants === "number" &&
          session.max_participants > 0
            ? ` / ${session.max_participants}`
            : ""}
        </p>

        {/* 🗺️ Smart Map Integration */}
        <div style={{ marginTop: "1rem" }}>
          <h5>Location</h5>

          <MapContainer
            center={
              typeof session.latitude === "number" &&
              typeof session.longitude === "number"
                ? ([session.latitude, session.longitude] as LatLngExpression)
                : DEFAULT_POSITION
            }
            zoom={DEFAULT_ZOOM}
            style={{
              height: "300px",
              width: "100%",
              borderRadius: "12px",
              marginTop: "0.5rem",
            }}
          >
            <SafeTileLayer
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            />

            {typeof session.latitude === "number" &&
            typeof session.longitude === "number" ? (
              <Marker
                position={
                  [session.latitude, session.longitude] as LatLngExpression
                }
              >
                <Popup>
                  <strong>{session.title}</strong>
                  {session.location && (
                    <div style={{ marginTop: "0.3rem" }}>
                      📍 {session.location}
                    </div>
                  )}
                </Popup>
              </Marker>
            ) : (
              <Popup position={DEFAULT_POSITION}>
                Location not provided — showing Helsinki as default
              </Popup>
            )}
          </MapContainer>

          <div style={{ marginTop: "0.75rem", color: "#555" }}>
            {session.location ? (
              <>
                <strong>📍 Location:</strong> {session.location}
                {typeof session.latitude === "number" &&
                  typeof session.longitude === "number" && (
                    <span style={{ fontSize: "0.9rem", color: "#777" }}>
                      {" "}
                      ({session.latitude.toFixed(4)},{" "}
                      {session.longitude.toFixed(4)})
                    </span>
                  )}
              </>
            ) : (
              <span className="text-muted">Location not available</span>
            )}
          </div>
        </div>

        {/* ✅ Join form */}
        <form onSubmit={handleJoin} className="mb-4 mt-3">
          <label htmlFor="joinName" className="form-label fw-semibold">
            Join this session
          </label>
          <div className="input-group">
            <input
              id="joinName"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name"
              aria-label="Your name"
              className="form-control"
              required
            />
            <button type="submit" className="btn btn-primary">
              I’m going
            </button>
          </div>
        </form>

        {/* ✅ Copy attendance code shows AFTER joining */}
        {attendanceCode && (
          <div className="text-end mb-4">
            <button
              type="button"
              className="btn btn-outline-secondary btn-sm"
              onClick={() => {
                navigator.clipboard
                  .writeText(attendanceCode)
                  .then(() => {
                    const toast = document.createElement("div");
                    toast.textContent = "✅ Attendance code copied!";
                    toast.style.position = "fixed";
                    toast.style.bottom = "20px";
                    toast.style.right = "20px";
                    toast.style.background = "#28a745";
                    toast.style.color = "white";
                    toast.style.padding = "8px 14px";
                    toast.style.borderRadius = "6px";
                    toast.style.boxShadow = "0 2px 6px rgba(0,0,0,0.2)";
                    toast.style.zIndex = "9999";
                    document.body.appendChild(toast);
                    setTimeout(() => toast.remove(), 2000);
                  })
                  .catch(() => alert("Failed to copy"));
              }}
            >
              📋 Copy Attendance Code
            </button>
          </div>
        )}

        {/* Leave form */}
        <div>
          <h5 className="mt-3">Not going?</h5>
          <p className="text-secondary small mb-2">
            Enter your personal attendance code to cancel your spot.
          </p>

          <form onSubmit={handleLeave} className="input-group mb-2">
            <input
              value={leaveCode}
              onChange={(e) => setLeaveCode(e.target.value)}
              placeholder="Attendance code"
              aria-label="Attendance code"
              className="form-control"
            />
            <button type="submit" className="btn btn-outline-danger">
              Not going
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
