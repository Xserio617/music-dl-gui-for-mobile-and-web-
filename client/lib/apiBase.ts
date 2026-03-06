function normalizeBaseUrl(url: string): string {
  return url.endsWith("/") ? url.slice(0, -1) : url;
}

export function apiUrl(path: string): string {
  const base = (import.meta.env.VITE_API_BASE_URL || "").trim();
  if (!base) return path;

  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  return `${normalizeBaseUrl(base)}${normalizedPath}`;
}
