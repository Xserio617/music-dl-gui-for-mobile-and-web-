import AppShell from "@/components/AppShell";
import NowPlayingCapsule from "@/components/NowPlayingCapsule";
import { useMusic } from "@/context/MusicContext";
import { useLibrary } from "@/context/LibraryContext";
import type { Song } from "@/data/music";

export default function Index() {
  const { play, setQueue } = useMusic();
  const { songs, albums, playlists, recentlyPlayed } = useLibrary();

  const songById = new Map<number, Song>(songs.map((song) => [song.id, song]));
  const recentSongs = recentlyPlayed
    .map((id) => songById.get(id))
    .filter((song): song is Song => Boolean(song));
  const listSongs = recentSongs.length > 0 ? recentSongs : songs.slice(0, 5);

  const playAlbum = (albumTitle: string, albumArtist: string) => {
    const normalizedAlbumTitle = albumTitle.trim().toLowerCase();
    const normalizedAlbumArtist = albumArtist.trim().toLowerCase();
    const albumSongIds = songs
      .filter((song) => {
        const songAlbum = song.album.trim().toLowerCase();
        const songArtist = song.artist.trim().toLowerCase();
        return (
          songAlbum === normalizedAlbumTitle ||
          songAlbum.includes(normalizedAlbumTitle) ||
          normalizedAlbumTitle.includes(songAlbum) ||
          songArtist === normalizedAlbumArtist
        );
      })
      .map((song) => song.id);
    if (albumSongIds.length === 0) return;
    setQueue(albumSongIds);
    play(albumSongIds[0]);
  };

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
          <div className="px-5 mt-7">
            <h2 className="album-list-title mb-4">Albüm</h2>
            <div className="flex gap-5 overflow-x-auto scrollbar-hide pb-2">
              {albums.map((album) => (
                <button
                  key={album.id}
                  onClick={() => playAlbum(album.title, album.artist)}
                  className="flex flex-col items-center flex-shrink-0 text-left"
                >
                  <div className="album-list-cover hover:opacity-90 transition-opacity">
                    <img
                      src={album.art}
                      alt={album.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <p className="album-list-caption mt-2 w-[126px] truncate">
                    {album.title}
                  </p>
                </button>
              ))}
            </div>
          </div>

          <div className="mx-5 mt-6 penpot-section-divider" />

          {/* Recently Played */}
          <div className="px-5 mt-6">
            <h2 className="album-list-title mb-4">Son Çalınanlar</h2>
            <div className="grid grid-cols-2 gap-x-5 gap-y-3">
              {listSongs.map((song) => (
                <button
                  key={song.id}
                  onClick={() => play(song.id)}
                  className="album-list-song-row hover:opacity-85 transition-opacity"
                >
                  <img
                    src={song.art}
                    alt={song.title}
                    className="album-list-song-cover"
                  />
                  <span className="album-list-song-title truncate">{song.title}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="mx-5 mt-6 penpot-section-divider" />

          {/* Playlists */}
          <div className="px-5 mt-6 mb-4">
            <h2 className="album-list-title mb-4">Listelerim</h2>
            <div className="flex gap-5 overflow-x-auto scrollbar-hide pb-2">
              {playlists.map((playlist) => (
                <div key={playlist.id} className="flex-shrink-0">
                  <div className="album-list-cover">
                    <img
                      src={playlist.art}
                      alt={playlist.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <p className="album-list-caption mt-2 text-center w-[126px] truncate">
                    {playlist.title}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Mini Player */}
        <NowPlayingCapsule />
      </div>
    </AppShell>
  );
}
