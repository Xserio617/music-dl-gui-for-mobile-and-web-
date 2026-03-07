# Music DL GUI (Mobile + Web)

A React + Vite + Express app for:
- browsing and playing your Navidrome library,
- searching YouTube,
- downloading tracks/albums with `yt-dlp`,
- and packaging the UI as an Android app with Capacitor.

## Stack
- Frontend: React, Vite, Tailwind CSS
- Backend: Express (mounted in Vite dev server)
- Music server: Navidrome (Docker)
- Downloader: yt-dlp + ffmpeg
- Mobile wrapper: Capacitor Android

## Project Root
Run all commands from:
`d:\Muzik_Sunucum\Flutter Design`ss

If you run commands from `d:\Muzik_Sunucum`, many npm/cap commands will fail.

## Prerequisites
- Node.js 20+
- npm
- Docker Desktop (for Navidrome)
- yt-dlp in PATH
- ffmpeg in PATH
- Android Studio (for mobile build/run)

## Environment
Edit `.env`:

```env
VITE_PUBLIC_BUILDER_KEY=__BUILDER_PUBLIC_KEY__
VITE_API_BASE_URL=http://10.0.2.2:8080
PING_MESSAGE="ping pong"

NAVIDROME_URL=http://localhost:4533
NAVIDROME_USER=your_navidrome_user
NAVIDROME_PASSWORD=your_navidrome_password

YTDLP_BIN=yt-dlp
YTDLP_OUTPUT_DIR=../Muzikler
YTDLP_LYRICS_LANGS=tr.*,en.*,en
```

Notes:
- Emulator: `VITE_API_BASE_URL=http://10.0.2.2:8080`
- Real device on same Wi-Fi: `VITE_API_BASE_URL=http://<PC_LAN_IP>:8080`

## Install
```bash
npm install
```

## Run Web App (Dev)
```bash
npm run dev
```
App URL is usually `http://localhost:8080` (or next free port).

## Start Navidrome (Docker)
From `d:\Muzik_Sunucum`:
```bash
docker compose -f Docker-compose.yml up -d
```

Navidrome URL: `http://localhost:4533`

## Build
```bash
npm run typecheck
npm run build
```

## Mobile (Android with Capacitor)
### Sync latest web assets into Android project
```bash
npm run mobile:sync
```

### Open Android Studio
```bash
npm run mobile:open
```

### Run on emulator/device
- Use Android Studio Run button, or:
```bash
npm run mobile:run
```

## Useful Scripts
- `npm run dev`
- `npm run typecheck`
- `npm run build`
- `npm run mobile:sync`
- `npm run mobile:open`
- `npm run mobile:run`

## Common Issues
### `failed to fetch` in Android app
- Make sure backend is running: `npm run dev`
- Make sure `VITE_API_BASE_URL` is correct for emulator/device
- Re-sync after `.env` changes: `npm run mobile:sync`
- Rebuild/run app in Android Studio

### `npm error could not determine executable to run`
You are likely in the wrong folder.
Use:
```bash
cd "d:\Muzik_Sunucum\Flutter Design"
```

### New song downloaded but not visible in Navidrome
- App triggers scan automatically after download.
- If needed, wait a few seconds and refresh.

## Notes
- Lyrics are downloaded as sidecar `.vtt` files when available from source.
- Recently played tracks are real playback-based and stored locally in browser/app WebView storage.
