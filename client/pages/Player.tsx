import { useState } from "react";
import BackButton from "@/components/BackButton";
import FavoriteButton from "@/components/FavoriteButton";
import { useLibrary } from "@/context/LibraryContext";
import { useMusic } from "@/context/MusicContext";
import { formatTime } from "@/data/music";

function LyricsTabIcon() {
  return (
    <svg width="30" height="23" viewBox="-1572 762 30 23" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="lyrics-tab-grad" x1="0.5" y1="0" x2="0.5" y2="1">
          <stop offset="0" stopColor="#c7b3b3" />
          <stop offset="1" stopColor="#e8e1e1" />
        </linearGradient>
      </defs>
      <path
        d="M-1543.7002 762C-1542.7614 762 -1542 762.749 -1542 763.6726L-1542 776.5598C-1542 777.4835 -1542.7614 778.2324 -1543.7002 778.2324L-1557.6455 778.2324C-1557.8744 778.2325 -1558.0889 778.3426 -1558.2197 778.5273L-1562.291 784.2802C-1563.2419 785.6238 -1565.3857 784.9615 -1565.3857 783.3242L-1565.3857 778.9212C-1565.3857 778.5409 -1565.6993 778.2324 -1566.0859 778.2324L-1570.2998 778.2324C-1571.2386 778.2324 -1572 777.4835 -1572 776.5598L-1572 763.6726C-1572 762.749 -1571.2386 762 -1570.2998 762L-1543.7002 762ZM-1566 767.4108C-1567.3807 767.4108 -1568.5 768.5119 -1568.5 769.8702C-1568.5 771.2286 -1567.3807 772.3297 -1566 772.3297C-1564.6193 772.3297 -1563.5 771.2286 -1563.5 769.8702C-1563.5 768.5119 -1564.6193 767.4108 -1566 767.4108ZM-1557 767.4108C-1558.3807 767.4108 -1559.5 768.5119 -1559.5 769.8702C-1559.5 771.2286 -1558.3807 772.3297 -1557 772.3297C-1555.6193 772.3297 -1554.5 771.2286 -1554.5 769.8702C-1554.5 768.5119 -1555.6193 767.4108 -1557 767.4108ZM-1548 767.4108C-1549.3807 767.4108 -1550.5 768.5119 -1550.5 769.8702C-1550.5 771.2286 -1549.3807 772.3297 -1548 772.3297C-1546.6193 772.3297 -1545.5 771.2286 -1545.5 769.8702C-1545.5 768.5119 -1546.6193 767.4108 -1548 767.4108Z"
        fill="url(#lyrics-tab-grad)"
        fillRule="evenodd"
      />
    </svg>
  );
}

