import { createHash, randomBytes, randomUUID } from "crypto";
import { mkdirSync, readdirSync } from "fs";
import path from "path";
import { spawn } from "child_process";
import type { RequestHandler } from "express";

type DownloadStatus = "queued" | "downloading" | "completed" | "failed";

type DownloadJob = {
  id: string;
  kind?: "track" | "album";
  status: DownloadStatus;
  sourceUrl: string;
  videoId?: string;
  startedAt: string;
  updatedAt: string;
  outputPath?: string;
  error?: string;
};

type YouTubeSearchItem = {
  id: string;
  title: string;
  channel: string;
  duration?: number;
  url: string;
  thumbnail: string;
};

type YouTubeAlbumInfo = {
  id: string;
  title: string;
  channel: string;
  trackCount: number;
  url: string;
  thumbnail: string;
};

const MAX_QUERY_LENGTH = 120;
const SEARCH_LIMIT = 15;
const jobs = new Map<string, DownloadJob>();
const SUBSONIC_VERSION = "1.16.1";
const SUBSONIC_CLIENT = "muzik-mobile-ui";

function getNavidromeConfig() {
  const baseUrl = (process.env.NAVIDROME_URL ?? "http://localhost:4533").replace(/\/$/, "");
  const username = process.env.NAVIDROME_USER;
  const password = process.env.NAVIDROME_PASSWORD;

  if (!username || !password) {
    return null;
  }

  return { baseUrl, username, password };
}

function getNavidromeAuthParams(username: string, password: string) {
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

async function triggerNavidromeScan() {
  const config = getNavidromeConfig();
  if (!config) return;

  const query = new URLSearchParams(getNavidromeAuthParams(config.username, config.password));
  const url = `${config.baseUrl}/rest/startScan.view?${query.toString()}`;

  try {
    await fetch(url);
  } catch {
    // Download succeeds even if scan trigger fails; periodic scanner will eventually pick files.
  }
}

function getYtDlpBin() {
  return process.env.YTDLP_BIN?.trim() || "yt-dlp";
}

function getOutputDir() {
  const configured = process.env.YTDLP_OUTPUT_DIR?.trim();
  const outputDir = configured
    ? path.resolve(process.cwd(), configured)
    : path.resolve(process.cwd(), "..", "Muzikler");

  mkdirSync(outputDir, { recursive: true });
  return outputDir;
}

function getArchivePath() {
  return path.join(getOutputDir(), ".yt-dlp-archive.txt");
}

function getLyricsLangs() {
  return process.env.YTDLP_LYRICS_LANGS?.trim() || "tr.*,en.*,en";
}

function runYtDlp(args: string[]): Promise<string> {
  return new Promise((resolve, reject) => {
    const child = spawn(getYtDlpBin(), args, {
      shell: false,
      windowsHide: true,
    });

    let stdout = "";
    let stderr = "";

    child.stdout.on("data", (chunk: Buffer) => {
      stdout += chunk.toString("utf8");
    });

    child.stderr.on("data", (chunk: Buffer) => {
      stderr += chunk.toString("utf8");
    });

    child.on("error", (error) => {
      if ((error as NodeJS.ErrnoException).code === "ENOENT") {
        reject(new Error("yt-dlp executable not found. Install yt-dlp or set YTDLP_BIN."));
        return;
      }
      reject(error);
    });

    child.on("close", (code) => {
      if (code === 0) {
        resolve(stdout);
        return;
      }
      reject(new Error(stderr.trim() || `yt-dlp exited with code ${code}`));
    });
  });
}

function normalizeDuration(value: unknown): number | undefined {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string") {
    const parsed = Number.parseInt(value, 10);
    if (!Number.isNaN(parsed)) return parsed;
  }
  return undefined;
}

function toVideoUrl(id: string) {
  return `https://www.youtube.com/watch?v=${id}`;
}

