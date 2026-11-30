# Swayam — Demo Video Script (≈ 2:50)

**Team Cygnus · Wispr Flow × Build for Bharat**
Pronounce it **SWAH-yum** (स्वयं = "self").

Everything here was checked against the actual code (intent patterns, conversation
state machine, UI). Follow the exact phrases below — they are the ones the parser handles.

---

## 0. Before you record (10 minutes, do not skip)

### Start the real backend — this is the most important step

The frontend **silently falls back to hard-coded mock data** if it cannot reach the
backend within 3 seconds. In mock mode the message flow has no preview/correction,
the inbox stays empty and the Lab shows fake numbers. Nothing on screen tells you it
happened. So verify first.

**Terminal 1 — backend** (from the repo root)

```powershell
cd backend
.venv\Scripts\activate
uvicorn app.main:app --port 8000
```

Wait for `Swayam backend ready` (the Whisper model is already cached in `backend/models_cache`).

**Terminal 2 — frontend**

```powershell
cd frontend
npm run dev
```

**Check it is real:** open `http://localhost:8000/api/health` in a tab.
You must see `"status":"healthy"` and `"asr_model_loaded":true`. If not, do not record.

Then open **Chrome** at `http://localhost:5173` (Chrome only — it has the Hindi voice and
speech recognition).

### Recording setup

- **Wear headphones.** Swayam talks back; without headphones the mic hears it and the
  conversation gets polluted.
- Screen: 1920×1080, browser zoom 110–125 %, close every other tab, hide bookmarks bar, Do Not Disturb on.
- Allow the microphone for localhost when Chrome asks (do this in the rehearsal, not on camera).
- Quiet room. Speak slightly slower than normal.
- Record screen **with the live mic audio** for the demo scenes; add the voice-over (VO) in the gaps afterwards.
- Run `cd backend && python -m pytest tests/ -q` once and keep the terminal — you need the green result for Scene 5.
  (Expected: **48 passed**. Use whatever number it actually shows.)

### Rehearse these three exact sentences until they work 3 times in a row

1. `Mummy ko ... message bhejo ki main saat baje ghar aaunga` (with a ~3 s pause after "ko")
2. `Nahi, likho main aath baje aaunga`
3. `Haan, bhej do`

If the mic mishears one repeatedly, use the **"Type a command…" box** at the bottom of the Swayam Assistant panel (right side)
and type the same sentence. It goes through the same pipeline. Don't hide it — it is an accessibility feature.

> **Pause length: use ~3 seconds, NOT 4.** Swayam's default tolerance is 4 s, so a 4-second
> pause hits the limit and ends the recording. 3 s is long enough to beat any fixed 2 s timeout
> and safely inside Swayam's window. Count "one-Mississippi, two-Mississippi, three".

---

## 1. Hook options (pick one — all are ≤ 12 seconds)

**Hook A — The Stopwatch (recommended)**
> *Black screen. A big white "2.0s" counting up.*
> **VO:** "Every voice assistant you've ever used has a stopwatch in its head. Two seconds of
> silence — and it decides you're done talking. *(cut to black)* For millions of Indians,
> two seconds is where the sentence is just getting started."

**Hook B — The Interruption**
> *Screen: type "Mummy ko…" then the text is cut off with a hard "✂" and a buzz sound.*
> **VO:** "This is what a voice assistant hears when you stutter. 'Mummy ko.' That's it.
> That's the whole message. And it's gone."

**Hook C — The Flip**
> *Black screen, single line of text.*
> **VO:** "What if the assistant waited for *you* — instead of you rushing for the assistant?"

---

## 2. Shot-by-shot script

Legend: **[VO]** = voice-over (record separately) · **[LIVE]** = spoken live into the app
· **[SCREEN]** = what the viewer sees · **[TEXT]** = on-screen caption added in editing

### Scene 1 · HOOK — 0:00–0:12
Use Hook A (or B / C). End on the line **"…where the sentence is just getting started."**

### Scene 2 · The problem and the promise — 0:12–0:30
**[SCREEN]** Slow push-in on the Swayam home page: "Life, at your pace."
**[TEXT]** *26.8 million people in India live with a disability (Census 2011)*
**[VO]** "26.8 million Indians live with a disability — cerebral palsy, paralysis, stuttering.
Voice should be their superpower. But today's assistants were built for people who talk like
news anchors.
We built the opposite. This is **Swayam** — technology that listens at *your* pace."

### Scene 3 · THE demo: a message, with a pause — 0:30–1:30
**[SCREEN]** Home page, mic button centred. Click the mic.
**[VO]** (short, before you speak) "Let me send my mother a message. And let me take my time."

**[LIVE]** "Mummy ko…"
**[SCREEN]** Count three seconds *in silence* — the waveform goes flat and the status shows
Swayam still listening ("waiting through pause"). **Do not move the mouse. Let the silence hang.**
**[TEXT]** *Fixed-timeout assistants would have stopped here.* (appears at ~2 s)

**[LIVE]** "…message bhejo ki main saat baje ghar aaunga."
Click the mic again to finish.

**[SCREEN]** In the **Swayam Assistant panel on the right**, the transcript appears, then the action preview: **To: Mummy · "main saat baje ghar aaunga"**
Swayam asks to confirm. (Keep the browser window wide — the panel is hidden below ~1024 px.)
**[VO]** "Three seconds of silence. Swayam didn't flinch. It waited, heard the whole sentence,
and now it's asking me to check it before anything is sent."

