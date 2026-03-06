import { createHash, randomBytes } from "crypto";
import { readFileSync, readdirSync } from "fs";
import path from "path";
import { RequestHandler } from "express";

const SUBSONIC_VERSION = "1.16.1";
const SUBSONIC_CLIENT = "muzik-mobile-ui";

type RawSong = {
  id: string;
  title?: string;
  artist?: string;
  album?: string;
  duration?: number;
  coverArt?: string;
  path?: string;
};

type RawAlbum = {
  id: string;
  name?: string;
  artist?: string;
  coverArt?: string;
};

type RawPlaylist = {
  id: string;
  name?: string;
  coverArt?: string;
};

type SubsonicResponse<T extends object> = {
  "subsonic-response": {
    status: "ok" | "failed";
    error?: {
      code?: number;
      message?: string;
    };
  } & T;
};

function toSafeNumber(value: string | undefined, fallback: number): number {
  const parsed = Number.parseInt(value ?? "", 10);
  if (Number.isNaN(parsed)) return fallback;
  return parsed;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function hashToId(raw: string): number {
  let hash = 2166136261;
  for (let i = 0; i < raw.length; i += 1) {
    hash ^= raw.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function getNavidromeConfig() {
  const baseUrl = (process.env.NAVIDROME_URL ?? "http://localhost:4533").replace(/\/$/, "");
  const username = process.env.NAVIDROME_USER;
  const password = process.env.NAVIDROME_PASSWORD;

  if (!username || !password) {
    return {
      ok: false as const,
      message:
        "Missing NAVIDROME_USER or NAVIDROME_PASSWORD environment variables for Navidrome proxy.",
    };
  }

  return {
    ok: true as const,
    baseUrl,
    username,
    password,
  };
}

function getAuthParams(username: string, password: string) {
  const salt = randomBytes(6).toString("hex");
  const token = createHash("md5").update(`${password}${salt}`).digest("hex");

  return {
    u: username,
    t: token,
    s: salt,
    v: SUBSONIC_VERSION,
    c: SUBSONIC_CLIENT,
    f: "json",
  };
}

function buildSubsonicUrl(
  baseUrl: string,
  username: string,
  password: string,
  endpoint: string,
  params: Record<string, string>,
) {
  const auth = getAuthParams(username, password);
  const query = new URLSearchParams({ ...auth, ...params });
  return `${baseUrl}/rest/${endpoint}?${query.toString()}`;
}

async function fetchSubsonic<T extends object>(
  baseUrl: string,
  username: string,
  password: string,
  endpoint: string,
  params: Record<string, string>,
): Promise<T> {
  const url = buildSubsonicUrl(baseUrl, username, password, endpoint, params);
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`Navidrome request failed (${response.status})`);
  }

  const data = (await response.json()) as SubsonicResponse<T>;
  const payload = data["subsonic-response"];

  if (payload.status !== "ok") {
    throw new Error(payload.error?.message ?? "Unknown Navidrome error");
  }

  return payload;
}

function withAuthQuery(baseUrl: string, username: string, password: string, extra: Record<string, string>) {
  const query = new URLSearchParams({ ...getAuthParams(username, password), ...extra });
  return `${baseUrl}?${query.toString()}`;
}

function coverArtUrl(baseUrl: string, username: string, password: string, coverArtId: string | undefined, fallbackId: string) {
  const id = coverArtId ?? fallbackId;
  return withAuthQuery(`${baseUrl}/rest/getCoverArt.view`, username, password, { id, size: "512" });
}

function streamUrl(baseUrl: string, username: string, password: string, songId: string) {
  return withAuthQuery(`${baseUrl}/rest/stream.view`, username, password, { id: songId });
}

function asArray<T>(value: T | T[] | undefined): T[] {
  if (!value) return [];
  return Array.isArray(value) ? value : [value];
}

function getLyricsRootDir() {
  const configured = process.env.YTDLP_OUTPUT_DIR?.trim();
  return configured
    ? path.resolve(process.cwd(), configured)
    : path.resolve(process.cwd(), "..", "Muzikler");
}

function toSafeLocalPath(rootDir: string, relativePath: string): string | null {
  const normalizedSegments = relativePath.split("/").filter(Boolean);
  const fullPath = path.resolve(rootDir, ...normalizedSegments);
  if (!fullPath.startsWith(rootDir)) return null;
  return fullPath;
}

function parseVttToLyrics(content: string): string[] {
  const lines = content
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .filter((line) => line.toUpperCase() !== "WEBVTT")
    .filter((line) => !line.includes("-->"))
    .filter((line) => !/^\d+$/.test(line))
    .filter((line) => !line.startsWith("NOTE"));

  const unique: string[] = [];
  for (const line of lines) {
    if (unique[unique.length - 1] !== line) {
      unique.push(line);
    }
  }
  return unique;
}

function pickPreferredLyricsFile(candidates: string[]): string | undefined {
  if (candidates.length === 0) return undefined;

  const tr = candidates.find((name) => /\.tr(\.|$)/i.test(name));
  if (tr) return tr;
  const en = candidates.find((name) => /\.en(\.|$)/i.test(name));
  if (en) return en;
  return candidates[0];
}

function loadLyricsBySongPath(songPath: string | undefined): string[] | undefined {
  if (!songPath) return undefined;

  const rootDir = getLyricsRootDir();
  const resolved = toSafeLocalPath(rootDir, songPath);
  if (!resolved) return undefined;

  const dirName = path.dirname(resolved);
  const baseName = path.basename(resolved, path.extname(resolved));

  let files: string[];
  try {
    files = readdirSync(dirName);
  } catch {
    return undefined;
  }

  const lyricCandidates = files.filter(
    (name) => name.startsWith(baseName) && name.toLowerCase().endsWith(".vtt"),
  );
  const selected = pickPreferredLyricsFile(lyricCandidates);
  if (!selected) return undefined;

  try {
    const content = readFileSync(path.join(dirName, selected), "utf8");
    const lines = parseVttToLyrics(content);
    return lines.length > 0 ? lines : undefined;
  } catch {
    return undefined;
  }
}

function isUnknownAlbumName(name: string | undefined): boolean {
  if (!name) return true;
  const normalized = name.trim().toLowerCase();
  return (
    normalized === "[unknown album]" ||
    normalized === "unknown album" ||
    normalized === "bilinmeyen album"
  );
}

function isCompleteAlbum(name: string | undefined, songs: RawSong[]): boolean {
  // Heuristic: hide singles/unknown buckets, show only multi-track proper albums.
  if (isUnknownAlbumName(name)) return false;
  return songs.length >= 5;
}

export const handleNavidromeLibrary: RequestHandler = async (req, res) => {
  const config = getNavidromeConfig();
  if (!config.ok) {
    res.status(500).json({ message: config.message });
    return;
  }

  const albumCount = clamp(toSafeNumber(req.query.albumCount as string | undefined, 14), 1, 30);

  try {
    const albumList = await fetchSubsonic<{ albumList2?: { album?: RawAlbum[] | RawAlbum } }>(
      config.baseUrl,
      config.username,
      config.password,
      "getAlbumList2.view",
      {
        type: "newest",
        size: String(albumCount),
      },
    );

    const albums = asArray(albumList.albumList2?.album);

    const albumDetails = await Promise.all(
      albums.map(async (album) => {
        const detail = await fetchSubsonic<{ album?: { song?: RawSong[] | RawSong } }>(
          config.baseUrl,
          config.username,
          config.password,
          "getAlbum.view",
          { id: album.id },
        );

        return {
          album,
          songs: asArray(detail.album?.song),
        };
      }),
    );

    const songsById = new Map<number, {
      id: number;
      title: string;
      artist: string;
      album: string;
      art: string;
      duration: number;
      streamUrl: string;
      lyrics?: string[];
    }>();

    const lyricsCache = new Map<string, string[] | undefined>();

    for (const { album, songs } of albumDetails) {
      for (const song of songs) {
        const id = hashToId(song.id);
        if (songsById.has(id)) continue;

        const cacheKey = song.path ?? song.id;
        if (!lyricsCache.has(cacheKey)) {
          lyricsCache.set(cacheKey, loadLyricsBySongPath(song.path));
        }

        songsById.set(id, {
          id,
          title: song.title ?? "Bilinmeyen Parca",
          artist: song.artist ?? album.artist ?? "Bilinmeyen Sanatci",
          album: song.album ?? album.name ?? "Bilinmeyen Album",
          art: coverArtUrl(config.baseUrl, config.username, config.password, song.coverArt, album.id),
          duration: song.duration ?? 0,
          streamUrl: streamUrl(config.baseUrl, config.username, config.password, song.id),
          lyrics: lyricsCache.get(cacheKey),
        });
      }
    }

    const uiAlbums = albumDetails
      .filter(({ album, songs }) => isCompleteAlbum(album.name, songs))
      .map(({ album }) => ({
        id: hashToId(album.id),
        title: album.name ?? "Bilinmeyen Album",
        artist: album.artist ?? "Bilinmeyen Sanatci",
        art: coverArtUrl(config.baseUrl, config.username, config.password, album.coverArt, album.id),
      }));

    const playlistsResponse = await fetchSubsonic<{ playlists?: { playlist?: RawPlaylist[] | RawPlaylist } }>(
      config.baseUrl,
      config.username,
      config.password,
      "getPlaylists.view",
      {},
    );

    const uiPlaylists = asArray(playlistsResponse.playlists?.playlist).map((playlist) => ({
      id: hashToId(playlist.id),
      title: playlist.name ?? "Calma Listesi",
      art: coverArtUrl(config.baseUrl, config.username, config.password, playlist.coverArt, playlist.id),
      songIds: [],
    }));

    const songs = Array.from(songsById.values());

    res.status(200).json({
      songs,
      albums: uiAlbums,
      playlists: uiPlaylists,
      recentlyPlayed: songs.slice(0, 5).map((song) => song.id),
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to load Navidrome data";
    res.status(500).json({ message });
  }
};
