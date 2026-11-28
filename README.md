# Swayam (स्वयं)

**Technology that listens at your pace.**

Swayam is an adaptive voice-first accessibility platform that helps people with motor disabilities and speech differences complete everyday digital tasks — independently, through voice.

> *Your voice. Your way. Your independence.*

---

## Why Swayam exists

Most voice interfaces expect fluent, predictable speech and cut users off after 1–2 seconds of silence. People with cerebral palsy, paralysis, stuttering, or dysarthria — the very people who need voice interfaces most — are excluded by this design.

Swayam adapts to the user instead of the other way around.

---

## How to run

### Prerequisites

- **Python 3.10+** — [python.org/downloads](https://www.python.org/downloads/)
- **Node.js 18+** — [nodejs.org](https://nodejs.org/)
- **Git** — [git-scm.com](https://git-scm.com/)
- A **microphone** (for voice features)
- **Google Chrome** recommended (best speech synthesis support)

### Option 1: Local development

You need **two terminals** — one for the backend, one for the frontend.

**Terminal 1 — Backend:**

```powershell
cd backend
```

```powershell
python -m venv .venv
```

```powershell
.venv\Scripts\activate
```

```powershell
pip install -r requirements.txt
```

```powershell
uvicorn app.main:app --reload --port 8000
```

The backend starts at `http://localhost:8000`. On first run, the Whisper model (~500 MB) downloads automatically.

**Terminal 2 — Frontend:**

```powershell
cd frontend
```

```powershell
npm install
```

```powershell
npm run dev
```

The frontend starts at `http://localhost:5173`. Open this URL in Chrome.

### Option 2: Docker

```powershell
docker compose up --build
```

Then open `http://localhost:3000`.

### No API keys required

Everything runs locally out of the box:

| Component | Technology | Notes |
|-----------|-----------|-------|
| Speech-to-text | faster-whisper | Local, ~500 MB model download on first run |
| Voice detection | Silero VAD | Local, included in dependencies |
| Text-to-speech | Browser Speech Synthesis | Built into Chrome/Edge |
| Database | SQLite | File-based, no setup needed |

Optional API keys (Sarvam AI, OpenAI, Anthropic) can be added in `.env` for enhanced features but are not required.

---

## What it does

### Adaptive endpointing (core innovation)

Instead of a fixed 1–2 second silence timeout that cuts users off mid-thought:

- **Default threshold**: 4 seconds of silence before Swayam assumes you're done (configurable 2–8s)
- **Calibration**: Analyses your natural pauses to set a personalised threshold
- **Real-time adaptation**: Adjusts based on observed pause patterns during conversation
- **Reassuring feedback**: Shows "Take your time — still listening" during pauses instead of timing out

### Voice messaging

Send messages to contacts through voice. Full flow:
1. Say who and what — *"Mummy ko message bhejo ki main ghar aa raha hoon"*
2. Review the preview
3. Correct if needed — *"Nahi, likho main saat baje aaunga"*
4. Confirm — *"Haan, bhej do"*

Messages go to a local demo inbox (not real WhatsApp/SMS).

### Government form assistance

Fill sample government forms by voice. Swayam asks each field one at a time, confirms your answers, and lets you correct any field conversationally.

Includes a sample pension form template as a demonstration.

### Document understanding

Ask questions about documents in natural language. A sample electricity bill is included:
- *"Mera bill kitna hai?"* → ₹850
- *"Due date kya hai?"* → 25 Nov 2026
- *"Kitni units use hui hain?"* → 245 kWh

### Speech Comparison Lab

Record a voice command with a natural pause and see side-by-side how fixed-timeout endpointing cuts you off while adaptive endpointing waits for you to finish.

---

## Voice commands

| Say this | What happens |
|----------|-------------|
| *"Mummy ko message bhejo ki…"* | Start composing a message |
| *"Nahi, likho [new text]"* | Correct the message content |
| *"Papa ko bhejo instead"* | Change the recipient |
| *"Pension ka form bharna hai"* | Start filling a form |
| *"Mera bill samjhao"* | Query a document |
| *"Haan"* / *"Bhej do"* | Confirm the current action |
| *"Cancel karo"* | Cancel the current action |
| *"Dobara bolo"* | Repeat the last response |
| *"Help"* / *"Madad"* | Get help |

Hindi, English, and Hinglish (mixed) are all supported.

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
│   │   ├── intent/extractor.py    # Hindi/English intent extraction
│   │   ├── conversation/engine.py # State machine (11 states)
│   │   ├── actions/executor.py    # Idempotent action execution
│   │   ├── documents/processor.py # Document querying
│   │   └── profiles/manager.py    # User profile persistence
│   ├── tests/                     # 48 tests
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── audio/capture.ts       # Web Audio API microphone capture
│   │   ├── audio/speech.ts        # Browser speech synthesis
│   │   ├── hooks/useVoiceSession.ts  # Voice interaction orchestration
│   │   ├── stores/                # Zustand state management
│   │   ├── components/            # Reusable UI components
│   │   └── pages/                 # 7 application pages
│   └── package.json
├── fixtures/                      # Sample contacts, form templates
├── docs/                          # Architecture, API, demo script
├── docker-compose.yml
└── README.md
```

---

## Running tests

```powershell
cd backend
```

```powershell
python -m pytest tests/ -v
```

Expected: 48 tests passing (38 unit + 10 API integration).

To verify the frontend builds cleanly:

```powershell
cd frontend
```

```powershell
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

## Privacy

- Audio is processed in memory and discarded — not stored by default
- All speech processing runs locally on your machine
- No data is sent to external services
- Communication profile can be deleted at any time from Settings
- Documents are never uploaded externally
- Messages go to a local demo inbox only

---

## Limitations

- Whisper model downloads ~500 MB on first run (cached afterwards)
- Browser speech synthesis quality varies across browsers and operating systems
- Intent extraction uses pattern matching — supports common Hindi/English/Hinglish patterns but not arbitrary commands
- Messaging is local demo only — not connected to WhatsApp, SMS, or any external service
- Form templates are demonstration samples, not official government applications
- Microphone access requires HTTPS or localhost

---

## Team

**Team Cygnus** — Wispr Flow × Build for Bharat Hackathon

## License

MIT