**Correction beat** — this is the "wow" for judges:
**[LIVE]** "Nahi, likho main aath baje aaunga."
**[SCREEN]** Preview updates to "main aath baje aaunga" — recipient still Mummy.
**[VO]** "Wrong time? I don't start over. I just say what I meant. The recipient stays, the message changes."

**[LIVE]** "Haan, bhej do."
**[SCREEN]** Sent confirmation.
**[VO]** "Four words. Sent."

**Navigate by voice:**
**[LIVE]** "Messages kholo."
**[SCREEN]** App jumps to the Messages page → click the **Sent** tab → the message sits in the demo inbox with a timestamp.
**[VO]** "No typing. No touching the screen. Start to finish, by voice."

### Scene 4 · The proof: Speech Lab — 1:30–2:10
**[VO]** "Now — is this just a longer timeout? Let's make it prove it."
**[LIVE]** "Lab kholo."   *(or click Lab in the menu)*
**[SCREEN]** Lab page. Make sure **Baseline = 2s** is selected. Tap the mic.
**[LIVE]** Same sentence: "Mummy ko… *(3 s pause)* …message bhejo ki main saat baje ghar aaunga." Tap stop.
**[SCREEN]** Timeline + two cards appear side by side:
- **Fixed (2 s):** stops early, transcript is only "Mummy ko…" → ✗ incomplete
- **Adaptive:** listens through the pause, full sentence → ✓ complete
Zoom/highlight the two "Complete utterance" results.
**[VO]** "Same audio. Same speaker. The fixed timeout hears 'Mummy ko' and gives up.
Swayam hears the whole thought. That's the difference between being interrupted and being heard."

> The numbers on this screen come from the real recording, so they vary slightly each take.
> If a take doesn't show the contrast clearly (e.g. a very short pause), redo it — don't edit the result.

### Scene 5 · Under the hood — 2:10–2:35
**[SCREEN]** Quick cuts: terminal with `48 passed` (green) → the `/api/health` JSON → Settings page
(pause tolerance slider).
**[TEXT]** *Local Whisper ASR · No API key · Audio not stored · Hindi / English / Hinglish*
**[VO]** "And the intelligence runs on this laptop. No API key, no audio saved. Silero detects speech,
Whisper transcribes Hindi, English and Hinglish on an ordinary CPU, and our adaptive
endpointing learns each person's natural pace. Forty-eight automated tests keep it honest."
*(Say the real number your pytest run showed.)*

> **Accuracy note for Scene 5:** say "Whisper runs locally", not "nothing ever leaves the machine". Chrome's built-in
> speech recognition runs alongside as a fallback and may use Google's servers.

### Scene 6 · What's next — 2:35–2:45 (optional, cut if over time)
**[SCREEN]** Flick through the Forms page (pension form) and the Documents page (electricity bill card), ~3 seconds each.
**[VO]** "The pension form and the bill reader are already in the app — voice-guided walkthroughs
of both are what we're building next."
> Do **not** say "watch me fill this form by voice" or ask the bill a question on camera —
> those two voice flows are not finished end-to-end (see *Known gaps* below).

### Scene 7 · Close — 2:45–2:55
**[SCREEN]** Home page, mic glowing. End card: **Swayam · Team Cygnus** + `github.com/ipshitabhardwaj/swayam`
**[VO]** (slow, warm) "Swayam means *self*. Because the most powerful thing technology can give
someone… is the chance to do it themselves.
**Your voice. Your way. Your independence.**"

---

## 3. Timing cheat sheet

| Scene | Time | Content |
|---|---|---|
| 1 | 0:00–0:12 | Hook |
| 2 | 0:12–0:30 | Problem + promise |
| 3 | 0:30–1:30 | Message with pause → correct → confirm → inbox |
| 4 | 1:30–2:10 | Speech Lab: fixed vs adaptive |
| 5 | 2:10–2:35 | Local, private, tested |
| 6 | 2:35–2:45 | What's next (optional) |
| 7 | 2:45–2:55 | Close |

If the video limit is shorter, cut Scene 6 first, then trim Scene 2.

---

## 4. Known gaps — do NOT demo these live

These are verified from the code, so you don't get surprised on camera:

- **Voice form-filling:** saying "Pension ka form bharna hai" is recognised, but the form page does not
  fill fields from voice yet. The page shows the template only.
- **Bill Q&A by voice:** with the real backend, "Mera bill kitna hai?" gets no spoken or visible answer
  (the backend reply is an internal placeholder the UI ignores). The Documents page does show the bill card
  (₹850, due 25 November 2026, 245 units).
- **Mock mode:** if the backend is down, bill answers say ₹1,592 and 15 Nov 2024, messages send with no
  confirmation step, and the Lab shows canned results. Never record in this state.
- **Pause > 4 s** ends listening (the default tolerance). Keep pauses at ~3 s.
- **Messages are a local demo inbox**, not real WhatsApp/SMS. Say "demo inbox" if asked.

## 5. If something goes wrong mid-take

| Problem | Fix |
|---|---|
| Mic mishears / Devanagari output not understood | Use the **Type a command…** box with the same sentence |
| Swayam cut you off during the pause | Pause was too long — redo with ~3 s |
| Lab shows odd/blank results | Backend isn't running — check `/api/health`, restart, re-record |
| Swayam replies to its own voice | Put on headphones |
| No Hindi voice for replies | Use Chrome; Windows Settings → Time & language → Speech → add Hindi |
| Message didn't appear in Sent | Wait 3 s (inbox refreshes every 3 s) or switch tab and back |