function parseSearchResult(rawJson: string): YouTubeSearchItem[] {
  const payload = JSON.parse(rawJson) as {
    entries?: Array<{
      id?: string;
      title?: string;
      uploader?: string;
      channel?: string;
      duration?: number | string;
      webpage_url?: string;
      thumbnails?: Array<{ url?: string }>;
    }>;
  };

  return (payload.entries ?? [])
    .filter((entry) => Boolean(entry.id) && String(entry.id).length === 11)
    .map((entry) => {
      const id = entry.id as string;
      const thumbnail =
        entry.thumbnails?.find((thumb) => Boolean(thumb.url))?.url ||
        `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;

      return {
        id,
        title: entry.title || "Baslik yok",
        channel: entry.channel || entry.uploader || "Bilinmeyen kanal",
        duration: normalizeDuration(entry.duration),
        url: entry.webpage_url || toVideoUrl(id),
        thumbnail,
      };
    });
}

function touchJob(job: DownloadJob, patch: Partial<DownloadJob>) {
  const updated: DownloadJob = {
    ...job,
    ...patch,
    updatedAt: new Date().toISOString(),
  };
  jobs.set(job.id, updated);
  return updated;
}

async function runDownloadJob(jobId: string, videoUrl: string) {
  const existing = jobs.get(jobId);
  if (!existing) return;

  touchJob(existing, { status: "downloading" });

  try {
    const outputDir = getOutputDir();
    const archivePath = getArchivePath();
    const trackOutputTemplate = path.join(outputDir, "%(title).180B [%(id)s].%(ext)s");
    const albumOutputTemplate = path.join(
      outputDir,
      "%(playlist_title,album).180B",
      "%(playlist_index,track_number,autonumber)02d - %(title).180B [%(id)s].%(ext)s",
    );

    const isAlbum = existing.kind === "album";

    await runYtDlp([
      videoUrl,
      ...(isAlbum ? [] : ["--no-playlist"]),
      "-x",
      "--audio-format",
      "mp3",
      "--audio-quality",
      "0",
      "--embed-thumbnail",
      "--add-metadata",
      // Try to fetch lyrics as subtitle sidecar files when available.
      "--write-subs",
      "--write-auto-subs",
      "--sub-langs",
      getLyricsLangs(),
      "--sub-format",
      "vtt",
      "--download-archive",
      archivePath,
      "-o",
      isAlbum ? albumOutputTemplate : trackOutputTemplate,
    ]);

    touchJob(existing, {
      status: "completed",
      outputPath: outputDir,
    });

    void triggerNavidromeScan();
  } catch (error) {
    const message = error instanceof Error ? error.message : "Download failed";
    touchJob(existing, {
      status: "failed",
      error: message,
    });
  }
}

function normalizeVideoUrl(input: string): string {
  const value = input.trim();
  if (value.startsWith("http://") || value.startsWith("https://")) {
    return value;
  }
  return toVideoUrl(value);
}

function extractVideoIdFromUrl(value: string): string | null {
  const direct = value.match(/^[A-Za-z0-9_-]{11}$/);
  if (direct) return value;

  try {
    const url = new URL(value);
    if (url.hostname.includes("youtu.be")) {
      const id = url.pathname.replace(/^\//, "");
      return id.match(/^[A-Za-z0-9_-]{11}$/) ? id : null;
    }

    const v = url.searchParams.get("v");
    if (v && v.match(/^[A-Za-z0-9_-]{11}$/)) return v;
  } catch {
    return null;
  }

  return null;
}

async function resolveVideoId(source: string): Promise<string> {
  const parsed = extractVideoIdFromUrl(source.trim());
  if (parsed) return parsed;

  const raw = await runYtDlp([
    normalizeVideoUrl(source),
    "--print",
    "id",
    "--skip-download",
    "--no-playlist",
    "--no-warnings",
  ]);

  const id = raw.trim().split(/\r?\n/)[0]?.trim();
  if (!id || !id.match(/^[A-Za-z0-9_-]{11}$/)) {
    throw new Error("Could not resolve YouTube video ID");
  }

  return id;
}

function isVideoAlreadyDownloaded(videoId: string): boolean {
  const outputDir = getOutputDir();
  const marker = `[${videoId}]`;

  return readdirSync(outputDir).some((name) => name.includes(marker));
}

function hasActiveJobForVideo(videoId: string): boolean {
  for (const job of jobs.values()) {
    if (job.videoId !== videoId) continue;
    if (job.status === "queued" || job.status === "downloading") return true;
  }
  return false;
}

function hasActiveAlbumJob(sourceUrl: string): boolean {
  for (const job of jobs.values()) {
    if (job.kind !== "album") continue;
    if (job.sourceUrl !== sourceUrl) continue;
    if (job.status === "queued" || job.status === "downloading") return true;
  }
  return false;
}

function parseAlbumInfo(rawJson: string): YouTubeAlbumInfo {
  const payload = JSON.parse(rawJson) as {
    id?: string;
    title?: string;
    uploader?: string;
    channel?: string;
    webpage_url?: string;
    entries?: Array<{ id?: string }>;
    thumbnails?: Array<{ url?: string }>;
  };

  const trackCount = (payload.entries ?? []).filter((entry) => Boolean(entry.id)).length;
  const thumbnail =
    payload.thumbnails?.find((thumb) => Boolean(thumb.url))?.url ||
    "https://i.ytimg.com/vi/default/hqdefault.jpg";

  return {
    id: payload.id || "unknown",
    title: payload.title || "Album",
    channel: payload.channel || payload.uploader || "Bilinmeyen kanal",
    trackCount,
    url: payload.webpage_url || "",
    thumbnail,
  };
}

export const handleYouTubeSearch: RequestHandler = async (req, res) => {
  const query = (req.query.q as string | undefined)?.trim();

  if (!query) {
    res.status(400).json({ message: "Search query is required" });
    return;
  }

  if (query.length > MAX_QUERY_LENGTH) {
    res.status(400).json({ message: "Search query is too long" });
    return;
  }

  try {
    const raw = await runYtDlp([
      `ytsearch${SEARCH_LIMIT}:${query}`,
      "--dump-single-json",
      "--flat-playlist",
      "--skip-download",
      "--no-warnings",
    ]);

    const items = parseSearchResult(raw);
    res.status(200).json({ items });
  } catch (error) {
    const message = error instanceof Error ? error.message : "YouTube search failed";
    res.status(500).json({ message });
  }
};

export const handleYouTubeDownload: RequestHandler = async (req, res) => {
  const source = (req.body?.url as string | undefined) ?? (req.body?.videoId as string | undefined);

  if (!source || typeof source !== "string") {
    res.status(400).json({ message: "url or videoId is required" });
    return;
  }

  try {
    const videoId = await resolveVideoId(source);
    const videoUrl = toVideoUrl(videoId);

    if (isVideoAlreadyDownloaded(videoId)) {
      res.status(409).json({ message: "Bu parca zaten kutuphanede mevcut" });
      return;
    }

    if (hasActiveJobForVideo(videoId)) {
      res.status(409).json({ message: "Bu parca icin indirme zaten devam ediyor" });
      return;
    }

    const jobId = randomUUID();
    const now = new Date().toISOString();

    const job: DownloadJob = {
      id: jobId,
      kind: "track",
      status: "queued",
      sourceUrl: videoUrl,
      videoId,
      startedAt: now,
      updatedAt: now,
    };

    jobs.set(jobId, job);
    void runDownloadJob(jobId, videoUrl);

    res.status(202).json({ jobId, status: job.status });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Indirme baslatilamadi";
    res.status(500).json({ message });
  }
};

export const handleYouTubeAlbumInfo: RequestHandler = async (req, res) => {
  const albumUrl = (req.query.url as string | undefined)?.trim();

  if (!albumUrl) {
    res.status(400).json({ message: "Album URL is required" });
    return;
  }

  try {
    const raw = await runYtDlp([
      albumUrl,
      "--dump-single-json",
      "--flat-playlist",
      "--skip-download",
      "--no-warnings",
    ]);

    const info = parseAlbumInfo(raw);
    if (info.trackCount < 2) {
      res.status(400).json({ message: "Bu baglanti album/playlist gibi gorunmuyor" });
      return;
    }

    res.status(200).json({ info });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Album bilgisi alinamadi";
    res.status(500).json({ message });
  }
};

export const handleYouTubeAlbumDownload: RequestHandler = async (req, res) => {
  const albumUrl = (req.body?.url as string | undefined)?.trim();

  if (!albumUrl) {
    res.status(400).json({ message: "Album URL is required" });
    return;
  }

  if (hasActiveAlbumJob(albumUrl)) {
    res.status(409).json({ message: "Bu album icin indirme zaten devam ediyor" });
    return;
  }

  const jobId = randomUUID();
  const now = new Date().toISOString();

  const job: DownloadJob = {
    id: jobId,
    kind: "album",
    status: "queued",
    sourceUrl: albumUrl,
    startedAt: now,
    updatedAt: now,
  };

  jobs.set(jobId, job);
  void runDownloadJob(jobId, albumUrl);

  res.status(202).json({ jobId, status: job.status });
};

export const handleYouTubeDownloadStatus: RequestHandler = (req, res) => {
  const param = req.params.jobId;
  const jobId = Array.isArray(param) ? param[0] : param;

  if (!jobId) {
    res.status(400).json({ message: "jobId is required" });
    return;
  }

  const job = jobs.get(jobId);

  if (!job) {
    res.status(404).json({ message: "Download job not found" });
    return;
  }

  res.status(200).json(job);
};
