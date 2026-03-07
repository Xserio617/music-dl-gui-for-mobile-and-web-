import { Capacitor } from "@capacitor/core";

function normalizeBaseUrl(url: string): string {
  return url.endsWith("/") ? url.slice(0, -1) : url;
}

function isNativeCapacitorRuntime(): boolean {
  return Capacitor.isNativePlatform();
}

export function apiUrl(path: string): string {
  if (!isNativeCapacitorRuntime()) {
    // In browser/web dev use same-origin /api routes served by Vite+Express.
    return path;
  }

  const base = (import.meta.env.VITE_API_BASE_URL || "").trim();
  if (!base) return path;

  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  return `${normalizeBaseUrl(base)}${normalizedPath}`;
}
