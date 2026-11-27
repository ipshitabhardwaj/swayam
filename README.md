# Swayam (स्वयं)

**Technology that listens at your pace.**

*Your voice. Your way. Your independence.*

Swayam is an adaptive voice-first digital accessibility platform that enables people with motor disabilities and speech differences to independently complete everyday digital tasks.

## The Problem

People with limited hand mobility, cerebral palsy, paralysis, stuttering, and dysarthria often cannot use conventional touchscreen and keyboard interfaces. Voice technology should help — but most voice interfaces expect fluent speech, short pauses, and standard pronunciation. This creates an **accessibility paradox**: the people who need voice interfaces most are excluded by their design.

## The Solution

Swayam adapts to the user instead of expecting the user to adapt:

- **Adaptive Endpointing**: Continues listening through natural pauses instead of cutting users off after 1-2 seconds of silence
- **Personalised Thresholds**: Learns each user's speaking pace and adjusts silence detection accordingly
- **Multilingual Support**: Hindi, English, and Hinglish (code-switching) with regional accent tolerance
- **Conversational Intelligence**: Understands corrections, preserves context, and never executes without confirmation
- **Voice-First Design**: Complete tasks from start to finish using only speech

## Features

### Core Workflow: Messaging
Complete voice-driven messaging with contact selection, message composition, corrections, and confirmation — all through speech.

### Government Form Assistance
Voice-guided form filling for sample government service applications (pension, etc.)

### Document Understanding
Upload and query documents (electricity bills, etc.) through voice commands.

### Speech Comparison Lab
Side-by-side comparison of fixed-timeout vs. adaptive endpointing with real audio.

### Communication Profile
Personalisable settings for pause tolerance, response speed, language preference, and accessibility options.

## Quick Start

### Docker (Recommended)

```bash
git clone <repository>
cd swayam
docker compose up --build
```

Then open http://localhost:3000

### Local Development

**Backend:**
```bash
cd backend
python -m venv .venv
.venv/Scripts/activate  # Windows
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

**Frontend:**
```bash
cd frontend
npm install
npm run dev
```

Then open http://localhost:5173

### No API Keys Required

The default experience uses local speech processing:
- **ASR**: faster-whisper (small model, ~500MB download on first run)
- **VAD**: Silero VAD
- **Device**: CPU (GPU optional)

## Architecture

```
┌──────────────────────────────────────┐
│          Frontend (React/TS)          │
│  Audio Capture → WAV → API           │
│  Speech Synthesis ← Responses        │
│  Adaptive UI ← Profile Settings      │
└──────────────┬───────────────────────┘
               │ HTTP/REST
┌──────────────▼───────────────────────┐
│          Backend (FastAPI)            │
│  ┌─────────────────────────────┐     │
│  │ Speech Pipeline             │     │
│  │  Silero VAD → Endpointing   │     │
│  │  faster-whisper → Transcript│     │
│  └──────────────┬──────────────┘     │
│  ┌──────────────▼──────────────┐     │
│  │ Conversation Engine         │     │
│  │  Intent → Action → Confirm  │     │
│  │  Context Preservation       │     │
│  └──────────────┬──────────────┘     │
│  ┌──────────────▼──────────────┐     │
│  │ Action Executor             │     │
│  │  Validated, Idempotent      │     │
│  └─────────────────────────────┘     │
└──────────────────────────────────────┘
```

## Voice Commands

| Command | Action |
|---------|--------|
| "Mummy ko message bhejo ki..." | Send a message |
| "Nahi, likho [new text]" | Correct message |
| "Papa ko bhejo instead" | Change recipient |
| "Pension ka form bharna hai" | Start form |
| "Mera bill samjhao" | Explain document |
| "Cancel karo" | Cancel action |
| "Haan, bhej do" | Confirm action |
| "Dobara bolo" | Repeat response |
| "Help" / "Madad" | Get help |

## Adaptive Endpointing

The core technical innovation. Instead of a fixed 1-2 second silence threshold:

1. **Default**: 4-second silence allowance (configurable 2-8s)
2. **Calibration**: Analyses user's natural pauses to set personalised thresholds
3. **Adaptation**: Adjusts in real-time based on observed pause patterns
4. **Context-Aware**: Extends listening when utterance appears incomplete

## Tech Stack

- **Frontend**: React, TypeScript, Vite, Tailwind CSS, Web Audio API
- **Backend**: Python, FastAPI, SQLite
- **ASR**: faster-whisper (local, no API key)
- **VAD**: Silero VAD
- **TTS**: Browser Speech Synthesis (Hindi/English)

## Testing

```bash
cd backend
pytest tests/ -v
```

## Known Limitations

- ASR model requires ~500MB download on first run
- Browser Speech Synthesis quality varies by platform
- Intent extraction uses pattern matching (no LLM required, but limited to supported patterns)
- Demo messaging is local only (not connected to WhatsApp/SMS)
- Form templates are demonstration samples, not official government forms
- Best tested on Chrome with microphone access

## Privacy

- No audio stored by default
- All processing happens locally
- No API keys required
- Profile data deletable at any time
- Documents not uploaded externally

## Team

**Team Cygnus** — Wispr Flow × Build for Bharat Hackathon

## License

MIT
