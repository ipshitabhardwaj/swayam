# Swayam — Pitch Deck Content

## Slide 1: Title
**Swayam (स्वयं)**
Technology that listens at your pace.
Team Cygnus · Build for Bharat

## Slide 2: The Problem
- 26.8 million people in India live with disabilities (Census 2011)
- Motor disabilities account for the largest category
- Voice technology should provide independence — but most voice interfaces expect fluent, predictable speech
- Result: An accessibility paradox where people who need voice interfaces most are excluded by their design

## Slide 3: Who We Serve
- People with cerebral palsy, paralysis, limited hand mobility
- People who stutter or have dysarthria
- Elderly individuals with limited digital literacy
- Anyone who cannot reliably use touchscreens and keyboards

## Slide 4: What Exists Today
| Feature | Conventional Voice | Swayam |
|---------|-------------------|--------|
| Silence threshold | 1-2 seconds fixed | 2-8 seconds adaptive |
| Speech differences | Often fails | Adapts to user |
| Corrections | Restart required | Conversational |
| Confirmation | Automatic execution | Explicit spoken |
| Languages | Usually one | Hindi + English + Hinglish |

## Slide 5: Our Solution
Swayam is an adaptive voice-first platform that:
1. **Adapts to the user** — not the other way around
2. **Continues listening** through natural pauses
3. **Understands corrections** in conversational context
4. **Never executes** without explicit confirmation
5. **Works locally** — no API keys required

## Slide 6: Technical Innovation
**Adaptive Endpointing Algorithm**
- Real-time Voice Activity Detection (Silero VAD)
- Personalised silence thresholds calibrated to each user
- Dynamic threshold adaptation based on observed pause patterns
- Context-aware endpoint extension

## Slide 7: Working Prototype
- Complete messaging workflow through voice
- Government form assistance (pension template)
- Document understanding (electricity bill queries)
- Speech comparison laboratory
- 38 automated tests passing

## Slide 8: Dependencies
- **ASR**: faster-whisper (open-source, runs locally)
- **VAD**: Silero VAD (open-source)
- **Frontend**: React, TypeScript
- **Backend**: Python, FastAPI
- **TTS**: Browser Speech Synthesis
- No paid API keys required

## Slide 9: Evaluation Plan
Target metrics with 30-50 consented participants:
- ≥80% independent task completion
- ≥50% fewer premature interruptions
- ≥40% fewer manual interventions
- Zero unconfirmed action executions

These are future validation targets, not achieved results.

## Slide 10: Privacy & Safety
- No audio stored by default
- All processing local
- Explicit confirmation required
- No real government submissions
- No external message delivery
- Profile deletable anytime

## Slide 11: Launch Plan
1. **Phase 1**: Pilot with partner NGOs serving disability communities
2. **Phase 2**: Expand language and task support
3. **Phase 3**: Integration with government digital services
4. **Phase 4**: Platform API for third-party accessibility integration

## Slide 12: Impact
Swayam means "self" in Hindi.
Everyone deserves to complete a simple task — independently.
Your voice. Your way. Your independence.
