import { useState } from "react";
import { Link } from "react-router-dom";
import { useMusic } from "@/context/MusicContext";
import { formatTime } from "@/data/music";

function ProgressBar() {
  const { currentTime, duration, seek } = useMusic();
  const progress = duration > 0 ? (currentTime / duration) * 100 : 0;

  const handleClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const ratio = x / rect.width;
    seek(ratio * duration);
  };

  return (
    <div className="w-full px-1">
      <div
        className="w-full h-1 bg-white/20 rounded-full cursor-pointer relative"
        onClick={handleClick}
      >
        <div
          className="h-full bg-white rounded-full relative"
          style={{ width: `${progress}%` }}
        >
          <div className="absolute right-0 top-1/2 -translate-y-1/2 w-3 h-3 bg-white rounded-full -translate-x-1/2 shadow-md" />
        </div>
      </div>
      <div className="flex justify-between mt-1.5">
        <span className="text-white/50 text-xs">{formatTime(currentTime)}</span>
        <span className="text-white/50 text-xs">{formatTime(duration)}</span>
      </div>
    </div>
  );
}

function Controls() {
  const { isPlaying, togglePlay, next, prev } = useMusic();

  return (
    <div className="flex items-center justify-center gap-10">
      {/* Skip Back */}
      <button onClick={prev} className="text-white/80 hover:text-white transition-colors">
        <svg width="32" height="32" viewBox="0 0 24 24" fill="currentColor">
          <path d="M6 6h2v12H6zm3.5 6l8.5 6V6z" />
        </svg>
      </button>

      {/* Play / Pause */}
      <button
        onClick={togglePlay}
        className="text-white hover:scale-105 active:scale-95 transition-transform"
      >
        {isPlaying ? (
          <svg width="52" height="52" viewBox="0 0 24 24" fill="currentColor">
            <path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z" />
          </svg>
        ) : (
          <svg width="52" height="52" viewBox="0 0 24 24" fill="currentColor">
            <path d="M8 5v14l11-7z" />
          </svg>
        )}
      </button>

      {/* Skip Forward */}
      <button onClick={next} className="text-white/80 hover:text-white transition-colors">
        <svg width="32" height="32" viewBox="0 0 24 24" fill="currentColor">
          <path d="M16 6h2v12h-2zm-1.5 6L6 18V6l8.5 6z" />
        </svg>
      </button>
    </div>
  );
}

function NowPlayingView() {
  const { currentSong, isPlaying } = useMusic();
  if (!currentSong) return null;

  return (
    <div className="flex flex-col items-center flex-1 px-8 pt-6 pb-4">
      {/* Album Art */}
      <div
        className={`w-64 h-64 rounded-full overflow-hidden shadow-2xl mb-8 flex-shrink-0 record-spin ${
          isPlaying ? "record-spin-playing" : "record-spin-paused"
        }`}
      >
        <img
          src={currentSong.art}
          alt={currentSong.title}
          className="w-full h-full object-cover"
        />
      </div>

      {/* Song Info */}
      <div className="text-center mb-6 w-full">
        <p className="text-white/70 text-sm mb-1">{currentSong.artist}</p>
        <h2 className="text-white text-3xl font-bold">{currentSong.title}</h2>
      </div>

      {/* Progress */}
      <div className="w-full mb-6">
        <ProgressBar />
      </div>

      {/* Controls */}
      <Controls />
    </div>
  );
}

function LyricsView() {
  const { currentSong, currentTime, duration } = useMusic();
  if (!currentSong) return null;

  const lyrics = currentSong.lyrics ?? [];
  const progress = duration > 0 ? currentTime / duration : 0;
  const activeLine = Math.floor(progress * lyrics.length);

  return (
    <div className="flex flex-col flex-1 overflow-hidden">
      {/* Mini player bar (Capsule style) */}
      <div className="flex items-center gap-3 mx-8 mt-4 mb-6 bg-white/10 backdrop-blur-md rounded-full px-4 py-2 flex-shrink-0 border border-white/5 shadow-xl">
        <img
          src={currentSong.art}
          alt={currentSong.title}
          className="w-10 h-10 rounded-lg object-cover flex-shrink-0"
        />
        <div className="flex-1 min-w-0">
          <p className="text-white text-base font-bold truncate leading-tight">{currentSong.title}</p>
          <p className="text-white/60 text-xs truncate">{currentSong.artist}</p>
        </div>
      </div>

      {/* Lyrics */}
      <div className="flex-1 overflow-y-auto scrollbar-hide px-4 py-2">
        <div className="flex flex-col items-center gap-2 pb-8">
          {lyrics.length > 0 ? (
            lyrics.map((line, i) => {
              const isActive = i === activeLine;
              const isNear = Math.abs(i - activeLine) <= 1;
              return (
                <p
                  key={i}
                  className={`text-center transition-all duration-300 ${
                    isActive
                      ? "text-white text-2xl font-bold"
                      : isNear
                      ? "text-white/70 text-xl font-semibold"
                      : "text-white/40 text-lg font-medium"
                  }`}
                >
                  {line}
                </p>
              );
            })
          ) : (
            <p className="text-white/40 text-lg text-center mt-16">
              Bu şarkı için söz bulunamadı
            </p>
          )}
        </div>
      </div>

      {/* Controls at bottom */}
      <div className="flex-shrink-0 px-6 pb-4">
        <div className="mb-4">
          <ProgressBar />
        </div>
        <Controls />
      </div>
    </div>
  );
}

export default function Player() {
  const [view, setView] = useState<"player" | "lyrics">("player");
  const { currentSong } = useMusic();

  return (
    <div className="flex items-center justify-center min-h-screen bg-black">
      <div className="relative w-full max-w-[390px] min-h-screen sm:min-h-0 sm:h-[844px] sm:rounded-[44px] sm:overflow-hidden sm:shadow-2xl flex flex-col">
        {/* Background */}
        <div className="absolute inset-0 music-gradient" />

        {/* Back button */}
        <div className="relative z-10 px-5 pb-1 flex-shrink-0">
          <Link to="/" className="text-white/70 hover:text-white transition-colors inline-flex items-center gap-1">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
              <path d="M15.41 16.59L10.83 12l4.58-4.59L14 6l-6 6 6 6 1.41-1.41z" />
            </svg>
            <span className="text-sm">Geri</span>
          </Link>
        </div>

        {/* Main content */}
        <div className="relative z-10 flex-1 flex flex-col overflow-hidden">
          {view === "player" ? <NowPlayingView /> : <LyricsView />}
        </div>

        {/* Bottom tabs */}
        <div className="relative z-10 flex items-center justify-around px-10 py-4 flex-shrink-0">
          <button
            onClick={() => setView("lyrics")}
            className={`p-2 transition-colors ${view === "lyrics" ? "text-white" : "text-white/40"}`}
            title="Sözler"
          >
            {/* Speech bubble / lyrics icon */}
            <svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor">
              <path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm0 14H5.17L4 17.17V4h16v12zM7 9h2v2H7zm4 0h2v2h-2zm4 0h2v2h-2z" />
            </svg>
          </button>
          <button
            onClick={() => setView("player")}
            className={`p-2 transition-colors ${view === "player" ? "text-white" : "text-white/40"}`}
            title="Oynatıcı"
          >
            {/* Queue / list icon */}
            <svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor">
              <path d="M3 13h2v-2H3v2zm0 4h2v-2H3v2zm0-8h2V7H3v2zm4 4h14v-2H7v2zm0 4h14v-2H7v2zM7 7v2h14V7H7z" />
            </svg>
          </button>
        </div>

      </div>
    </div>
  );
}
