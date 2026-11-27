# Swayam — 3-Minute Demo Script

## 0:00–0:25 — The Problem

"Meet Swayam. In India, millions of people with motor disabilities rely on voice to interact with technology. But here's the paradox: most voice interfaces cut you off after one or two seconds of silence. For someone who stutters or has cerebral palsy, that means being interrupted mid-sentence, every time.

Swayam changes that."

## 0:25–1:10 — Core Demo: Messaging with Pauses

"Watch what happens when I send a message with a natural pause."

**Live demonstration:**
1. Click microphone
2. Say: "Mummy ko... [pause 4 seconds] ...message bhejo ki main saat baje ghar aaunga"
3. Show: Swayam keeps listening through the pause (progress bar visible)
4. Show: Complete transcript captured
5. Show: Action preview with recipient and message
6. Say: "Nahi, likho main aath baje aaunga" — message corrected, recipient preserved
7. Say: "Haan, bhej do" — message confirmed and sent
8. Show: Message in demo inbox with timestamp

"The key: Swayam waited through that four-second pause instead of cutting off. The original transcript, the correction, and the confirmation — all through voice, no typing needed."

## 1:10–1:45 — Comparison Lab

"Let me prove this isn't just a longer timeout."

1. Navigate to Lab
2. Record the same utterance with a pause
3. Show side-by-side results:
   - **Fixed (2s)**: Only captured "Mummy ko" — incomplete
   - **Adaptive (4s)**: Captured full sentence — complete
4. Point out: "The adaptive mode captured the entire command. The fixed mode missed everything after the pause."

## 1:45–2:15 — Additional Workflows

"Swayam isn't just messaging."

**Form filling:**
1. Say: "Pension ka form bharna hai"
2. Answer: "Meena Sharma" (name), "Sixty-two" (age in English, accepted in Hindi conversation)
3. Show fields populating through voice

**Document understanding:**
1. Show electricity bill
2. Say: "Kitne rupaye hain?"
3. Hear: "Aapka bill 850 rupaye ka hai"

## 2:15–2:40 — Architecture & Results

"All processing is local — no API keys required. Silero VAD detects speech, faster-whisper transcribes Hindi and English, and our adaptive endpointing algorithm adjusts silence thresholds based on the user's calibrated pace.

38 automated tests pass. The comparison lab runs on real audio, not scripted outcomes."

## 2:40–3:00 — Impact

"Our target: 80% independent task completion and 50% fewer premature interruptions for users with speech differences. We plan to validate with 30-50 consented participants.

Swayam means 'self' in Hindi. Because everyone deserves to complete a simple task — independently.

Your voice. Your way. Your independence."
