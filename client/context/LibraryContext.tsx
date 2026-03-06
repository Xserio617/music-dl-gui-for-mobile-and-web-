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

interface LibraryContextType {
  songs: Song[];
  albums: Album[];
  playlists: Playlist[];
  recentlyPlayed: number[];
  markRecentlyPlayed: (songId: number) => void;
  loading: boolean;
  bootstrapped: boolean;
  error: string | null;
  refresh: () => Promise<void>;
}

const LibraryContext = createContext<LibraryContextType | null>(null);

export function LibraryProvider({ children }: { children: ReactNode }) {
  const [songs, setSongs] = useState<Song[]>([]);
  const [albums, setAlbums] = useState<Album[]>([]);
  const [playlists, setPlaylists] = useState<Playlist[]>([]);
  const [recentlyPlayed, setRecentlyPlayed] = useState<number[]>(() => readStoredRecentlyPlayed());
  const [loading, setLoading] = useState(true);
  const [bootstrapped, setBootstrapped] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const markRecentlyPlayed = useCallback((songId: number) => {
    setRecentlyPlayed((previous) => [songId, ...previous.filter((id) => id !== songId)].slice(0, MAX_RECENTLY_PLAYED));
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
      setPlaylists(payload.playlists);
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

  const value = useMemo(
    () => ({ songs, albums, playlists, recentlyPlayed, markRecentlyPlayed, loading, bootstrapped, error, refresh }),
    [songs, albums, playlists, recentlyPlayed, markRecentlyPlayed, loading, bootstrapped, error, refresh],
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
