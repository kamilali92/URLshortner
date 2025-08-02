import React from "react";
import { Routes, Route, Link } from "react-router-dom";
import CreateLinkForm from "./components/CreateLinkForm.jsx";
import RedirectHandler from "./components/RedirectHandler.jsx";
import AnalyticsPage from "./components/AnalyticsPage.jsx";
import LogsViewer from "./components/LogsViewer.jsx";

const Router = () => (
  <>
    <nav style={{ marginBottom: 16, display: "flex", gap: 12 }}>
      <Link to="/">Create</Link>
      <Link to="/analytics">Analytics</Link>
      <Link to="/logs">Logs</Link>
    </nav>
    <Routes>
      <Route path="/" element={<CreateLinkForm />} />
      <Route path="/analytics" element={<AnalyticsPage />} />
      <Route path="/logs" element={<LogsViewer />} />
      <Route path="/:shortcode" element={<RedirectHandler />} />
      <Route path="*" element={<div>Page not found</div>} />
    </Routes>
  </>
);

export default Router;
