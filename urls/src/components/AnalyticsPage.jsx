import React, { useEffect, useState } from "react";
import { Storage } from "../services/storage.js";

const bucketClicks = (timestamps, bucketMs) => {
  const now = Date.now();
  const buckets = {};
  timestamps.forEach((t) => {
    if (t < now - 24 * 60 * 60 * 1000) return;
    const key = String(Math.floor(t / bucketMs) * bucketMs);
    buckets[key] = (buckets[key] || 0) + 1;
  });
  return Object.entries(buckets)
    .map(([k, v]) => ({ time: new Date(parseInt(k, 10)), count: v }))
    .sort((a, b) => a.time - b.time);
};

const AnalyticsPage = () => {
  const [links, setLinks] = useState([]);
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    async function load() {
      const all = await Storage.listAllLinks();
      setLinks(all);
    }
    load();
    const iv = setInterval(() => setNow(Date.now()), 30000);
    return () => clearInterval(iv);
  }, []);

  const active = links.filter((l) => now <= l.expiresAt);
  const expired = links.filter((l) => now > l.expiresAt);
  const sortedByClicks = [...links].sort((a, b) => b.clickCount - a.clickCount).slice(0, 5);

  return (
    <div>
      <h2>Analytics</h2>
      <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
        <div style={{ flex: 1, minWidth: 220, border: "1px solid #ccc", padding: 12, borderRadius: 6 }}>
          <h3>Overview</h3>
          <div>Total Links: {links.length}</div>
          <div>Active: {active.length}</div>
          <div>Expired: {expired.length}</div>
        </div>
        <div style={{ flex: 1, minWidth: 220, border: "1px solid #ccc", padding: 12, borderRadius: 6 }}>
          <h3>Top by Clicks</h3>
          {sortedByClicks.map((l) => (
            <div key={l.shortcode} style={{ marginBottom: 6 }}>
              <div>
                <strong>{l.shortcode}</strong> ({l.clickCount} clicks)
              </div>
              <div style={{ fontSize: 12 }}>
                expires in: {Math.max(0, Math.floor((l.expiresAt - now) / 1000))}s
              </div>
            </div>
          ))}
          {sortedByClicks.length === 0 && <div>No links yet</div>}
        </div>
      </div>

      <hr style={{ margin: "24px 0" }} />

      <h3>All Links</h3>
      {links.length === 0 && <div>No links created yet.</div>}
      {links.map((l) => {
        const remainingMs = Math.max(0, l.expiresAt - now);
        const buckets = bucketClicks(l.clickTimestamps, 60 * 60 * 1000);
        return (
          <div
            key={l.shortcode}
            style={{
              border: "1px solid #eee",
              padding: 12,
              marginBottom: 12,
              borderRadius: 6
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <div>
                <strong>/{l.shortcode}</strong> → {l.originalUrl}
              </div>
              <div>Clicks: {l.clickCount}</div>
            </div>
            <div style={{ fontSize: 12, marginTop: 4 }}>
              Created: {new Date(l.createdAt).toLocaleString()} | Expires: {new Date(l.expiresAt).toLocaleString()} (
              {Math.floor(remainingMs / 1000)}s left)
            </div>
            <div style={{ marginTop: 6 }}>
              <em>Last 24h buckets (hourly):</em>
              <div style={{ display: "flex", gap: 4, flexWrap: "wrap", marginTop: 4 }}>
                {buckets.map((b) => (
                  <div
                    key={b.time.toISOString()}
                    style={{
                      border: "1px solid #ccc",
                      padding: "4px 6px",
                      borderRadius: 4,
                      fontSize: 10
                    }}
                  >
                    {b.time.getHours()}:00 → {b.count}
                  </div>
                ))}
                {buckets.length === 0 && <div style={{ fontSize: 12 }}>No recent clicks</div>}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default AnalyticsPage;
