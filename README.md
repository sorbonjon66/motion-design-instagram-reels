# motion-design-instagram-reels
## Layout

- `engine/` — canvas renderer (one `reelX.js` per reel), `render.mjs` (Playwright → ffmpeg), cover generator. Run `npm install` in `engine/` first.
- `tools/` — transcription, tracking, SFX synthesis and audio mux scripts.
- `covers/`, `FINAL INSTAGRAM CONTENT/` — Instagram covers and descriptions.
- `out/*.srt` — subtitles for the delivered reels.

Not stored in git (see `.gitignore`): source footage (`src*/`), extracted frames (`frames/`), rendered videos and audio stems (`out/`), `node_modules/`.
