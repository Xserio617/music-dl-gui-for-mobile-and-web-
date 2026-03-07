import { Link } from "react-router-dom";
import { useMusic } from "@/context/MusicContext";

export default function NowPlayingCapsule() {
  const { currentSong, isPlaying } = useMusic();
  if (!currentSong) return null;

  return (
    <Link
      to="/player"
      className="mx-5 mb-3 flex items-center gap-3 bg-white/10 backdrop-blur-md rounded-full px-4 py-2.5 border border-white/5 shadow-xl hover:bg-white/15 transition-colors"
    >
      <img
        src={currentSong.art}
        alt={currentSong.title}
        className={`w-10 h-10 rounded-full object-cover flex-shrink-0 record-spin ${
          isPlaying ? "record-spin-playing" : "record-spin-paused"
        }`}
      />
      <div className="flex-1 min-w-0">
        <p className="text-white text-base font-bold truncate leading-tight">{currentSong.title}</p>
        <p className="text-white/60 text-xs truncate">{currentSong.artist}</p>
      </div>
    </Link>
  );
}