function QueueTabIcon() {
  return (
    <svg width="30" height="16" viewBox="-1437 762 30 16" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="queue-tab-grad" x1="0.5" y1="0" x2="0.5" y2="1">
          <stop offset="0" stopColor="#c8b4b4" />
          <stop offset="1" stopColor="#e8e1e1" />
        </linearGradient>
      </defs>
      <path d="M-1431 764C-1431 762.8954 -1430.1046 762 -1429 762L-1409 762C-1407.8954 762 -1407 762.8954 -1407 764C-1407 765.1046 -1407.8954 766 -1409 766L-1429 766C-1430.1046 766 -1431 765.1046 -1431 764Z" fill="url(#queue-tab-grad)" />
      <path d="M-1433 764C-1433 765.1046 -1433.8954 766 -1435 766C-1436.1046 766 -1437 765.1046 -1437 764C-1437 762.8954 -1436.1046 762 -1435 762C-1433.8954 762 -1433 762.8954 -1433 764Z" fill="url(#queue-tab-grad)" />
      <path d="M-1433 770C-1433 771.1046 -1433.8954 772 -1435 772C-1436.1046 772 -1437 771.1046 -1437 770C-1437 768.8954 -1436.1046 768 -1435 768C-1433.8954 768 -1433 768.8954 -1433 770Z" fill="url(#queue-tab-grad)" />
      <path d="M-1431 770C-1431 768.8954 -1430.1046 768 -1429 768L-1409 768C-1407.8954 768 -1407 768.8954 -1407 770C-1407 771.1046 -1407.8954 772 -1409 772L-1429 772C-1430.1046 772 -1431 771.1046 -1431 770Z" fill="url(#queue-tab-grad)" />
      <path d="M-1433 776C-1433 777.1046 -1433.8954 778 -1435 778C-1436.1046 778 -1437 777.1046 -1437 776C-1437 774.8954 -1436.1046 774 -1435 774C-1433.8954 774 -1433 774.8954 -1433 776Z" fill="url(#queue-tab-grad)" />
      <path d="M-1431 776C-1431 774.8954 -1430.1046 774 -1429 774L-1409 774C-1407.8954 774 -1407 774.8954 -1407 776C-1407 777.1046 -1407.8954 778 -1409 778L-1429 778C-1430.1046 778 -1431 777.1046 -1431 776Z" fill="url(#queue-tab-grad)" />
    </svg>
  );
}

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
        className="w-full h-[5px] cursor-pointer relative"
        onClick={handleClick}
      >
        <div className="absolute left-0 top-1/2 -translate-y-1/2 w-full h-[2.5px] rounded-full border border-[#c8c6c6] bg-[#5b4949] shadow-[0_4px_4px_rgba(0,0,0,0.25)]" />
        <div
          className="absolute left-0 top-1/2 -translate-y-1/2 h-[2.5px] rounded-full border border-[#c8c6c6] bg-[#e3dada]"
          style={{ width: `${progress}%` }}
        />
        <div
          className="absolute top-1/2 -translate-y-1/2 w-[5px] h-[5px] rounded-full bg-[#d9d9d9]"
          style={{ left: `clamp(2.5px, ${progress}%, calc(100% - 2.5px))`, transform: "translate(-50%, -50%)" }}
        />
      </div>
      <div className="flex justify-between mt-1.5">
        <span className="text-white/50 text-xs">{formatTime(currentTime)}</span>
        <span className="text-white/50 text-xs">{formatTime(duration)}</span>
      </div>
    </div>
  );
}

