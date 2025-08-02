import React, { useState } from "react";
import { createShortLink } from "../services/linkService.js";

const CreateLinkForm = () => {
  const [url, setUrl] = useState(""); 
  const [custom, setCustom] = useState(""); 
  const [validity, setValidity] = useState("30"); 
  const [created, setCreated] = useState(null); 
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    try {
      const v = parseInt(validity, 10);
      const link = await createShortLink(
        url.trim(),
        custom.trim() || undefined,
        isNaN(v) ? undefined : v
      );
      setCreated(link);
    } catch (err) {
      setError(err.message || "Failed to create");
    }
  };

  return (
    <div style={{ border: "1px solid #ddd", padding: 16, borderRadius: 8 }}>
      <h2>Create Short Link</h2>
      <form onSubmit={handleSubmit} style={{ display: "grid", gap: 8, maxWidth: 600 }}>
        <div>
          <label>Original URL:</label>
          <input
            required
            type="text"
            placeholder="https://example.com"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            style={{ width: "100%" }}
          />
        </div>
        <div>
          <label>Custom Shortcode (optional):</label>
          <input
            type="text"
            placeholder="mycode"
            value={custom}
            onChange={(e) => setCustom(e.target.value)}
            style={{ width: "100%" }}
          />
        </div>
        <div>
          <label>Validity in minutes (optional, default 30):</label>
          <input
            type="number"
            min="1"
            value={validity}
            onChange={(e) => setValidity(e.target.value)}
            style={{ width: "100%" }}
          />
        </div>
        <button type="submit">Create</button>
        {error && <div style={{ color: "crimson" }}>Error: {error}</div>}
      </form>

      {created && (
        <div style={{ marginTop: 20, padding: 12, border: "1px solid #ccc", borderRadius: 6 }}>
          <h3>Short Link Created</h3>
          <div>
            <strong>Shortcode:</strong>{" "}
            <code>{window.location.origin + "/" + created.shortcode}</code>{" "}
            <button onClick={() => navigator.clipboard.writeText(window.location.origin + "/" + created.shortcode)}>
              Copy
            </button>
          </div>
          <div>
            <strong>Original URL:</strong> {created.originalUrl}
          </div>
          <div>
            <strong>Expires At:</strong> {new Date(created.expiresAt).toLocaleString()}
          </div>
          <div>
            <strong>Validity:</strong> {created.validityMinutes} minutes
          </div>
        </div>
      )}
    </div>
  );
};

export default CreateLinkForm;
