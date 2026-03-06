import type { Album, Playlist, Song } from "@/data/music";
import { apiUrl } from "@/lib/apiBase";

export interface LibraryPayload {
  songs: Song[];
  albums: Album[];
  playlists: Playlist[];
  recentlyPlayed: number[];
}

async function readJson<T>(response: Response): Promise<T> {
  const data = (await response.json()) as T;
  return data;
}

export async function fetchLibraryPayload(): Promise<LibraryPayload> {
  const response = await fetch(apiUrl("/api/navidrome/library"), {
    method: "GET",
    headers: {
      Accept: "application/json",
    },
  });

  if (!response.ok) {
    const body = await readJson<{ message?: string }>(response).catch(() => ({ message: "" }));
    throw new Error(body.message || "Navidrome library fetch failed");
  }

  return readJson<LibraryPayload>(response);
}
