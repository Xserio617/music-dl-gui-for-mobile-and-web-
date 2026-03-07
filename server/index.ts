import "dotenv/config";
import express from "express";
import cors from "cors";
import { handleDemo } from "./routes/demo";
import { handleNavidromeCover, handleNavidromeLibrary, handleNavidromeStream } from "./routes/navidrome";
import {
  handleYouTubeAlbumDownload,
  handleYouTubeAlbumInfo,
  handleYouTubeDownload,
  handleYouTubeDownloadStatus,
  handleYouTubeSearch,
} from "./routes/youtube";

export function createServer() {
  const app = express();

  // Middleware
  app.use(cors());
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // Example API routes
  app.get("/api/ping", (_req, res) => {
    const ping = process.env.PING_MESSAGE ?? "ping";
    res.json({ message: ping });
  });

  app.get("/api/demo", handleDemo);
  app.get("/api/navidrome/library", handleNavidromeLibrary);
  app.get("/api/navidrome/cover", handleNavidromeCover);
  app.get("/api/navidrome/stream", handleNavidromeStream);
  app.get("/api/youtube/search", handleYouTubeSearch);
  app.get("/api/youtube/album-info", handleYouTubeAlbumInfo);
  app.post("/api/youtube/download", handleYouTubeDownload);
  app.post("/api/youtube/download-album", handleYouTubeAlbumDownload);
  app.get("/api/youtube/download/:jobId", handleYouTubeDownloadStatus);

  return app;
}
