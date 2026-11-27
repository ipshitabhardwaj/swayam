# Swayam — Privacy & Safety

## Data Handling

- **Audio**: Not stored by default. Processed in-memory and discarded after transcription.
- **Transcripts**: Stored only in session memory (cleared on restart).
- **Communication Profile**: Stored locally as JSON. Deletable by the user at any time.
- **Messages**: Stored in application memory (demo inbox). Not persisted to external services.
- **Documents**: Processed locally. Not uploaded to external services without explicit consent.

## What We Don't Do

- We never diagnose users or infer medical conditions from speech
- We never store raw audio by default
- We never submit real government applications
- We never send actual external messages (WhatsApp, SMS, etc.)
- We never perform financial transactions
- We never expose API keys to the frontend
- We never log private transcripts by default

## Security Measures

- Input validation on all API endpoints
- File size limits (25MB audio, 10MB documents)
- Restricted file type allowlists
- Path traversal prevention
- Idempotent action execution (no duplicate sends)
- Explicit confirmation required before any consequential action
- CORS restrictions to configured frontend URLs

## User Controls

- Delete communication profile at any time
- Clear conversation history
- Export or reset settings
- Opt-in calibration (never forced)
- Choose not to use voice (text alternatives available)
