import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";

// Sauvegarde de la progression dans le navigateur (localStorage)
window.storage = {
  async get(key) {
    try {
      const value = localStorage.getItem(key);
      return value === null ? null : { key, value };
    } catch (e) {
      return null;
    }
  },
  async set(key, value) {
    try { localStorage.setItem(key, value); } catch (e) {}
    return { key, value };
  },
  async delete(key) {
    try { localStorage.removeItem(key); } catch (e) {}
    return { key, deleted: true };
  },
};

createRoot(document.getElementById("root")).render(<App />);
