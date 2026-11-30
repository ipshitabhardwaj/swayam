# Swayam (स्वयं)

**Technology that listens at your pace.**

Swayam is an adaptive voice-first accessibility platform that helps people with motor disabilities and speech differences complete everyday digital tasks — independently, through voice.

> *Your voice. Your way. Your independence.*

---

## Why Swayam exists

Most voice interfaces expect fluent, predictable speech and cut users off after 1–2 seconds of silence. People with cerebral palsy, paralysis, stuttering, or dysarthria — the very people who need voice interfaces most — are excluded by this design.

Swayam adapts to the user instead of the other way around.

---

## Quick start (about 5 minutes)

You need **two terminals** — backend and frontend. Commands are for **Windows PowerShell**; on macOS/Linux use `source .venv/bin/activate` instead of `.venv\Scripts\activate`.

### Prerequisites

- **Python 3.10+** — [python.org/downloads](https://www.python.org/downloads/)
- **Node.js 18+** — [nodejs.org](https://nodejs.org/)
- **Git** — [git-scm.com](https://git-scm.com/)
- A **microphone**
- **Google Chrome** (recommended — best Hindi speech synthesis and browser speech recognition)
- ~1 GB free disk space (the Whisper speech model is ~500 MB)

### 1. Get the code

```powershell
git clone https://github.com/ipshitabhardwaj/swayam.git
cd swayam
```

### 2. Terminal 1 — Backend

```powershell
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --port 8000
```

Wait for `Swayam backend ready`. On the **first run** the Whisper model (~500 MB) downloads automatically — this can take a few minutes; later runs start quickly because it is cached in `backend/models_cache`.

> **If `pip install` fails on `webrtcvad` (common on Windows without C++ build tools):**
> use `pip install -r requirements_nowebrtc.txt` instead. Nothing in the app imports `webrtcvad`; Silero VAD is used for voice detection.

> **If `.venv\Scripts\activate` is blocked** ("running scripts is disabled"):
> run `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` once, then try again.

### 3. Terminal 2 — Frontend

```powershell
cd frontend
npm install
npm run dev
```

Open **http://localhost:5173** in Chrome and allow microphone access when asked.

### 4. Check that the real backend is connected (important)

Open **http://localhost:8000/api/health** — it should show `"status":"healthy"` and `"asr_model_loaded":true`.

> ⚠️ **Demo-mode fallback:** if the frontend cannot reach the backend within 3 seconds, it silently switches to built-in mock responses so the UI still works. In that mode the messaging flow skips the preview/confirm step, the inbox stays empty, and the Speech Lab shows canned results. **There is no on-screen banner**, so always check the health URL above before demoing or testing.

### Option 2: Docker

```powershell
docker compose up --build
```

Then open **http://localhost:3000** (backend API on port 8000). The first build downloads the speech model and takes several minutes; the frontend starts once the backend health check passes.

### Option 3: Deploy on Render

`render.yaml` defines two services in the same region: a private `backend` (needs about 2 GB RAM, so the `standard` plan) and a public `swayam` frontend that proxies `/api` to it.
In the Render dashboard choose **New → Blueprint**, select this repository and apply. The first build is slow (it downloads PyTorch and the speech model). Then open `https://<your-service>.onrender.com/api/health` and confirm it says `healthy` before sharing the link. If it does not, the app is showing mock data (see the warning above).

### No API keys required

Everything runs locally out of the box. You do not need to create a `.env` file; to change defaults, copy `.env.example` to `.env` (variables use the `SWAYAM_` prefix).

| Component | Technology | Notes |
|-----------|-----------|-------|
| Speech-to-text | faster-whisper (`small`, CPU, int8) | Local, ~500 MB model download on first run |
| Voice detection | Silero VAD | Local, with an energy-based fallback |
| Text-to-speech | Browser Speech Synthesis | Built into Chrome/Edge |
| Database | SQLite | File-based, no setup needed |

Cloud ASR (Sarvam AI) and LLM interpretation (OpenAI/Anthropic) have provider scaffolding in the code and config but are **not wired in** — the app does not use them.

---

## Try it in 2 minutes

With both servers running and the health check passing:

1. **Home page** → click the microphone and say:
   *"Mummy ko… (pause ~3 seconds) …message bhejo ki main saat baje ghar aaunga"*
   Swayam keeps listening through the pause, then shows a preview in the **Swayam Assistant** panel on the right.
2. Say *"Nahi, likho main aath baje aaunga"* — the message text changes, the recipient stays.
3. Say *"Haan, bhej do"* — the message goes to the demo inbox.
4. Say *"Messages kholo"* and open the **Sent** tab to see it.
5. Say *"Lab kholo"*, record the same sentence with a pause, and compare **fixed** vs **adaptive** listening side by side.

Prefer typing? Use the **Type a command…** box at the bottom of the Swayam Assistant panel — it goes through the same pipeline.

A full recording script for the demo video is in [`docs/DEMO_SCRIPT.md`](docs/DEMO_SCRIPT.md).

---

## What it does

### Adaptive endpointing (core innovation)

Instead of a fixed 1–2 second silence timeout that cuts users off mid-thought:

- **Default tolerance**: 4 seconds of silence before Swayam assumes you're done (adjustable in Settings; a pause *as long as* the tolerance ends listening, so keep pauses shorter than it)
- **Calibration**: Analyses your natural pauses to set a personalised threshold
- **Real-time adaptation**: Adjusts based on observed pause patterns during conversation
- **Reassuring feedback**: Shows that Swayam is still listening during pauses instead of timing out

### Voice messaging ✅

Send messages to contacts through voice. Full flow:
1. Say who and what — *"Mummy ko message bhejo ki main ghar aa raha hoon"*
2. Review the preview
3. Correct if needed — *"Nahi, likho main saat baje aaunga"* (or change the recipient: *"Papa ko bhejo instead"*)
4. Confirm — *"Haan, bhej do"*

Messages go to a local demo inbox (not real WhatsApp/SMS). Contacts: Mummy, Papa, Bhai, Behen, Dost, Teacher.

### Speech Comparison Lab ✅

Record a voice command with a natural pause and see side by side how a fixed-timeout endpointer (1 s / 2 s / 4 s) cuts you off while adaptive endpointing waits for you to finish. It runs on your real recording — transcript, endpoint time and completeness are computed by the backend, not scripted.

### Voice navigation ✅

*"Messages kholo"*, *"Lab kholo"*, *"Documents kholo"*, *"Settings kholo"*, *"Help"* — navigation commands need a verb like *kholo / jao / dikhao / open*.

### Government form assistance 🟡 (in progress)

A sample pension-form template page is included, and the backend recognises *"Pension ka form bharna hai"*. Voice-driven field-by-field filling in the UI is **not finished yet** — the page currently shows the template only.

### Document understanding 🟡 (in progress)

A sample electricity bill page is included (₹850, due 25 November 2026, 245 units). The backend can answer bill questions (*"Mera bill kitna hai?"*), but with the real backend the UI does not yet display or speak that answer. (In demo-mode fallback it answers with different, mock values.)

### Accessibility ✅

Semantic HTML, ARIA labels, keyboard navigation, adjustable text size, high contrast, reduced motion, and response speed/volume/language — all in **Settings**. See [`docs/ACCESSIBILITY.md`](docs/ACCESSIBILITY.md).

---

## Voice commands

| Say this | What happens |
|----------|-------------|
| *"Mummy ko message bhejo ki…"* | Start composing a message |
| *"Nahi, likho [new text]"* | Correct the message content |
| *"Papa ko bhejo instead"* | Change the recipient |
| *"Haan"* / *"Bhej do"* | Confirm the current action |
| *"Cancel karo"* | Cancel the current action |
| *"Dobara bolo"* | Repeat the last response |
| *"Messages / Lab / Settings kholo"* | Navigate |
| *"Help"* / *"Madad"* | Get help |
| *"Pension ka form bharna hai"* | Recognised; field filling in progress |
| *"Mera bill samjhao"* | Recognised; answer display in progress |

Hindi, English, and Hinglish (mixed) are supported. Intent matching is pattern-based, so stick close to the phrasing above; if speech recognition mishears you, type the command instead.

---

## Project structure

```
swayam/
├── backend/
│   ├── app/
│   │   ├── api/routes.py          # REST endpoints
│   │   ├── speech/asr.py          # Speech-to-text (faster-whisper)
│   │   ├── speech/vad.py          # Voice activity detection (Silero)
│   │   ├── endpointing/engine.py  # Adaptive vs fixed endpointing
│   │   ├── evaluation/comparator.py # Fixed-vs-adaptive comparison (Lab)
│   │   ├── intent/extractor.py    # Hindi/English intent extraction
│   │   ├── conversation/engine.py # Conversation state machine
│   │   ├── actions/executor.py    # Idempotent action execution
│   │   ├── documents/processor.py # Document querying
│   │   └── profiles/manager.py    # User profile persistence
│   ├── tests/                     # 48 tests
│   ├── requirements.txt
│   └── requirements_nowebrtc.txt  # Same, without webrtcvad (Windows-friendly)
├── frontend/
│   ├── src/
│   │   ├── audio/capture.ts       # Web Audio API microphone capture
│   │   ├── audio/speech.ts        # Browser speech synthesis
│   │   ├── hooks/useVoiceSession.ts  # Voice interaction orchestration
│   │   ├── services/api.ts        # API client (+ demo-mode fallback)
│   │   ├── stores/                # Zustand state management
│   │   ├── components/            # Reusable UI components
│   │   └── pages/                 # 7 application pages
│   └── package.json
├── fixtures/                      # Sample contacts, form templates
├── docs/                          # Architecture, API, accessibility, privacy, demo script
├── docker-compose.yml
└── README.md
```

---

## Running tests

```powershell
cd backend
.venv\Scripts\activate
python -m pytest tests/ -v
```

Expected: **48 tests passing** (38 unit + 10 API integration).

To verify the frontend builds cleanly:

```powershell
cd frontend
npm run build
```

---

## Tech stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, TypeScript, Vite, Tailwind CSS |
| State management | Zustand |
| Audio capture | Web Audio API (16 kHz, mono) |
| Text-to-speech | Browser Speech Synthesis |
| Backend | Python, FastAPI |
| Speech-to-text | faster-whisper (runs on CPU) |
| Voice detection | Silero VAD |
| Database | SQLite (async via aiosqlite) |
| Containerisation | Docker Compose |

---

## Troubleshooting

| Problem | Fix |
|---------|-----|
| Everything "works" but messages aren't confirmed / inbox is empty / Lab looks canned | Backend isn't reachable and the app is in demo-mode fallback. Check `http://localhost:8000/api/health`, restart the backend. |
| `pip install` fails on `webrtcvad` | Use `requirements_nowebrtc.txt` |
| PowerShell won't activate the venv | `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` |
| Microphone not working | Allow mic access for `localhost` in Chrome (padlock icon). Mic needs `localhost` or HTTPS. |
| Swayam responds to its own voice | Use headphones |
| No Hindi voice for spoken replies | Use Chrome; on Windows add Hindi under Settings → Time & language → Speech |
| Swayam stopped listening mid-pause | Your pause reached the tolerance (default 4 s). Increase it in Settings or pause for less. |
| Speech misheard | Type the command in the Swayam Assistant panel |
| Port 8000 or 5173 already in use | Stop the other process, or run `uvicorn app.main:app --port 8001` and update the proxy target in `frontend/vite.config.ts` |
| Assistant panel missing | It is shown on wide screens (≥ 1024 px); widen the window or use the chat button on mobile layouts |

---

## Privacy

- Audio is processed in memory and discarded — not stored by default
- All speech processing runs locally on your machine
- No data is sent to external services
- Communication profile can be deleted at any time from Settings
- Documents are never uploaded externally
- Messages go to a local demo inbox only

Note: the frontend also starts Chrome's built-in speech recognition alongside the microphone as a fallback transcript source. Chrome's implementation can send audio to Google's servers, so "fully local" applies to the Whisper backend, not to that browser fallback. More in [`docs/PRIVACY.md`](docs/PRIVACY.md).

---

## Limitations

- Whisper model downloads ~500 MB on first run (cached afterwards)
- Browser speech synthesis quality varies across browsers and operating systems
- Intent extraction uses pattern matching — supports common Hindi/English/Hinglish patterns but not arbitrary commands; Hindi spoken in Devanagari script may not match all patterns
- Messaging is local demo only — not connected to WhatsApp, SMS, or any external service
- Form filling and bill Q&A by voice are in progress (see above)
- Form templates are demonstration samples, not official government applications
- Microphone access requires HTTPS or localhost
- Best tested on Chrome

---

## Team

**Team Cygnus** — Wispr Flow × Build for Bharat Hackathon
Jashanpreet Kaur · Ipshita Bhardwaj

## License

MIT
