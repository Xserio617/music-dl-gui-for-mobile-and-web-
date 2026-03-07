import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { type Album, type Playlist, type Song } from "@/data/music";
import { fetchLibraryPayload } from "@/lib/navidromeApi";

const RECENTLY_PLAYED_STORAGE_KEY = "muzik_recently_played_ids";
const CUSTOM_PLAYLISTS_STORAGE_KEY = "muzik_custom_playlists";
const FAVORITE_SONG_IDS_STORAGE_KEY = "muzik_favorite_song_ids";
const FAVORITES_PLAYLIST_ID = 0;
const FAVORITES_PLAYLIST_TITLE = "Favorilerim";
const MAX_RECENTLY_PLAYED = 20;

function readStoredRecentlyPlayed(): number[] {
  if (typeof window === "undefined") return [];

  try {
    const raw = window.localStorage.getItem(RECENTLY_PLAYED_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((value): value is number => typeof value === "number" && Number.isFinite(value))
      .slice(0, MAX_RECENTLY_PLAYED);
  } catch {
    return [];
  }
}

function readStoredFavoriteSongIds(): number[] {
  if (typeof window === "undefined") return [];

  try {
    const raw = window.localStorage.getItem(FAVORITE_SONG_IDS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((value): value is number => typeof value === "number" && Number.isFinite(value));
  } catch {
    return [];
  }
}

function readStoredCustomPlaylists(): Playlist[] {
  if (typeof window === "undefined") return [];

  try {
    const raw = window.localStorage.getItem(CUSTOM_PLAYLISTS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];

    return parsed
      .filter((value): value is Playlist => {
        if (!value || typeof value !== "object") return false;
        const candidate = value as Partial<Playlist>;
        return (
          typeof candidate.id === "number" &&
          typeof candidate.title === "string" &&
          typeof candidate.art === "string" &&
          Array.isArray(candidate.songIds)
        );
      })
      .map((playlist) => ({
        ...playlist,
        songIds: playlist.songIds.filter((songId) => typeof songId === "number" && Number.isFinite(songId)),
      }));
  } catch {
    return [];
  }
}

function fallbackPlaylistArt(title: string): string {
  const safeTitle = encodeURIComponent(title.slice(0, 20) || "Playlist");
  return `https://placehold.co/252x252/3c1d1f/f1e4e4?text=${safeTitle}`;
}

interface LibraryContextType {
  songs: Song[];
  albums: Album[];
  playlists: Playlist[];
  favoriteSongIds: number[];
  recentlyPlayed: number[];
  markRecentlyPlayed: (songId: number) => void;
  toggleFavorite: (songId: number) => void;
  isFavorite: (songId: number) => boolean;
  createPlaylist: (input: { title: string; art?: string }) => void;
  loading: boolean;
  bootstrapped: boolean;
  error: string | null;
  refresh: () => Promise<void>;
}

const LibraryContext = createContext<LibraryContextType | null>(null);

export function LibraryProvider({ children }: { children: ReactNode }) {
  const [songs, setSongs] = useState<Song[]>([]);
  const [albums, setAlbums] = useState<Album[]>([]);
  const [serverPlaylists, setServerPlaylists] = useState<Playlist[]>([]);
  const [customPlaylists, setCustomPlaylists] = useState<Playlist[]>(() => readStoredCustomPlaylists());
  const [favoriteSongIds, setFavoriteSongIds] = useState<number[]>(() => readStoredFavoriteSongIds());
  const [recentlyPlayed, setRecentlyPlayed] = useState<number[]>(() => readStoredRecentlyPlayed());
  const [loading, setLoading] = useState(true);
  const [bootstrapped, setBootstrapped] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const markRecentlyPlayed = useCallback((songId: number) => {
    setRecentlyPlayed((previous) => [songId, ...previous.filter((id) => id !== songId)].slice(0, MAX_RECENTLY_PLAYED));
  }, []);

  const isFavorite = useCallback((songId: number) => favoriteSongIds.includes(songId), [favoriteSongIds]);

  const toggleFavorite = useCallback((songId: number) => {
    setFavoriteSongIds((previous) =>
      previous.includes(songId)
        ? previous.filter((id) => id !== songId)
        : [songId, ...previous],
    );
  }, []);

  const createPlaylist = useCallback((input: { title: string; art?: string }) => {
    const trimmedTitle = input.title.trim();
    if (!trimmedTitle) return;

    setCustomPlaylists((previous) => {
      const nextId = Date.now();
      const playlist: Playlist = {
        id: nextId,
        title: trimmedTitle,
        art: input.art?.trim() || fallbackPlaylistArt(trimmedTitle),
        songIds: [],
      };
      return [playlist, ...previous];
    });
  }, []);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const payload = await fetchLibraryPayload();
      if (payload.songs.length > 0) {
        setSongs(payload.songs);
      }
      setAlbums(payload.albums);
      setServerPlaylists(payload.playlists);
      setRecentlyPlayed((previous) =>
        previous.length > 0 ? previous : payload.recentlyPlayed.slice(0, MAX_RECENTLY_PLAYED),
      );
    } catch (err) {
      const message = err instanceof Error ? err.message : "Kutuphane verisi alinamadi";
      setError(message);
    } finally {
      setLoading(false);
      setBootstrapped(true);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    window.localStorage.setItem(RECENTLY_PLAYED_STORAGE_KEY, JSON.stringify(recentlyPlayed));
  }, [recentlyPlayed]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    window.localStorage.setItem(CUSTOM_PLAYLISTS_STORAGE_KEY, JSON.stringify(customPlaylists));
  }, [customPlaylists]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    window.localStorage.setItem(FAVORITE_SONG_IDS_STORAGE_KEY, JSON.stringify(favoriteSongIds));
  }, [favoriteSongIds]);

  const favoritesPlaylist = useMemo<Playlist>(() => {
    const firstFavoriteSong = songs.find((song) => favoriteSongIds.includes(song.id));
    return {
      id: FAVORITES_PLAYLIST_ID,
      title: FAVORITES_PLAYLIST_TITLE,
      art: firstFavoriteSong?.art || fallbackPlaylistArt(FAVORITES_PLAYLIST_TITLE),
      songIds: favoriteSongIds,
    };
  }, [songs, favoriteSongIds]);

  const playlists = useMemo(() => {
    const withoutDuplicateFavorites = serverPlaylists.filter(
      (playlist) => playlist.id !== FAVORITES_PLAYLIST_ID && playlist.title !== FAVORITES_PLAYLIST_TITLE,
    );
    return [favoritesPlaylist, ...customPlaylists, ...withoutDuplicateFavorites];
  }, [favoritesPlaylist, customPlaylists, serverPlaylists]);

  const value = useMemo(
    () => ({
      songs,
      albums,
      playlists,
      favoriteSongIds,
      recentlyPlayed,
      markRecentlyPlayed,
      toggleFavorite,
      isFavorite,
      createPlaylist,
      loading,
      bootstrapped,
      error,
      refresh,
    }),
    [
      songs,
      albums,
      playlists,
      favoriteSongIds,
      recentlyPlayed,
      markRecentlyPlayed,
      toggleFavorite,
      isFavorite,
      createPlaylist,
      loading,
      bootstrapped,
      error,
      refresh,
    ],
  );

  return <LibraryContext.Provider value={value}>{children}</LibraryContext.Provider>;
}

export function useLibrary() {
  const context = useContext(LibraryContext);
  if (!context) {
    throw new Error("useLibrary must be used within LibraryProvider");
  }
  return context;
}
