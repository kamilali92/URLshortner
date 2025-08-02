import React from "react";
import { BrowserRouter } from "react-router-dom";
import Router from "./router.jsx";

const App = () => {
  return (
    <BrowserRouter>
      <div style={{ fontFamily: "system-ui, sans-serif", padding: 16, maxWidth: 900, margin: "0 auto" }}>
        <h1>Client-side URL Shortener</h1>
        <Router />
      </div>
    </BrowserRouter>
  );
};

export default App;
