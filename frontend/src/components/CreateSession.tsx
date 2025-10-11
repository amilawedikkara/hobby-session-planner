import React, { useState } from "react";
import { createSession } from "../api";
import { MapContainer, TileLayer, Marker, useMapEvents } from "react-leaflet";
import type { LatLngExpression } from "leaflet";
import "leaflet/dist/leaflet.css";

// Safe TileLayer wrapper (React 19 fix)
type SafeTileLayerProps = React.ComponentProps<typeof TileLayer> & {
  attribution?: string;
};
const SafeTileLayer: React.FC<SafeTileLayerProps> = (props) => <TileLayer {...props} />;

// Small helper: clicking the map sets lat/lng
function LocationSelector({
  onSelect,
  position,
  onAddress,
}: {
  onSelect: (lat: number, lng: number) => void;
  onAddress: (name: string) => void;
  position: [number, number] | null;
}) {
  useMapEvents({
    async click(e) {
      const { lat, lng } = e.latlng;
      onSelect(lat, lng);

      // 🗺️ Fetch human-readable address (reverse geocoding)
      try {
        const res = await fetch(
          `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`
        );
        const data = await res.json();
        if (data.display_name) onAddress(data.display_name);
      } catch (err) {
        console.warn("Reverse geocoding failed:", err);
      }
    },
  });
  return position ? <Marker position={position as LatLngExpression} /> : null;
}


// AI-GENERATED (helper): build view/management links for public or private sessions
type CreatedSession = {
  id: number;
  title: string;
  description?: string | null;
  start_time?: string | null;
  max_participants?: number | null;
  type: "public" | "private";
  management_code: string;
  private_code?: string | null;
};

function buildLinks(s: CreatedSession) {
  const origin = window.location.origin; // e.g., http://localhost:5173
  const viewPath =
    s.type === "private" && s.private_code
      ? `/session/by-code/${s.private_code}`
      : `/session/${s.id}`;

  const managePath = `${viewPath}/manage?code=${encodeURIComponent(
    s.management_code
  )}`;

  return {
    viewPath, // relative path
    managePath, // relative path
    viewUrl: origin + viewPath, // absolute URL (nice for Copy)
    manageUrl: origin + managePath, // absolute URL (nice for Copy)
  };
}

