import { useState } from "react";
import AppShell from "@/components/AppShell";
import NowPlayingCapsule from "@/components/NowPlayingCapsule";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useLibrary } from "@/context/LibraryContext";
import { useMusic } from "@/context/MusicContext";

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

async function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") resolve(reader.result);
      else reject(new Error("Dosya okunamadi"));
    };
    reader.onerror = () => reject(new Error("Dosya okunamadi"));
    reader.readAsDataURL(file);
  });
}

async function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("Gorsel yuklenemedi"));
    image.src = src;
  });
}

async function createCroppedCoverDataUrl(source: string, zoom: number, offsetX: number, offsetY: number): Promise<string> {
  const image = await loadImage(source);
  const shortSide = Math.min(image.width, image.height);
  const cropSize = shortSide / zoom;
  const roomX = (image.width - cropSize) / 2;
  const roomY = (image.height - cropSize) / 2;
  const srcX = clamp(roomX + (offsetX / 100) * roomX, 0, image.width - cropSize);
  const srcY = clamp(roomY + (offsetY / 100) * roomY, 0, image.height - cropSize);

  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas olusturulamadi");

  ctx.drawImage(image, srcX, srcY, cropSize, cropSize, 0, 0, 512, 512);
  return canvas.toDataURL("image/jpeg", 0.92);
}

