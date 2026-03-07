import { Link } from "react-router-dom";
import AppShell from "@/components/AppShell";
import { useMusic } from "@/context/MusicContext";
import { useLibrary } from "@/context/LibraryContext";
import type { Song } from "@/data/music";

function MiniPlayerBar() {
  const { currentSong, isPlaying, togglePlay } = useMusic();
  if (!currentSong) return null;

  return (
    <Link
      to="/player"
      className="mx-3 mb-2 flex items-center gap-3 glass-card rounded-2xl px-3 py-2.5"
    >
      <img
        src={currentSong.art}
        alt={currentSong.title}
        className="w-10 h-10 rounded-lg object-cover flex-shrink-0"
      />
      <div className="flex-1 min-w-0">
        <p className="text-white text-sm font-semibold truncate">{currentSong.title}</p>
        <p className="text-white/60 text-xs truncate">{currentSong.artist}</p>
      </div>
      <button
        onClick={(e) => {
          e.preventDefault();
          togglePlay();
        }}
        className="text-white p-1"
      >
        {isPlaying ? (
          <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
            <path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z" />
          </svg>
        ) : (
          <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
            <path d="M8 5v14l11-7z" />
          </svg>
        )}
      </button>
    </Link>
  );
}

export default function Index() {
  const { play } = useMusic();
  const { songs, albums, playlists, recentlyPlayed } = useLibrary();

  const songById = new Map<number, Song>(songs.map((song) => [song.id, song]));
  const recentSongs = recentlyPlayed
    .map((id) => songById.get(id))
    .filter((song): song is Song => Boolean(song));
  const listSongs = recentSongs.length > 0 ? recentSongs : songs.slice(0, 5);

  return (
    <AppShell gradient="music">
      <div className="flex flex-col h-full overflow-hidden">
        {/* Scrollable content */}
        <div className="flex-1 overflow-y-auto scrollbar-hide pb-2">
          {/* Header */}
          <div className="px-5 pt-4 pb-2">
            <h1 className="penpot-main-title">Ana Sayfa</h1>
            <div className="mt-3 penpot-section-divider" />
          </div>

          {/* Albums Row */}
          <div className="px-5 mt-4">
            <h2 className="text-white text-base font-semibold mb-3">Albüm ve Parçalarım</h2>
            <div className="flex gap-4 overflow-x-auto scrollbar-hide pb-1">
              {albums.map((album) => (
                <div key={album.id} className="flex flex-col items-center flex-shrink-0">
                  <div className="w-28 h-28 penpot-cover">
                    <img
                      src={album.art}
                      alt={album.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <p className="text-white text-xs font-medium mt-1.5 text-center w-28 truncate">
                    {album.title}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="mx-5 mt-4 penpot-section-divider" />

          {/* Recently Played */}
          <div className="px-5 mt-6">
            <h2 className="text-white text-base font-semibold mb-3">Son Çalınanlar</h2>
            <div className="flex flex-col gap-0.5">
              {listSongs.map((song) => (
                <button
                  key={song.id}
                  onClick={() => play(song.id)}
                  className="flex items-center gap-3 py-2.5 hover:bg-white/5 rounded-lg px-1 transition-colors w-full text-left"
                >
                  <img
                    src={song.art}
                    alt={song.title}
                    className="w-11 h-11 rounded-md object-cover flex-shrink-0"
                  />
                  <span className="text-white text-sm font-semibold">{song.title}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="mx-5 mt-4 penpot-section-divider" />

          {/* Playlists */}
          <div className="px-5 mt-6 mb-4">
            <h2 className="penpot-list-title mb-3">Listelerim</h2>
            <div className="flex gap-4 overflow-x-auto scrollbar-hide pb-1">
              {playlists.map((playlist) => (
                <div key={playlist.id} className="flex-shrink-0">
                  <div className="w-28 h-28 penpot-cover">
                    <img
                      src={playlist.art}
                      alt={playlist.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Mini Player */}
        <MiniPlayerBar />
      </div>
    </AppShell>
  );
}
