# Swayam — API Reference

Base URL: `http://localhost:8000/api`

## Health & Capabilities

### GET /api/health
Returns service health and model loading status.

### GET /api/capabilities
Returns supported languages, features, and whether API keys are required.

## Communication Profile

### GET /api/profile
Returns the current communication profile.

### PUT /api/profile
Updates profile settings. Body: `{ pause_tolerance_ms, response_speed, ... }`

### DELETE /api/profile
Deletes the communication profile.

## Speech Processing

### POST /api/speech/transcribe
Transcribes audio to text.
- Form data: `audio` (WAV file), `sample_rate` (default: 16000)
- Returns: `{ text, language, segments, processing_ms }`

### POST /api/speech/calibrate
Analyses speech pauses for calibration.
- Form data: `audio` (WAV file), `sample_rate`
- Returns: `{ profile, detected_pauses, computed_threshold_ms }`

## Conversation

### POST /api/conversation/session
Creates a new conversation session.
- Body: `{ language: "hi-en" }`
- Returns: `{ session_id, state, greeting }`

### POST /api/conversation/turn
Processes a user utterance in a session.
- Body: `{ session_id, transcript }`
- Returns: `{ session_id, state, response_text, action }`

### GET /api/conversation/session/{id}
Returns full session state and history.

## Actions

### POST /api/actions/{id}/confirm
Confirms and executes a pending action.

### POST /api/actions/{id}/cancel
Cancels a pending action.

## Contacts & Messages

### GET /api/contacts
Returns the contact list.

### POST /api/contacts
Adds a new contact.

### GET /api/messages
Returns all sent messages (demo inbox).

## Forms

### GET /api/forms/templates
Lists available form templates.

### GET /api/forms/{template_id}
Returns a specific form template with fields.

## Documents

### GET /api/documents/sample-bill
Returns the preloaded sample electricity bill.

### POST /api/documents/{doc_id}/query
Queries a document. Body: `{ query: "kitna bill hai" }`

### POST /api/documents/upload
Uploads a PDF or text document for extraction.

## Evaluation

### POST /api/evaluation/compare
Compares fixed vs adaptive endpointing on audio.
- Form data: `audio`, `baseline_silence_ms`, `sample_rate`
- Returns comparison metrics for both modes.
