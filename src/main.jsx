import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import "./styles.css";

const root = document.getElementById("root");
const app = (
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

// Production HTML is prerendered (scripts/prerender.mjs); the dev server's is empty.
if (root.hasChildNodes()) ReactDOM.hydrateRoot(root, app);
else ReactDOM.createRoot(root).render(app);

// GA4 enhanced measurement covers outbound links and PDF downloads, but not contact clicks.
document.addEventListener("click", (event) => {
  if (event.target.closest?.('a[href^="mailto:"], [data-contact]')) window.gtag?.("event", "contact_click");
});
