import React, { useEffect, useState } from "react";
import { Storage } from "../services/storage.js";

const fmtTime = (ts) => new Date(ts).toLocaleString();

const LogsViewer = () => {
  const [logs, setLogs] = useState([]);
  const [filter, setFilter] = useState("");

  useEffect(() => {
    async function load() {
      const all = await Storage.getLogs();
      setLogs(all.sort((a, b) => b.timestamp - a.timestamp));
    }
    load();
  }, []);

  const filtered = logs.filter((l) => {
    if (!filter) return true;
    return (
      l.action.toLowerCase().includes(filter.toLowerCase()) ||
      JSON.stringify(l.details).toLowerCase().includes(filter.toLowerCase()) ||
      l.level.toLowerCase().includes(filter.toLowerCase())
    );
  });

  return (
    <div>
      <h2>Logs</h2>
      <div style={{ marginBottom: 12 }}>
        <input
          placeholder="filter by action/level/details"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          style={{ width: "100%", padding: "6px 8px" }}
        />
      </div>
      <div style={{ maxHeight: 500, overflow: "auto", border: "1px solid #ccc", borderRadius: 6 }}>
        {filtered.map((l, i) => (
          <div
            key={i}
            style={{
              padding: 8,
              borderBottom: "1px solid #eee",
              background: l.level === "error" ? "#ffe5e5" : l.level === "warn" ? "#fff8e1" : "white",
              fontSize: 12
            }}
          >
            <div>
              <strong>[{l.level.toUpperCase()}]</strong> {l.action} — {fmtTime(l.timestamp)}
            </div>
            <div style={{ marginTop: 4, fontFamily: "monospace" }}>
              {JSON.stringify(l.details, null, 2)}
            </div>
          </div>
        ))}
        {filtered.length === 0 && <div style={{ padding: 12 }}>No logs match filter.</div>}
      </div>
    </div>
  );
};

export default LogsViewer;