function Controls() {
  const { isPlaying, togglePlay, next, prev, currentSong } = useMusic();
  const { toggleFavorite, isFavorite } = useLibrary();

  return (
    <div className="relative w-full h-14">
      <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 flex items-center gap-10">
        <button onClick={prev} className="hover:opacity-90 transition-opacity" aria-label="Onceki">
          <svg width="37" height="26" viewBox="-1569 1464 37 26" fill="none" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <linearGradient id="left-grad-a" x1="1" y1="0.5" x2="0" y2="0.5">
                <stop offset="0" stopColor="#d9d9d9" />
                <stop offset="0.98" stopColor="#5f4242" />
              </linearGradient>
              <linearGradient id="left-grad-b" x1="0" y1="0.5" x2="1" y2="0.5">
                <stop offset="0.2" stopColor="#d9d9d9" />
                <stop offset="1" stopColor="#8d8585" />
              </linearGradient>
            </defs>
            <path d="M-1567.5101318359375 1474.3946533203125C-1569.4967041015625 1475.5526123046875 -1569.4967041015625 1478.447509765625 -1567.5101318359375 1479.6053466796875L-1550.3758544921875 1489.5924072265625C-1548.3892822265625 1490.7503662109375 -1545.906005859375 1489.3028564453125 -1545.906005859375 1486.9871826171875L-1545.906005859375 1467.012939453125C-1545.906005859375 1464.697021484375 -1548.3892822265625 1463.2496337890625 -1550.3758544921875 1464.407470703125L-1567.5101318359375 1474.3946533203125Z" fill="url(#left-grad-a)"/>
            <path d="M-1553.60400390625 1474.3946533203125C-1555.590576171875 1475.5526123046875 -1555.590576171875 1478.447509765625 -1553.60400390625 1479.6053466796875L-1536.4698486328125 1489.5924072265625C-1534.4832763671875 1490.7503662109375 -1532 1489.3028564453125 -1532 1486.9871826171875L-1532 1467.012939453125C-1532 1464.697021484375 -1534.4832763671875 1463.2496337890625 -1536.4698486328125 1464.407470703125L-1553.60400390625 1474.3946533203125Z" fill="url(#left-grad-b)"/>
          </svg>
        </button>

        <button
          onClick={togglePlay}
          className="hover:scale-105 active:scale-95 transition-transform"
          aria-label={isPlaying ? "Duraklat" : "Oynat"}
        >
          {isPlaying ? (
            <svg width="39" height="44" viewBox="-1507 1455 39 44.114" fill="none" xmlns="http://www.w3.org/2000/svg">
              <linearGradient id="mid-pause" x1="0.5" y1="0" x2="0.5" y2="1">
                <stop offset="0" stopColor="#d9d9d9"/>
                <stop offset="1" stopColor="#c4afaf"/>
              </linearGradient>
              <rect x="-1506" y="1456" width="11" height="42" rx="2" fill="url(#mid-pause)"/>
              <rect x="-1480" y="1456" width="11" height="42" rx="2" fill="url(#mid-pause)"/>
            </svg>
          ) : (
            <svg width="39" height="44" viewBox="-1507 1455 39 44.114" fill="none" xmlns="http://www.w3.org/2000/svg">
              <defs>
                <linearGradient id="mid-play" x1="0.5" y1="0" x2="0.5" y2="1">
                  <stop offset="0" stopColor="#baa5a5" />
                  <stop offset="1" stopColor="#d9d9d9" />
                </linearGradient>
              </defs>
              <path d="M-1469.5 1474.4588623046875C-1467.5 1475.6136474609375 -1467.5 1478.5003662109375 -1469.5 1479.6551513671875L-1502.5 1498.7076416015625C-1504.5 1499.8623046875 -1507 1498.4190673828125 -1507 1496.109619140625L-1507 1458.00439453125C-1507 1455.695068359375 -1504.5 1454.251708984375 -1502.5 1455.4063720703125L-1469.5 1474.4588623046875Z" fill="url(#mid-play)"/>
            </svg>
          )}
        </button>

        <button onClick={next} className="hover:opacity-90 transition-opacity" aria-label="Sonraki">
          <svg width="37.25" height="25.928" viewBox="-1449 1464 37.25 25.928" fill="none" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <linearGradient id="right-grad-a" x1="0" y1="0.5" x2="1" y2="0.5">
                <stop offset="0" stopColor="#d9d9d9" />
                <stop offset="0.98" stopColor="#5f4242" />
              </linearGradient>
              <linearGradient id="right-grad-b" x1="1" y1="0.5" x2="0" y2="0.5">
                <stop offset="0.2" stopColor="#d9d9d9" />
                <stop offset="1" stopColor="#8d8585" />
              </linearGradient>
            </defs>
            <path d="M-1413.25 1474.36572265625C-1411.25 1475.5203857421875 -1411.25 1478.4072265625 -1413.25 1479.5618896484375L-1430.5 1489.5211181640625C-1432.5 1490.6759033203125 -1435 1489.232421875 -1435 1486.923095703125L-1435 1467.0045166015625C-1435 1464.695068359375 -1432.5 1463.251708984375 -1430.5 1464.4063720703125L-1413.25 1474.36572265625Z" fill="url(#right-grad-a)"/>
            <path d="M-1427.25 1474.36572265625C-1425.25 1475.5203857421875 -1425.25 1478.4072265625 -1427.25 1479.5618896484375L-1444.5 1489.5211181640625C-1446.5 1490.6759033203125 -1449 1489.232421875 -1449 1486.923095703125L-1449 1467.0045166015625C-1449 1464.695068359375 -1446.5 1463.251708984375 -1444.5 1464.4063720703125L-1427.25 1474.36572265625Z" fill="url(#right-grad-b)"/>
          </svg>
        </button>
      </div>

      {currentSong && (
        <div className="absolute left-1/2 top-1/2 -translate-y-1/2 translate-x-[118px]">
          <FavoriteButton
            active={isFavorite(currentSong.id)}
            onClick={() => toggleFavorite(currentSong.id)}
            className="h-12 w-12"
            iconSize={24}
          />
        </div>
      )}
    </div>
  );
}

