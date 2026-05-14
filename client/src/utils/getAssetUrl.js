const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

export const BACKEND_ORIGIN = API_URL.replace(/\/api\/?$/, "").replace(/\/$/, "");

export default function getAssetUrl(path, fallback = "") {
  if (!path) return fallback;
  const value = String(path).trim();
  if (!value) return fallback;
  if (value.includes("\\") || /^[a-zA-Z]:\//.test(value)) return fallback;
  if (/^https?:\/\//i.test(value)) return value;
  if (!value.startsWith("/uploads")) return fallback;

  const normalizedPath = value.startsWith("/") ? value : `/${value}`;
  return `${BACKEND_ORIGIN}${normalizedPath}`;
}
