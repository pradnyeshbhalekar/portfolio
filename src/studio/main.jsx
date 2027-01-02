import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "../index.css";
import Studio from "./Studio";

// The same build is served on both domains, but posting doesn't happen on pradnyesh.site.
// (Tidiness, not security: the backend checks who is signed in on every change.)
if (/(^|\.)pradnyesh\.site$/.test(window.location.hostname)) {
  window.location.replace("/");
} else {
  createRoot(document.getElementById("root")).render(
    <StrictMode>
      <Studio />
    </StrictMode>
  );
}
