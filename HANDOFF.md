# Mert & Ali WhatsApp Short — Handoff

Last updated: 2026-12-05

## Current state
- The root Vite preview is adapted to the Turkish Mert/Ali late-night-message story.
- Remotion composition: `MertAliPhoneShort` — 720×1280, 30 fps, 1,111 frames (~37.03 s).
- `npm run build` passed previously. The MP4 has **not** been rendered.
- Existing master dialogue audio is `remotion-chat/public/audio/phone-master.wav` (~37 s), originally generated with the available speech tool, not Gemini or an open-source TTS model.

## Main files
- `index.html`, `src/` — root preview.
- `package.json`, `package-lock.json`, `vite.config.js` — root setup.
- `remotion-chat/src/phone-story.json` — current 11-line Mert/Ali script and display timing.
- `remotion-chat/src/phone-chat-timeline.json` — provisional audio/message timing.
- `remotion-chat/src/video.jsx`, `Root.jsx`, `entry.jsx` — Remotion composition.
- `remotion-chat/public/audio/phone-master.wav` and `phone-mert-full.mp3` / `phone-ali-full.mp3` — current audio and character reference takes.
- `remotion-chat/tools/phone-master-verified.json`, `phone-cuts-verified.json` — transcript verification.

## TTS work in progress
- Gemini multi-speaker TTS script: `remotion-chat/tools/generate_gemini_dialogue.py`.
- Manual GitHub Actions workflow: `.github/workflows/gemini-turkish-tts.yml`.
- Expected output: `remotion-chat/out/gemini/mert-ali-dialogue.wav` (uploaded as a workflow artifact).
- **Not yet run**: this session has no GitHub repository connection and no Gemini API key. No Gemini audio was generated.
- In the next conversation: connect GitHub, place the project in the repository, add `GEMINI_API_KEY` under repository Settings → Secrets and variables → Actions, then run “Gemini Turkish dialogue TTS” via Actions → Run workflow. Never put the key into source files, chat, or logs.
- Experimental Chatterbox CPU script: `remotion-chat/tools/generate_chatterbox_takes.py`. It was not run; Chatterbox is only an alternative experiment.

## Important user preferences
- Keep the visual treatment simple; no phone frame; keep elements within the safe area.
- Realistic WhatsApp status/profile details, subtle notification sounds and typing indicators are welcome where appropriate.
- For dialogue, prefer coherent long takes, then split at pauses. Avoid synthesizing tiny individual clips.
- Keep Ali's short lines exactly: “Ne var?” and “Eee, sonra?”

## Run locally / render
From project root, install dependencies with `npm install`. Build the preview with `npm run build`. Render the MP4 with `npm run render`; expected output is `out/mert-ali-gece-mesaji.mp4`.

## Handoff note
The workspace currently has no `.git` repository or GitHub remote. The included workflow is a prepared file only; it has not been pushed or executed. Root and Remotion `node_modules`, build caches, and generated `dist` folders are intentionally omitted from the archive; reinstall dependencies when setting up.