export default function CreateSession() {
  const [form, setForm] = useState({
    title: "",
    description: "",
    date: "",
    time: "",
    max_participants: "",
    type: "public",
    location: "",
    latitude: "",
    longitude: "",
  });

  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  // AI-GENERATED: tiny UI state for "Copied!" feedback
  const [copied, setCopied] = useState<null | "manage" | "view">(null);

  function handleChange(
    e: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >
  ) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
try {
  // ✅ Construct a clean payload with converted types
  const payload = {
    title: form.title,
    description: form.description || null,
    date: form.date,
    time: form.time,
    max_participants: form.max_participants
      ? Number(form.max_participants)
      : null,
    type: form.type as "public" | "private",
    location: form.location || null,
    latitude:
      form.latitude.trim() === "" ? null : Number(form.latitude),
    longitude:
      form.longitude.trim() === "" ? null : Number(form.longitude),
  };

  const session = await createSession(payload);
  setResult(session);
  setCopied(null);

  // ✅ Reset form
  setForm({
    title: "",
    description: "",
    date: "",
    time: "",
    max_participants: "",
    type: "public",   // default option remains
    location: "",
    latitude: "",
    longitude: "",
  });
} catch (err: any) {
  setError(err?.message || "Failed to create session");
}
  }

  return (
    <div style={{ maxWidth: 600 }}>
      <h2>Create a New Session</h2>

      <form
        onSubmit={handleSubmit}
        className="p-4 border rounded bg-light"
        style={{
          display: "flex",
          flexDirection: "column",
          gap: "12px",
          fontSize: "1rem",
        }}
      >
        <input
          name="title"
          value={form.title}
          onChange={handleChange}
          placeholder="Title"
          required
          className="form-control form-control-lg"
        />
        <textarea
          name="description"
          value={form.description}
          onChange={handleChange}
          placeholder="Description"
          className="form-control"
          rows={3}
        />
        <div className="row">
          <div className="col">
            <input
              type="date"
              name="date"
              value={form.date}
              onChange={handleChange}
              required
              className="form-control"
            />
          </div>

          {/* ✅ Location fields */}
<input
  name="location"
  value={form.location}
  onChange={handleChange}
  placeholder="Location name (e.g., Helsinki Central Library)"
  className="form-control"
/>

<div className="row">
  <div className="col">
    <input
      type="number"
      name="latitude"
      value={form.latitude}
      onChange={handleChange}
      placeholder="Latitude (e.g., 60.1699)"
      step="any"
      className="form-control"
    />
  </div>
  <div className="col">
    <input
      type="number"
      name="longitude"
      value={form.longitude}
      onChange={handleChange}
      placeholder="Longitude (e.g., 24.9384)"
      step="any"
      className="form-control"
    />
  </div>
</div>
{/* 🗺️ Click the map to set coordinates */}
<div style={{ marginTop: "1rem" }}>
  <p className="text-muted small">Click on the map to set location</p>
  <MapContainer
    center={[60.1699, 24.9384] as LatLngExpression} // Helsinki default
    zoom={12}
    style={{ height: "250px", width: "100%", borderRadius: "8px" }}
  >
    <SafeTileLayer
      url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
    />

    <LocationSelector
  position={
    form.latitude && form.longitude
      ? [Number(form.latitude), Number(form.longitude)]
      : null
  }
  onSelect={(lat, lng) => {
    setForm((prev) => ({
      ...prev,
      latitude: lat.toString(),
      longitude: lng.toString(),
    }));
  }}
  onAddress={(name) => {
    setForm((prev) => ({
      ...prev,
      location: name,
    }));
  }}
/>

  </MapContainer>
</div>


          <div className="col">
            <input
              type="time"
              name="time"
              value={form.time}
              onChange={handleChange}
              required
              className="form-control"
            />
          </div>
        </div>

        <input
          type="number"
          name="max_participants"
          value={form.max_participants}
          onChange={handleChange}
          placeholder="Max participants"
          className="form-control"
        />
        <select
          name="type"
          value={form.type}
          onChange={handleChange}
          className="form-select form-select-lg"
        >
          <option value="public">Public</option>
          <option value="private">Private</option>
        </select>
        <button type="submit" className="btn btn-success btn-lg mt-2">
          Create Session
        </button>
      </form>

      {error && <p style={{ color: "crimson" }}>{error}</p>}

      {result &&
        (() => {
          // AI-GENERATED: build links for both public/private sessions
          const links = buildLinks(result as CreatedSession);

          return (
            <div
              style={{
                marginTop: 16,
                padding: 12,
                border: "1px solid #ccc",
                borderRadius: 6,
                background: "#f6fff7",
              }}
            >
              <p style={{ marginTop: 0, marginBottom: 8 }}>
                <strong>Session created successfully!</strong>
              </p>
              {/* ✅ Show location summary if available */}
{result?.location && (
  <div style={{ marginBottom: 8 }}>
    <strong>Location:</strong> {result.location}
    {typeof result.latitude === "number" && typeof result.longitude === "number" && (
      <span> — ({result.latitude}, {result.longitude})</span>
    )}
  </div>
)}


              <div style={{ marginBottom: 8 }}>
                <div>
                  <strong>Management code:</strong>
                </div>
                <code>{result.management_code}</code>
              </div>

              {/* AI-GENERATED: view link (public: /session/:id, private: /session/by-code/:code) */}
              <div style={{ marginBottom: 10 }}>
                <div>
                  <strong>
                    {result.type === "private" ? "Private link:" : "View link:"}
                  </strong>
                </div>

                {/* clickable relative link */}
                <div style={{ marginBottom: 6 }}>
                  <a href={links.viewPath}>{links.viewPath}</a>
                </div>

                {/* absolute URL + Copy button */}
                <div style={{ display: "flex", gap: 8 }}>
                  <input
                    value={links.viewUrl}
                    readOnly
                    aria-label="View link (absolute)"
                    style={{ flex: 1, padding: "6px 8px" }}
                  />
                  <button
                    type="button"
                    onClick={() =>
                      navigator.clipboard
                        .writeText(links.viewUrl)
                        .then(() => setCopied("view"))
                        .catch(() => alert("Copy failed"))
                    }
                  >
                    Copy
                  </button>
                </div>
                {copied === "view" && (
                  <small style={{ color: "green" }}>Copied view link!</small>
                )}
              </div>

              {/* AI-GENERATED: management link with one-click copy */}
              <div>
                <div>
                  <strong>Management link:</strong>
                </div>

                <div style={{ display: "flex", gap: 8, marginTop: 6 }}>
                  <input
                    value={links.manageUrl}
                    readOnly
                    aria-label="Management link (absolute)"
                    style={{ flex: 1, padding: "6px 8px" }}
                  />
                  <button
                    type="button"
                    onClick={() =>
                      navigator.clipboard
                        .writeText(links.manageUrl)
                        .then(() => setCopied("manage"))
                        .catch(() => alert("Copy failed"))
                    }
                  >
                    Copy Management Link
                  </button>
                </div>
                {copied === "manage" && (
                  <small style={{ color: "green" }}>
                    Copied management link!
                  </small>
                )}
              </div>
            </div>
          );
        })()}
    </div>
  );
}
