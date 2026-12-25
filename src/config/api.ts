// Set VITE_API_URL to point the site at a deployed backend.
export const API_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:8000"
).replace(/\/+$/, "");
