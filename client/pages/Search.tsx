import { useEffect, useMemo, useState } from "react";
import AppShell from "@/components/AppShell";
import NowPlayingCapsule from "@/components/NowPlayingCapsule";
import { useLibrary } from "@/context/LibraryContext";
import { useMusic } from "@/context/MusicContext";
import {
  getDownloadStatus,
  getYouTubeAlbumInfo,
  searchYouTube,
  startYouTubeAlbumDownload,
  startYouTubeDownload,
  type YouTubeAlbumInfo,
  type YouTubeSearchItem,
} from "@/lib/youtubeApi";

function formatDuration(seconds?: number): string {
  if (!seconds || seconds <= 0) return "--:--";
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60)
    .toString()
    .padStart(2, "0");
  return `${m}:${s}`;
}

export default function Search() {
  const { play } = useMusic();
  const { songs, refresh } = useLibrary();
  const [query, setQuery] = useState("");
  const [activeTab, setActiveTab] = useState<"archive" | "library">("library");
  const [youtubeItems, setYoutubeItems] = useState<YouTubeSearchItem[]>([]);
  const [youtubeLoading, setYoutubeLoading] = useState(false);
  const [youtubeError, setYoutubeError] = useState<string | null>(null);
  const [downloadStateById, setDownloadStateById] = useState<Record<string, string>>({});
  const [albumUrl, setAlbumUrl] = useState("");
  const [albumInfo, setAlbumInfo] = useState<YouTubeAlbumInfo | null>(null);
  const [albumInfoLoading, setAlbumInfoLoading] = useState(false);
  const [albumMessage, setAlbumMessage] = useState<string | null>(null);
  const [albumDownloadStatus, setAlbumDownloadStatus] = useState<string | null>(null);

  const filteredSongs = useMemo(() => songs.filter(
    (s) =>
      s.title.toLowerCase().includes(query.toLowerCase()) ||
      s.artist.toLowerCase().includes(query.toLowerCase())
  ), [songs, query]);

  useEffect(() => {
    if (activeTab !== "archive") return;

    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setYoutubeItems([]);
      setYoutubeError(null);
      return;
    }

    const timeout = setTimeout(async () => {
      setYoutubeLoading(true);
      setYoutubeError(null);

      try {
        const items = await searchYouTube(trimmed);
        setYoutubeItems(items);
      } catch (error) {
        const message = error instanceof Error ? error.message : "YouTube aramasi basarisiz";
        setYoutubeError(message);
      } finally {
        setYoutubeLoading(false);
      }
    }, 350);

    return () => clearTimeout(timeout);
  }, [activeTab, query]);

  async function handleDownload(item: YouTubeSearchItem) {
    setDownloadStateById((prev) => ({ ...prev, [item.id]: "Baslatiliyor..." }));

    try {
      const { jobId } = await startYouTubeDownload(item.id);
      await pollDownloadJob(jobId, (text) => {
        setDownloadStateById((prev) => ({ ...prev, [item.id]: text }));
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Indirme baslatilamadi";
      setDownloadStateById((prev) => ({ ...prev, [item.id]: message }));
    }
  }

  async function pollDownloadJob(jobId: string, onStatus: (text: string) => void) {
    let attempts = 0;
    while (attempts < 360) {
      attempts += 1;
      await new Promise((resolve) => setTimeout(resolve, 1000));
      const status = await getDownloadStatus(jobId);

      if (status.status === "queued") {
        onStatus("Sirada");
        continue;
      }
      if (status.status === "downloading") {
        onStatus("Indiriliyor");
        continue;
      }
      if (status.status === "completed") {
        onStatus("Kutuphane eklendi");
        await refresh();
        return;
      }
      if (status.status === "failed") {
        onStatus(status.error || "Indirme basarisiz");
        return;
      }
    }

    onStatus("Sure asimi. Sonucu tekrar kontrol et");
  }

  async function handleAlbumInfo() {
    const trimmed = albumUrl.trim();
    if (!trimmed) {
      setAlbumMessage("Album linki girin");
      return;
    }

    setAlbumInfoLoading(true);
    setAlbumMessage(null);
    setAlbumInfo(null);

    try {
      const info = await getYouTubeAlbumInfo(trimmed);
      setAlbumInfo(info);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Album bilgisi alinamadi";
      setAlbumMessage(message);
    } finally {
      setAlbumInfoLoading(false);
    }
  }

  async function handleAlbumDownload() {
    const trimmed = albumUrl.trim();
    if (!trimmed) {
      setAlbumMessage("Album linki girin");
      return;
    }

    setAlbumDownloadStatus("Baslatiliyor...");
    setAlbumMessage(null);

    try {
      const { jobId } = await startYouTubeAlbumDownload(trimmed);
      await pollDownloadJob(jobId, setAlbumDownloadStatus);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Album indirilemedi";
      setAlbumDownloadStatus(message);
    }
  }

  return (
    <AppShell gradient="search">
      <div className="flex flex-col h-full overflow-hidden">
        {/* Search bar area */}
        <div className="px-5 pt-8 flex flex-col items-center">
          <div className="relative w-full max-w-xs mb-6">
            <input
              type="text"
              placeholder={
                activeTab === "archive"
                  ? "YouTube'da şarkı aratın..."
                  : "Sanatçı veya şarkı aratın..."
              }
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full h-14 rounded-full pl-7 pr-14 text-[#fb6e70] placeholder-[#fb6e70]/95 text-base font-semibold focus:outline-none transition-all border border-white/40 shadow-[0_6px_14px_rgba(0,0,0,0.35)] bg-[#d2d2d2]"
            />
            <div className="absolute right-4 top-1/2 -translate-y-1/2 text-[#fb6e70]">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                <path
                  d="M19.6 21L13.3 14.7C12.8 15.1 12.225 15.4167 11.575 15.65C10.925 15.8833 10.2333 16 9.5 16C7.68333 16 6.14583 15.3708 4.8875 14.1125C3.62917 12.8542 3 11.3167 3 9.5C3 7.68333 3.62917 6.14583 4.8875 4.8875C6.14583 3.62917 7.68333 3 9.5 3C11.3167 3 12.8542 3.62917 14.1125 4.8875C15.3708 6.14583 16 7.68333 16 9.5C16 10.2333 15.8833 10.925 15.65 11.575C15.4167 12.225 15.1 12.8 14.7 13.3L21 19.6L19.6 21ZM9.5 14C10.75 14 11.8125 13.5625 12.6875 12.6875C13.5625 11.8125 14 10.75 14 9.5C14 8.25 13.5625 7.1875 12.6875 6.3125C11.8125 5.4375 10.75 5 9.5 5C8.25 5 7.1875 5.4375 6.3125 6.3125C5.4375 7.1875 5 8.25 5 9.5C5 10.75 5.4375 11.8125 6.3125 12.6875C7.1875 13.5625 8.25 14 9.5 14Z"
                  fill="currentColor"
                />
              </svg>
            </div>
          </div>

          {/* Tabs */}
          <div className="flex justify-around w-full max-w-xs mb-8">
            <button
              onClick={() => setActiveTab("archive")}
              className={`flex flex-col items-center gap-2 pb-1 transition-all ${
                activeTab === "archive" ? "text-white" : "text-white/40"
              }`}
            >
              <span className="text-base font-semibold">YouTube'dan</span>
              {activeTab === "archive" && (
                <div className="w-full h-0.5 bg-white/40" />
              )}
            </button>
            <button
              onClick={() => setActiveTab("library")}
              className={`flex flex-col items-center gap-2 pb-1 transition-all ${
                activeTab === "library" ? "text-white" : "text-white/40"
              }`}
            >
              <span className="text-base font-semibold">Kütüphanenizden</span>
              {activeTab === "library" && (
                <div className="w-full h-0.5 bg-white/40" />
              )}
            </button>
          </div>
        </div>

        {/* Results List */}
        <div className="flex-1 overflow-y-auto scrollbar-hide px-5 pb-4">
          {activeTab === "library" ? (
            <div className="flex flex-col gap-6">
              {filteredSongs.map((song) => (
                <button
                  key={song.id}
                  onClick={() => play(song.id)}
                  className="flex items-center gap-4 text-left group"
                >
                  <img
                    src={song.art}
                    alt={song.title}
                    className="w-16 h-16 rounded-md object-cover flex-shrink-0"
                  />
                  <div className="flex flex-col min-w-0">
                    <span className="text-white text-base font-semibold truncate max-w-[200px] group-hover:text-[#D24C4D] transition-colors">
                      {song.title}
                    </span>
                    <span className="text-white/50 text-xs font-medium truncate">
                      {song.artist}
                    </span>
                  </div>
                </button>
              ))}

              {filteredSongs.length === 0 && (
                <div className="text-center text-white/40 mt-12">
                  Şarkı veya sanatçı bulunamadı
                </div>
              )}
            </div>
          ) : (
            <div className="flex flex-col gap-4">
              <div className="bg-white/5 rounded-xl border border-white/10 p-3">
                <p className="text-white text-sm font-semibold">YouTube Music Album Linki</p>
                <p className="text-white/55 text-xs mt-1">
                  Album veya playlist linkini yapistirip tek tusla tum albumu indirebilirsin.
                </p>
                <input
                  value={albumUrl}
                  onChange={(e) => setAlbumUrl(e.target.value)}
                  placeholder="https://music.youtube.com/playlist?list=..."
                  className="mt-3 w-full h-10 bg-white/10 rounded-lg px-3 text-sm text-white placeholder-white/40 focus:outline-none focus:ring-1 focus:ring-white/20"
                />
                <div className="mt-2 flex gap-2">
                  <button
                    onClick={handleAlbumInfo}
                    disabled={albumInfoLoading}
                    className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-white/15 hover:bg-white/25 disabled:opacity-40 transition-colors"
                  >
                    Album Bilgisi
                  </button>
                  <button
                    onClick={handleAlbumDownload}
                    className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-white/15 hover:bg-white/25 transition-colors"
                  >
                    Albümü İndir
                  </button>
                </div>

                {albumInfo && (
                  <div className="mt-3 flex items-center gap-2 bg-white/5 border border-white/10 rounded-lg p-2">
                    <img src={albumInfo.thumbnail} alt={albumInfo.title} className="w-12 h-12 rounded object-cover" />
                    <div className="min-w-0">
                      <p className="text-white text-sm font-semibold truncate">{albumInfo.title}</p>
                      <p className="text-white/60 text-xs truncate">{albumInfo.channel}</p>
                      <p className="text-white/45 text-[11px]">{albumInfo.trackCount} parca</p>
                    </div>
                  </div>
                )}

                {albumMessage && <p className="mt-2 text-xs text-[#ffb4b4]">{albumMessage}</p>}
                {albumDownloadStatus && <p className="mt-2 text-xs text-[#ffd6d6]">{albumDownloadStatus}</p>}
              </div>

              {youtubeLoading && (
                <div className="text-center text-white/60 mt-8">YouTube aranıyor...</div>
              )}

              {youtubeError && (
                <div className="text-center text-[#ffb4b4] mt-8">{youtubeError}</div>
              )}

              {!youtubeLoading && !youtubeError && youtubeItems.map((item) => {
                const statusText = downloadStateById[item.id];
                const busy = statusText === "Sirada" || statusText === "Indiriliyor" || statusText === "Baslatiliyor...";

                return (
                  <div
                    key={item.id}
                    className="flex items-center gap-3 bg-white/5 rounded-xl p-2.5 border border-white/10"
                  >
                    <img
                      src={item.thumbnail}
                      alt={item.title}
                      className="w-16 h-16 rounded-md object-cover flex-shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-white text-sm font-semibold truncate">{item.title}</p>
                      <p className="text-white/60 text-xs truncate">{item.channel}</p>
                      <p className="text-white/45 text-[11px] mt-0.5">{formatDuration(item.duration)}</p>
                      {statusText && (
                        <p className="text-[11px] mt-1 text-[#ffd6d6] truncate">{statusText}</p>
                      )}
                    </div>
                    <button
                      onClick={() => handleDownload(item)}
                      disabled={busy}
                      className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-white/15 hover:bg-white/25 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                    >
                      İndir
                    </button>
                  </div>
                );
              })}

              {!youtubeLoading && !youtubeError && youtubeItems.length === 0 && query.trim().length >= 2 && (
                <div className="text-center text-white/40 mt-12">YouTube sonucu bulunamadı</div>
              )}

              {query.trim().length < 2 && !youtubeLoading && (
                <div className="text-center text-white/40 mt-12">YouTube için en az 2 karakter girin</div>
              )}
            </div>
          )}
        </div>

        <NowPlayingCapsule />
      </div>
    </AppShell>
  );
}
