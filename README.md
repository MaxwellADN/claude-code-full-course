# Claude Code Full Course: YouTube Faceless Video Generator

This is the Node.js project built step by step in the **Claude Code Full Course** by Maxwell ADN.

It is a small command-line tool that turns a topic into a faceless MP4 video:

1. It writes a short script for the topic.
2. It generates a voice-over with **ElevenLabs**.
3. It downloads a landscape stock video clip from **Pexels**.
4. It downloads a GIF from **Giphy** and overlays it in the bottom-right corner.
5. It downloads background music from **Jamendo**.
6. It renders everything into a 1920x1080 MP4 with **FFmpeg**, and writes attribution for every downloaded asset to `out/credits.txt`.

## Prerequisites

- **Node.js 20.6 or newer** (the project uses `process.loadEnvFile()` and the built-in `fetch`)
- **FFmpeg**, which also provides `ffprobe` (on PATH)
- Free API keys from:
  - [Pexels API](https://www.pexels.com/api/)
  - [Giphy Developers](https://developers.giphy.com/)
  - [ElevenLabs](https://elevenlabs.io/) (API key and a voice ID)
  - [Jamendo API](https://developer.jamendo.com/)

## Setup

```bash
git clone https://github.com/MaxwellADN/claude-code-full-course.git
cd claude-code-full-course
cp .env.example .env
```

Then open `.env` and replace the placeholders with your own keys:

```
PEXELS_API_KEY=your_pexels_api_key_here
GIPHY_API_KEY=your_giphy_api_key_here
ELEVENLABS_API_KEY=your_elevenlabs_api_key_here
ELEVENLABS_VOICE_ID=your_elevenlabs_voice_id_here
JAMENDO_CLIENT_ID=your_jamendo_client_id_here
```

The project has no npm dependencies, so `npm install` is not required. Never commit your `.env` file; it is listed in `.gitignore`.

## Usage

```bash
node src/index.js "black holes"
# or
npm start -- "black holes"
```

Generated files go to `out/` (gitignored):

- `out/video.mp4`: the final video
- `out/voice.mp3`: the ElevenLabs voice-over
- `out/clips/`, `out/gifs/`, `out/music/`: downloaded assets and their metadata
- `out/credits.txt`: attribution for the footage, GIF and music (keep these credits when publishing)

## Project layout

| File | Role |
| --- | --- |
| `src/index.js` | Entry point: runs the whole pipeline |
| `src/script.js` | `writeScript(topic)`: builds the narration lines |
| `src/voice.js` | `synthesize(lines)` (ElevenLabs) and `durationSeconds` (ffprobe) |
| `src/stock.js` | `searchClips` / `downloadClip` (Pexels) |
| `src/gifs.js` | `searchGifs` / `downloadGif` (Giphy, with a shorter-query retry) |
| `src/music.js` | `searchTrack` / `downloadTrack` (Jamendo) |
| `src/render.js` | `render()`: composes the final MP4 with FFmpeg |
| `CLAUDE.md` | Project rules given to Claude Code |
| `.claude/skills/render-faceless/` | Claude Code skill that renders a video from a topic |
| `description.txt` | YouTube description template with credits |

## Licenses and attribution

Pexels, Giphy and Jamendo content is subject to each provider's terms. Some Jamendo tracks use non-commercial Creative Commons licenses, so check the license in `out/credits.txt` before monetizing a video.
