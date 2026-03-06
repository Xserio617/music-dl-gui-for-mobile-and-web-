import { apiUrl } from "@/lib/apiBase";

export interface YouTubeSearchItem {
  id: string;
  title: string;
  channel: string;
  duration?: number;
  url: string;
  thumbnail: string;
}

export interface YouTubeAlbumInfo {
  id: string;
  title: string;
  channel: string;
  trackCount: number;
  url: string;
  thumbnail: string;
}

export interface DownloadJobResponse {
  id: string;
  status: "queued" | "downloading" | "completed" | "failed";
  sourceUrl: string;
  startedAt: string;
  updatedAt: string;
  outputPath?: string;
  error?: string;
}

async function parseError(response: Response): Promise<string> {
  try {
    const data = (await response.json()) as { message?: string };
    return data.message || `Request failed with status ${response.status}`;
  } catch {
    return `Request failed with status ${response.status}`;
  }
}

export async function searchYouTube(query: string): Promise<YouTubeSearchItem[]> {
  const params = new URLSearchParams({ q: query });
  const response = await fetch(apiUrl(`/api/youtube/search?${params.toString()}`));

  if (!response.ok) {
    throw new Error(await parseError(response));
  }

  const payload = (await response.json()) as { items: YouTubeSearchItem[] };
  return payload.items ?? [];
}

export async function startYouTubeDownload(source: string): Promise<{ jobId: string; status: string }> {
  const response = await fetch(apiUrl("/api/youtube/download"), {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ url: source }),
  });

  if (!response.ok) {
    throw new Error(await parseError(response));
  }

  return (await response.json()) as { jobId: string; status: string };
}

export async function getDownloadStatus(jobId: string): Promise<DownloadJobResponse> {
  const response = await fetch(apiUrl(`/api/youtube/download/${jobId}`));

  if (!response.ok) {
    throw new Error(await parseError(response));
  }

  return (await response.json()) as DownloadJobResponse;
}

export async function getYouTubeAlbumInfo(url: string): Promise<YouTubeAlbumInfo> {
  const params = new URLSearchParams({ url });
  const response = await fetch(apiUrl(`/api/youtube/album-info?${params.toString()}`));

  if (!response.ok) {
    throw new Error(await parseError(response));
  }

  const payload = (await response.json()) as { info: YouTubeAlbumInfo };
  return payload.info;
}

export async function startYouTubeAlbumDownload(url: string): Promise<{ jobId: string; status: string }> {
  const response = await fetch(apiUrl("/api/youtube/download-album"), {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ url }),
  });

  if (!response.ok) {
    throw new Error(await parseError(response));
  }

  return (await response.json()) as { jobId: string; status: string };
}