function NowPlayingView() {
  const { currentSong, isPlaying } = useMusic();
  if (!currentSong) return null;

  return (
    <div className="flex flex-col items-center justify-center flex-1 px-8 pt-0 pb-0 mt-5">
      {/* Album Art (reference frame from export, image swapped with current song art) */}
      <div
        className={`relative w-[252px] h-[252px] mb-7 flex-shrink-0 record-spin ${
          isPlaying ? "record-spin-playing" : "record-spin-paused"
        }`}
      >
        <div className="absolute inset-0 rounded-full bg-[linear-gradient(180deg,#dda5a5_0%,#311d1d_100%)]" />
        <div className="absolute left-[4px] top-[4px] w-[244px] h-[244px] rounded-full overflow-hidden shadow-2xl">
          <img
            src={currentSong.art}
            alt={currentSong.title}
            className="w-full h-full object-cover"
          />
        </div>
      </div>

      {/* Song Info */}
      <div className="text-center mb-5 w-full">
        <p className="text-white/70 text-sm mb-1">{currentSong.artist}</p>
        <h2 className="text-white text-3xl font-bold">{currentSong.title}</h2>
      </div>

      {/* Progress */}
      <div className="w-full mb-4">
        <ProgressBar />
      </div>

      {/* Controls */}
      <div className="-mb-2">
        <Controls />
      </div>
    </div>
  );
}

function LyricsView({ onOpenPlayer }: { onOpenPlayer: () => void }) {
  const { currentSong, currentTime, duration, isPlaying } = useMusic();
  if (!currentSong) return null;

  const lyrics = currentSong.lyrics ?? [];
  const progress = duration > 0 ? currentTime / duration : 0;
  const activeLine = Math.floor(progress * lyrics.length);

  return (
    <div className="flex flex-col flex-1 overflow-hidden">
      {/* Mini player bar (Capsule style) */}
      <button
        type="button"
        onClick={onOpenPlayer}
        className="flex items-center gap-3 mx-8 mt-4 mb-6 bg-white/10 backdrop-blur-md rounded-full px-4 py-2 flex-shrink-0 border border-white/5 shadow-xl w-auto text-left hover:bg-white/15 transition-colors"
        aria-label="Muzik dashboardina don"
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
      </button>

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
        {view === "lyrics" ? (
          <>
            <div className="absolute inset-0 bg-[#d4c1c1] pointer-events-none" />
            <div
              className="absolute pointer-events-none"
              style={{
                left: "-5.8667%",
                top: "0%",
                width: "112%",
                height: "101.601%",
                background: "linear-gradient(180deg, #3d1c1c 0%, #d4c1c1 51.923078%, #3d1c1c 100%)",
              }}
            />
          </>
        ) : (
          <>
            <div className="absolute inset-0 bg-[#d4c1c1] pointer-events-none" />
            <div
              className="absolute pointer-events-none"
              style={{
                left: "-5.8667%",
                top: "0%",
                width: "112%",
                height: "101.601%",
                background: "#d4c1c1",
              }}
            />
            <div
              className="absolute pointer-events-none"
              style={{
                left: "0%",
                top: "34%",
                width: "100%",
                height: "66%",
                background: "linear-gradient(180deg, #d4c1c1 0%, #3d1c1c 100%)",
              }}
            />
          </>
        )}

        {/* Back button */}
        <div className="relative z-10 px-5 pt-3 pb-1 flex-shrink-0">
          <BackButton to="/" />
        </div>

        {/* Main content */}
        <div className="relative z-10 flex-1 flex flex-col overflow-hidden">
          {view === "player" ? <NowPlayingView /> : <LyricsView onOpenPlayer={() => setView("player")} />}
        </div>

        {/* Bottom tabs */}
        <div className="relative z-10 w-full max-w-[230px] mx-auto flex items-center justify-center gap-20 py-4 flex-shrink-0">
          <button
            onClick={() => setView("lyrics")}
            className={`p-2 transition-opacity ${view === "lyrics" ? "opacity-100" : "opacity-50"}`}
            title="Sözler"
          >
            <LyricsTabIcon />
          </button>
          <button
            onClick={() => setView("player")}
            className={`p-2 transition-opacity ${view === "player" ? "opacity-100" : "opacity-50"}`}
            title="Oynatıcı"
          >
            <QueueTabIcon />
          </button>
        </div>

      </div>
    </div>
  );
}
