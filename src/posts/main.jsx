import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "../index.css";
import CookingPage from "./CookingPage";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <CookingPage />
  </StrictMode>
);
