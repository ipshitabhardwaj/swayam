# Swayam — One-Take Demo Video Script (≈ 2:50)

**Team Cygnus · Wispr Flow × Build for Bharat**
Pronounce it **SWAH-yum** (स्वयं = "self").

This is built for **one continuous recording: no editing, no overlays, no voice-over added later.**
Everything the viewer needs comes from what is **said live** and what is **on the screen**.
Every line below was checked against the actual code (intent patterns, conversation flow, UI).

---

## The one rule that makes a one-take work

**Never talk while Swayam's microphone is on, except for the exact command.**
The narrator talks → clicks the mic → says the command → clicks the mic again → narrates while Swayam processes and replies.
(Swayam listens to anything it hears, including narration. And wait for Swayam to finish speaking its reply before you talk.)

---

## 0. Before you record (10 minutes — do not skip)

### Start the real backend (most important)

The frontend **silently falls back to hard-coded mock data** if it cannot reach the backend within 3 seconds.
In mock mode the message flow has no preview/correction, the inbox stays empty and the Lab shows fake numbers.
Nothing on screen warns you. So verify first.

**Terminal 1 — backend** (from the repo root)

```powershell
cd backend
.venv\Scripts\activate
uvicorn app.main:app --port 8000
```

Wait for `Swayam backend ready`.

**Terminal 2 — frontend**

```powershell
cd frontend
npm run dev
```

**Check it is real:** open `http://localhost:8000/api/health` — you must see `"status":"healthy"` and `"asr_model_loaded":true`.

Open **Chrome** at `http://localhost:5173`. Keep the window wide (the Swayam Assistant panel on the right disappears below ~1024 px).

### Rehearse, then reset to a clean state

1. Do the **whole script once** as a rehearsal (allow the microphone for localhost when Chrome asks).
2. **Stop the backend (Ctrl+C) and start it again.** This empties the demo inbox so the final video starts clean.
3. **Warm up speech recognition:** open **Lab**, record any 5-second sentence, tap stop, and wait for the result. (The first transcription after a restart is the slowest; this has no side effects.)
4. **Refresh the browser (Ctrl+R)** so the chat panel is empty, and go to the **Home** page.

### Recording setup

- Use **OBS Studio**, or **Zoom** (start a meeting alone → Share screen → tick "Share computer sound" → Record). Capture **screen + your microphone + computer sound**, so Swayam's spoken replies are in the video.
- **Wear headphones.** Otherwise Swayam's voice leaks into the mic and gets heard as your command.
- 1920×1080, browser zoom ~110 %, close other tabs, Do Not Disturb on, bookmarks bar hidden.
- Quiet room. Speak slightly slower than normal.
- If **two people** share the mic (one narrates, one speaks the Hinglish commands), agree on a hand signal so you never talk over each other.

### Your three commands (rehearse until they work 3 times in a row)

1. `Mummy ko ... message bhejo ki main saat baje ghar aaunga` (with a ~3 s pause after "ko")
2. `Nahi, likho main aath baje aaunga`
3. `Haan, bhej do`

And two navigation commands: `Messages kholo` and `Lab kholo` (they need the word *kholo*).

> **Pause length: ~3 seconds, never 4.** Swayam's default tolerance is 4 s, so a 4-second pause ends the recording.
> Count "one-Mississippi, two-Mississippi, three".

---

## 1. The script

Legend: **DO** = what you do on screen · **SAY** = say this out loud (live, in your own natural voice — the words are a guide, keep the energy) · **[MIC]** = Swayam is listening, only the command is spoken.

### Scene 1 · THE HOOK — 0:00–0:15 (Home page on screen)
Start talking right away. Confident, quick, no silence, no "hi guys".

**SAY:** "Every voice assistant you've ever used has a stopwatch in its head. Two seconds of silence — and it decides you're done talking. But for millions of Indians, two seconds is exactly where the sentence is just getting started. So we built a voice assistant that waits."

**Alternative hooks (pick one, all work live):**
- *The flip:* "What if your voice assistant waited for *you* — instead of you rushing for it? That's Swayam."
- *The question:* "What happens when a voice assistant interrupts someone who stutters? It gets the first two words — and the person loses the rest of their sentence. Swayam fixes that."

### Scene 2 · Problem + promise — 0:15–0:40
**DO:** Move the mouse slowly across the Home page, "Life, at your pace."
**SAY:** "26.8 million Indians live with a disability — cerebral palsy, paralysis, stuttering. Voice should be their superpower, but today's assistants are built for people who talk like news anchors. This is **Swayam** — technology that listens at *your* pace. Let me send my mother a message, and let me take my time."

### Scene 3 · The message with a pause — 0:40–1:35
**DO:** Click the mic. **[MIC]**
**SAY (command 1, live):** "Mummy ko…"
**DO:** *Silent. Count three seconds. Don't touch the mouse. The waveform goes flat and the status keeps saying Swayam is still listening.*
**SAY (command 1, continued):** "…message bhejo ki main saat baje ghar aaunga."
**DO:** Click the mic to finish. **[MIC off]**