export default function Library() {
  const { play, setQueue } = useMusic();
  const { songs, albums, playlists, createPlaylist } = useLibrary();

  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [newPlaylistTitle, setNewPlaylistTitle] = useState("");
  const [selectedImage, setSelectedImage] = useState("");
  const [cropZoom, setCropZoom] = useState(1);
  const [cropX, setCropX] = useState(0);
  const [cropY, setCropY] = useState(0);
  const [isCreatingPlaylist, setIsCreatingPlaylist] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);

  const librarySongs = songs.slice(0, 8);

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

  const resetCreateForm = () => {
    setNewPlaylistTitle("");
    setSelectedImage("");
    setCropZoom(1);
    setCropX(0);
    setCropY(0);
    setCreateError(null);
  };

  const handleOpenCreateModal = () => {
    resetCreateForm();
    setCreateModalOpen(true);
  };

  const handleImageSelection = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      const dataUrl = await fileToDataUrl(file);
      setSelectedImage(dataUrl);
      setCropZoom(1);
      setCropX(0);
      setCropY(0);
      setCreateError(null);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Gorsel secilemedi";
      setCreateError(message);
    }
  };

  const handleCreatePlaylist = async () => {
    const title = newPlaylistTitle.trim();
    if (!title) return;
    if (!selectedImage) {
      setCreateError("Lutfen bilgisayardan bir kapak secin");
      return;
    }

    try {
      setIsCreatingPlaylist(true);
      setCreateError(null);
      const croppedCover = await createCroppedCoverDataUrl(selectedImage, cropZoom, cropX, cropY);
      createPlaylist({ title, art: croppedCover });
      setCreateModalOpen(false);
      resetCreateForm();
    } catch (error) {
      const message = error instanceof Error ? error.message : "Liste olusturulamadi";
      setCreateError(message);
    } finally {
      setIsCreatingPlaylist(false);
    }
  };

  return (
    <AppShell gradient="music">
      <div className="flex flex-col h-full overflow-hidden">
        <div className="flex-1 overflow-y-auto scrollbar-hide">
          <div className="px-5 pt-4 pb-2">
            <h1 className="text-4xl font-bold text-[#D9D9D9] text-center">Kütüphanem</h1>
            <div className="mt-3 h-px bg-[#4B4949]" />
          </div>

          <div className="px-5 mt-6 grid grid-cols-2 gap-x-6 gap-y-4">
            <div className="flex flex-col gap-4">
              {librarySongs.slice(0, 4).map((song) => (
                <button key={song.id} onClick={() => play(song.id)} className="flex items-center gap-3 text-left group">
                  <img src={song.art} alt={song.title} className="w-11 h-11 rounded-md object-cover flex-shrink-0" />
                  <span className="text-white text-xs font-semibold leading-tight group-hover:text-[#D24C4D] transition-colors truncate">
                    {song.title}
                  </span>
                </button>
              ))}
            </div>

            <div className="flex flex-col gap-4">
              {librarySongs.slice(4, 8).map((song) => (
                <button key={song.id} onClick={() => play(song.id)} className="flex items-center gap-3 text-left group">
                  <img src={song.art} alt={song.title} className="w-11 h-11 rounded-md object-cover flex-shrink-0" />
                  <span className="text-white text-xs font-semibold leading-tight group-hover:text-[#D24C4D] transition-colors truncate">
                    {song.title}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div className="px-5 mt-10">
            <h2 className="text-white text-3xl font-semibold mb-5">Albüm</h2>
            <div className="flex gap-5 overflow-x-auto scrollbar-hide pb-2">
              {albums.map((album) => (
                <button key={album.id} onClick={() => playAlbum(album.title, album.artist)} className="flex flex-col items-center flex-shrink-0">
                  <div className="w-[126px] h-[126px] rounded-md overflow-hidden bg-gradient-to-b from-white to-transparent p-[1px]">
                    <img src={album.art} alt={album.title} className="w-full h-full object-cover rounded-md" />
                  </div>
                  <p className="text-white text-xs font-medium mt-2 text-center w-[126px] truncate">{album.title}</p>
                </button>
              ))}
              {albums.length === 0 && <p className="text-white/55 text-sm">Henüz tam albüm bulunamadı.</p>}
            </div>
          </div>

          <div className="px-5 mt-10 mb-8">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-white text-3xl font-semibold">Listelerim</h2>
              <button
                type="button"
                onClick={handleOpenCreateModal}
                className="h-9 w-9 rounded-full bg-white/15 hover:bg-white/25 text-white text-2xl leading-none grid place-items-center transition-colors"
                aria-label="Yeni liste olustur"
              >
                +
              </button>
            </div>

            <Dialog open={createModalOpen} onOpenChange={setCreateModalOpen}>
              <DialogContent className="max-w-[360px] music-gradient border-white/15 text-white">
                <DialogHeader>
                  <DialogTitle>Yeni Liste Oluştur</DialogTitle>
                  <DialogDescription className="text-white/65">
                    Kapak görselini bilgisayardan seçip kırp, sonra listeyi oluştur.
                  </DialogDescription>
                </DialogHeader>

                <div className="space-y-3">
                  <input
                    value={newPlaylistTitle}
                    onChange={(event) => setNewPlaylistTitle(event.target.value)}
                    placeholder="Liste adı"
                    className="w-full h-10 rounded-lg bg-white/10 px-3 text-sm text-white placeholder-white/45 focus:outline-none"
                  />

                  <label className="block text-sm text-white/80">Kapak görseli</label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageSelection}
                    className="block w-full text-xs text-white/75 file:mr-3 file:px-3 file:py-1.5 file:rounded-md file:border-0 file:bg-white/20 file:text-white file:cursor-pointer"
                  />

                  <div className="mx-auto w-[220px] h-[220px] rounded-xl overflow-hidden border border-white/15 bg-black/25 relative">
                    {selectedImage ? (
                      <img
                        src={selectedImage}
                        alt="Kapak önizleme"
                        className="absolute left-1/2 top-1/2 w-full h-full object-cover"
                        style={{
                          transform: `translate(calc(-50% + ${cropX * 0.7}px), calc(-50% + ${cropY * 0.7}px)) scale(${cropZoom})`,
                        }}
                      />
                    ) : (
                      <div className="h-full w-full grid place-items-center text-white/45 text-sm">Görsel seçin</div>
                    )}
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs text-white/70">Yakınlaştır</label>
                    <input type="range" min={1} max={3} step={0.05} value={cropZoom} onChange={(event) => setCropZoom(Number(event.target.value))} className="w-full" />

                    <label className="text-xs text-white/70">Sağ / Sol</label>
                    <input type="range" min={-100} max={100} step={1} value={cropX} onChange={(event) => setCropX(Number(event.target.value))} className="w-full" />

                    <label className="text-xs text-white/70">Yukarı / Aşağı</label>
                    <input type="range" min={-100} max={100} step={1} value={cropY} onChange={(event) => setCropY(Number(event.target.value))} className="w-full" />
                  </div>

                  {createError && <p className="text-xs text-[#ffbcbc]">{createError}</p>}
                </div>

                <DialogFooter>
                  <button type="button" onClick={() => setCreateModalOpen(false)} className="h-10 px-4 rounded-lg bg-white/10 hover:bg-white/20 transition-colors">
                    Vazgeç
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      void handleCreatePlaylist();
                    }}
                    disabled={!newPlaylistTitle.trim() || !selectedImage || isCreatingPlaylist}
                    className="h-10 px-4 rounded-lg bg-white/20 hover:bg-white/30 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    {isCreatingPlaylist ? "Oluşturuluyor..." : "Listeyi Oluştur"}
                  </button>
                </DialogFooter>
              </DialogContent>
            </Dialog>

            <div className="flex gap-5 overflow-x-auto scrollbar-hide pb-2">
              {playlists.map((playlist) => (
                <div key={playlist.id} className="flex-shrink-0">
                  <div className="w-[126px] h-[126px] rounded-md overflow-hidden bg-gradient-to-b from-white to-transparent p-[1px]">
                    <img src={playlist.art} alt={playlist.title} className="w-full h-full object-cover rounded-md" />
                  </div>
                  <p className="text-white text-xs font-medium mt-2 text-center w-[126px] truncate">{playlist.title}</p>
                </div>
              ))}
              {playlists.length === 0 && <p className="text-white/55 text-sm">Henüz çalma listesi yok.</p>}
            </div>
          </div>
        </div>

        <NowPlayingCapsule />
      </div>
    </AppShell>
  );
}
