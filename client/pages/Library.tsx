import AppShell from "@/components/AppShell";
import { useLibrary } from "@/context/LibraryContext";
import { useMusic } from "@/context/MusicContext";

export default function Library() {
  const { play } = useMusic();
  const { songs, albums, playlists } = useLibrary();

  const librarySongs = songs.slice(0, 8);

  return (
    <AppShell gradient="music">
      <div className="flex flex-col h-full overflow-hidden">
        {/* Scrollable content */}
        <div className="flex-1 overflow-y-auto scrollbar-hide">
          {/* Header */}
          <div className="px-5 pt-4 pb-2">
            <h1 className="text-4xl font-bold text-[#D9D9D9] text-center">Kütüphanem</h1>
            <div className="mt-3 h-px bg-[#4B4949]" />
          </div>

          {/* Grid/List of songs */}
          <div className="px-5 mt-6 grid grid-cols-2 gap-x-6 gap-y-4">
            {/* Left Column */}
            <div className="flex flex-col gap-4">
              {librarySongs.slice(0, 4).map((song) => (
                <button
                  key={song.id}
                  onClick={() => play(song.id)}
                  className="flex items-center gap-3 text-left group"
                >
                  <img
                    src={song.art}
                    alt={song.title}
                    className="w-11 h-11 rounded-md object-cover flex-shrink-0"
                  />
                  <span className="text-white text-xs font-semibold leading-tight group-hover:text-[#D24C4D] transition-colors">
                    {song.title}
                  </span>
                </button>
              ))}
            </div>

            {/* Right Column */}
            <div className="flex flex-col gap-4">
              {librarySongs.slice(4, 8).map((song) => (
                <button
                  key={song.id}
                  onClick={() => play(song.id)}
                  className="flex items-center gap-3 text-left group"
                >
                  <img
                    src={song.art}
                    alt={song.title}
                    className="w-11 h-11 rounded-md object-cover flex-shrink-0"
                  />
                  <span className="text-white text-xs font-semibold leading-tight group-hover:text-[#D24C4D] transition-colors">
                    {song.title}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Album Section */}
          <div className="px-5 mt-10">
            <h2 className="text-white text-3xl font-semibold mb-5">Albüm</h2>
            <div className="flex gap-5 overflow-x-auto scrollbar-hide pb-2">
              {albums.map((album) => (
                <div key={album.id} className="flex flex-col items-center flex-shrink-0">
                  <div className="w-[126px] h-[126px] rounded-md overflow-hidden bg-gradient-to-b from-white to-transparent p-[1px]">
                    <img
                      src={album.art}
                      alt={album.title}
                      className="w-full h-full object-cover rounded-md"
                    />
                  </div>
                  <p className="text-white text-xs font-medium mt-2 text-center w-[126px] truncate">
                    {album.title}
                  </p>
                </div>
              ))}
              {albums.length === 0 && (
                <p className="text-white/55 text-sm">Henüz tam albüm bulunamadı.</p>
              )}
            </div>
          </div>

          {/* Listelerim Section 2 (Playlists) */}
          <div className="px-5 mt-10 mb-8">
            <h2 className="text-white text-3xl font-semibold mb-5">Listelerim</h2>
            <div className="flex gap-5 overflow-x-auto scrollbar-hide pb-2">
              {playlists.map((playlist) => (
                <div key={playlist.id} className="flex-shrink-0">
                  <div className="w-[126px] h-[126px] rounded-md overflow-hidden bg-gradient-to-b from-white to-transparent p-[1px]">
                    <img
                      src={playlist.art}
                      alt={playlist.title}
                      className="w-full h-full object-cover rounded-md"
                    />
                  </div>
                </div>
              ))}
              {playlists.length === 0 && (
                <p className="text-white/55 text-sm">Henüz çalma listesi yok.</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
