import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { type Song } from "@/data/music";
import { useLibrary } from "@/context/LibraryContext";

interface MusicContextType {
  currentSong: Song | null;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  queue: number[];
  play: (songId: number) => void;
  pause: () => void;
  resume: () => void;
  togglePlay: () => void;
  next: () => void;
  prev: () => void;
  seek: (time: number) => void;
  setQueue: (ids: number[]) => void;
}

const MusicContext = createContext<MusicContextType | null>(null);

export function MusicProvider({ children }: { children: ReactNode }) {
  const { songs, markRecentlyPlayed } = useLibrary();
  const songMap = useMemo(() => new Map(songs.map((song) => [song.id, song])), [songs]);

  const getFirstPlayableSongId = (ids: number[]) => {
    for (const id of ids) {
      const song = songMap.get(id);
      if (song?.streamUrl) return id;
    }
    return ids[0];
  };

  const [currentSong, setCurrentSong] = useState<Song | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [queue, setQueue] = useState<number[]>(songs.map((song) => song.id));
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    setQueue(songs.map((song) => song.id));
  }, [songs]);

  useEffect(() => {
    audioRef.current = new Audio();
    const audio = audioRef.current;
    audio.muted = false;
    audio.volume = 1;

    const onTimeUpdate = () => {
      setCurrentTime(audio.currentTime || 0);
    };

    const onLoadedMetadata = () => {
      setDuration(Number.isFinite(audio.duration) ? audio.duration : currentSong?.duration ?? 0);
    };

    audio.addEventListener("timeupdate", onTimeUpdate);
    audio.addEventListener("loadedmetadata", onLoadedMetadata);

    return () => {
      audio.pause();
      audio.removeEventListener("timeupdate", onTimeUpdate);
      audio.removeEventListener("loadedmetadata", onLoadedMetadata);
      audioRef.current = null;
    };
  }, []);

  const play = (songId: number) => {
    const song = songMap.get(songId);
    if (!song) return;

    if (!song.streamUrl) {
      setCurrentSong(song);
      setCurrentTime(0);
      setDuration(song.duration ?? 0);
      setIsPlaying(false);
      return;
    }

    const audio = audioRef.current;
    if (audio) {
      audio.pause();
      audio.src = song.streamUrl;
      audio.load();
      audio.currentTime = 0;
      audio.muted = false;
      audio.volume = 1;
      void audio.play().catch(() => {
        setIsPlaying(false);
      });
    }

    setCurrentSong(song);
    setCurrentTime(0);
    setDuration(song.duration ?? 0);
    setIsPlaying(true);
    markRecentlyPlayed(song.id);
  };

  const pause = () => setIsPlaying(false);
  const resume = () => {
    if (!currentSong && queue.length > 0) {
      play(getFirstPlayableSongId(queue));
      return;
    }
    if (currentSong && !currentSong.streamUrl) return;
    setIsPlaying(true);
  };
  const togglePlay = () => {
    if (!currentSong && queue.length > 0) {
      play(getFirstPlayableSongId(queue));
      return;
    }
    if (currentSong && !currentSong.streamUrl) return;
    setIsPlaying((playing) => !playing);
  };

  const next = () => {
    if (!currentSong || queue.length === 0) return;

    const idx = queue.indexOf(currentSong.id);
    const nextId = queue[(idx + 1) % queue.length];
    play(nextId);
  };

  const prev = () => {
    if (!currentSong || queue.length === 0) return;
    if (currentTime > 3) {
      seek(0);
      return;
    }

    const idx = queue.indexOf(currentSong.id);
    const prevId = queue[(idx - 1 + queue.length) % queue.length];
    play(prevId);
  };

  const seek = (time: number) => {
    const audio = audioRef.current;
    const nextTime = Math.max(0, Math.min(time, duration));
    if (audio) {
      audio.currentTime = nextTime;
    }
    setCurrentTime(nextTime);
  };

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !currentSong?.streamUrl) {
      if (audio) audio.pause();
      return;
    }

    // Load a fresh source whenever a different track is selected.
    audio.src = currentSong.streamUrl;
    audio.load();
    setCurrentTime(0);

    if (isPlaying) {
      void audio.play().catch(() => {
        setIsPlaying(false);
      });
    }
  }, [currentSong]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    if (!currentSong?.streamUrl) {
      audio.pause();
      return;
    }

    if (isPlaying) {
      void audio.play().catch(() => {
        setIsPlaying(false);
      });
    } else {
      audio.pause();
    }
  }, [isPlaying, currentSong]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const onEnded = () => next();
    audio.addEventListener("ended", onEnded);
    return () => {
      audio.removeEventListener("ended", onEnded);
    };
  }, [next]);

  return (
    <MusicContext.Provider
      value={{
        currentSong,
        isPlaying,
        currentTime,
        duration,
        queue,
        play,
        pause,
        resume,
        togglePlay,
        next,
        prev,
        seek,
        setQueue,
      }}
    >
      {children}
    </MusicContext.Provider>
  );
}

export function useMusic() {
  const ctx = useContext(MusicContext);
  if (!ctx) throw new Error("useMusic must be used within MusicProvider");
  return ctx;
}