**SAY (while it transcribes, 2–4 s):** "Swayam is transcribing this on my laptop, locally — no cloud."
**DO:** Point at the **Swayam Assistant panel** (right): transcript, then the preview — **To: Mummy · "main saat baje ghar aaunga"**. Wait for Swayam to finish speaking.
**SAY:** "Three seconds of silence — and it didn't flinch. It waited, heard the whole sentence, and now it's asking me to check it before anything is sent."

**Correction beat:**
**DO:** Click the mic. **[MIC]**
**SAY (command 2):** "Nahi, likho main aath baje aaunga."
**DO:** Click the mic to finish. Wait for the reply, point at the updated preview (recipient still Mummy).
**SAY:** "Wrong time? I don't start over. I just say what I meant. The recipient stays, the message changes."

**Confirm:**
**DO:** Click the mic. **[MIC]**
**SAY (command 3):** "Haan, bhej do." → click the mic to finish. Wait for Swayam's spoken confirmation.
**SAY:** "Sent. And nothing went out until I said yes."

**Navigate by voice:**
**DO:** Click the mic. **[MIC]** **SAY:** "Messages kholo." → click the mic to finish.
**DO:** The app jumps to Messages → click the **Sent** tab → the message sits in the demo inbox with a timestamp.
**SAY:** "No typing. No touching the screen to send. Start to finish, by voice."

### Scene 4 · The proof: Speech Lab — 1:35–2:25
**SAY:** "Fair question: is this just a longer timeout? Let's make it prove it."
**DO:** Click the mic. **[MIC]** **SAY:** "Lab kholo." → click the mic to finish. (Lab page opens.)
**DO:** Make sure **Baseline = 2s** is selected (click it). Tap the big record button in the Lab.
**SAY (live, into the Lab):** "Mummy ko… *(3 s pause)* …message bhejo ki main saat baje ghar aaunga." → tap stop.
**SAY (while it compares, a few seconds):** "Same recording, two listeners."
**DO:** Results appear. Point at the **Fixed** card, then the **Adaptive** card, then the "Complete utterance" markers.
**SAY:** "The fixed timeout stops at two seconds and hears only 'Mummy ko'. Swayam listens through the pause and hears the whole thought. That is the difference between being interrupted and being *heard*."

> The numbers come from your real recording and vary each time. If the contrast isn't clear (the pause was too short), say "let me do that once more", record again, and carry on — a live retry looks honest, not broken.

### Scene 5 · Under the hood — 2:25–2:45 (stay on the Lab results)
**SAY:** "Under the hood: Silero detects speech, Whisper transcribes Hindi, English and Hinglish on an ordinary laptop CPU, and our adaptive endpointing learns each person's pace. No API key, no audio saved, and forty-eight automated tests keep it honest."
*(Say the real number your `pytest` run showed — run `cd backend && python -m pytest tests/ -q` once before recording.)*

> Say "Whisper runs locally", **not** "nothing ever leaves the machine" — Chrome's built-in speech recognition runs as a fallback alongside it and may use Google's servers.

### Scene 6 · Close — 2:45–2:55
**DO:** Click **Home** in the sidebar.
**SAY (slow, warm):** "Swayam means *self*. Because the most powerful thing technology can give someone… is the chance to do it themselves. Your voice. Your way. Your independence. We're Team Cygnus. Thank you."
**DO:** Hold the Home screen for two seconds, stop recording.

---

## 2. Timing

| Scene | Time | What |
|---|---|---|
| 1 | 0:00–0:15 | Spoken hook |
| 2 | 0:15–0:40 | Problem + promise |
| 3 | 0:40–1:35 | Message → pause → correct → confirm → inbox |
| 4 | 1:35–2:25 | Speech Lab proof |
| 5 | 2:25–2:45 | Under the hood |
| 6 | 2:45–2:55 | Close |

Over time? Shorten Scene 5 first, then drop the "Messages kholo" navigation beat.

---

## 3. If something goes wrong mid-take (don't stop recording)

| Problem | Smooth recovery (say it out loud) |
|---|---|
| Mic mishears a command | Type it in the **Type a command…** box (bottom of the right panel): "And if the room is noisy, Swayam takes typed commands too." |
| Swayam cut you off during the pause | "That pause was too long for the 4-second tolerance — which you can adjust in Settings. Once more." Then retry. |
| Awkward silence while it transcribes | Fill it: "It's transcribing locally on this laptop." |
| Swayam replies to its own voice | Headphones — fix before the take. |
| Message not in the Sent tab | Wait 3 s (it refreshes every 3 s) or switch tab and back. |
| Lab result unclear | Retry once, live (see Scene 4 note). |

## 4. Do NOT demo these (verified gaps in the code)

- **Voice form-filling:** "Pension ka form bharna hai" is recognised but the Forms page does not fill fields from voice yet.
- **Bill Q&A by voice:** with the real backend, "Mera bill kitna hai?" gets no visible or spoken answer.
- **Mock mode:** if the backend is down, answers say ₹1,592 / 15 Nov 2024, messages skip the confirm step, and the Lab shows canned results. Never record in this state.
- **Pause > 4 s** ends listening. Keep pauses at ~3 s.
- **Messages go to a local demo inbox**, not real WhatsApp/SMS. Say "demo inbox" if asked.
