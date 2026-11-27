# Swayam — Architecture

## System Overview

```
User Speech → Microphone → Web Audio API → WAV Encoding → HTTP POST
                                                              ↓
                                                    FastAPI Backend
                                                    ├── Silero VAD
                                                    ├── Adaptive Endpointing
                                                    ├── faster-whisper ASR
                                                    ├── Intent Extraction
                                                    ├── Conversation Engine
                                                    └── Action Executor
                                                              ↓
                                               Response Text + Action State
                                                              ↓
                                               Browser Speech Synthesis
                                                              ↓
                                                        Spoken Response
```

## Frontend Architecture

- **React 18** with TypeScript and Vite
- **Zustand** for state management (voice state, profile)
- **Web Audio API** for real-time microphone capture
- **AudioCapture** class: captures audio, converts to 16kHz WAV
- **SpeechOutput** class: browser speech synthesis with Hindi/English voices
- **useVoiceSession** hook: orchestrates capture → transcribe → interpret → speak loop
- **Tailwind CSS** for responsive, accessible styling

## Backend Architecture

- **FastAPI** with async endpoints
- **Modular service architecture**:
  - `speech/`: ASR (faster-whisper) and VAD (Silero)
  - `endpointing/`: Fixed and Adaptive endpointing engines
  - `intent/`: Deterministic pattern-based intent extraction
  - `conversation/`: State machine managing conversation flow
  - `actions/`: Validated, idempotent action execution
  - `profiles/`: Communication profile persistence
  - `documents/`: Document extraction and querying
  - `evaluation/`: Side-by-side comparison engine

## Adaptive Endpointing Algorithm

1. Continuously detect speech via Silero VAD (30ms chunks)
2. Track speech onset, silence duration, pause history
3. **Fixed mode**: Endpoint after N seconds of silence
4. **Adaptive mode**:
   - Start with profile-based threshold (default 4s)
   - Track observed pause durations within utterance
   - Adapt threshold: `max(avg_pause × 2.5, max_pause × 1.5, min_threshold)`
   - Smooth with exponential moving average (α=0.3)
   - Respect min (2s) and max (8s) bounds
5. Calibration: Analyze 3 spoken sentences to establish baseline

## Data Flow

1. **Audio Capture**: Browser → 16kHz Float32 → WAV blob
2. **Transcription**: WAV → faster-whisper → text + language
3. **Intent Extraction**: text + context → ActionObject
4. **Conversation**: ActionObject → state transition → response
5. **Execution**: confirmed action → validated execution → result
6. **Response**: text → Speech Synthesis → spoken output
