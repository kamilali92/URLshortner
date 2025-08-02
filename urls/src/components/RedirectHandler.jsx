import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { Storage } from "../services/storage.js";
import { Logger } from "../services/logger.js";

const RedirectHandler = () => {
  const { shortcode } = useParams();
  const [status, setStatus] = useState("pending");
  const [link, setLink] = useState(null);

  useEffect(() => {
    async function run() {
      if (!shortcode) return;
      const existing = await Storage.getShortLink(shortcode);
      if (!existing) {
        setStatus("not_found");
        await Logger.warn("redirect_attempt", { shortcode, success: false, reason: "not_found" });
        return;
      }
      if (Date.now() > existing.expiresAt) {
        setStatus("expired");
        await Logger.info("redirect_attempt", { shortcode, success: false, reason: "expired" });
        return;
      }
      existing.clickCount += 1;
      existing.clickTimestamps.push(Date.now());
      await Storage.saveShortLink(existing);
      await Logger.info("redirect", { shortcode, target: existing.originalUrl });
      setLink(existing);
      setStatus("redirecting");
      setTimeout(() => {
        window.location.href = existing.originalUrl;
      }, 500);
    }
    run();
  }, [shortcode]);

  if (status === "pending") return <div>Resolving...</div>;
  if (status === "not_found")
    return (
      <div>
        <h2>404: Shortcode Not Found</h2>
        <p>No such short link exists.</p>
        <Link to="/">Go home</Link>
      </div>
    );
  if (status === "expired")
    return (
      <div>
        <h2>Link Expired</h2>
        <p>This short link has expired.</p>
        <Link to="/">Create a new one</Link>
      </div>
    );
  if (status === "redirecting")
    return (
      <div>
        <h2>Redirecting...</h2>
        <p>
          If you are not redirected automatically, <a href={link?.originalUrl}>{link?.originalUrl}</a>
        </p>
      </div>
    );
  return null;
};

export default RedirectHandler;
