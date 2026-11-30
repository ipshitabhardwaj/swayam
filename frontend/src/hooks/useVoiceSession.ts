import { useCallback, useRef, useEffect } from 'react';
import { AudioCapture } from '../audio/capture';
import { SpeechOutput } from '../audio/speech';
import { api } from '../services/api';
import { useVoiceStore } from '../stores/voiceStore';
import { useProfileStore } from '../stores/profileStore';

const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

export function useVoiceSession() {
  const captureRef = useRef<AudioCapture | null>(null);
  const speechRef = useRef<SpeechOutput | null>(null);
  const recognitionRef = useRef<any>(null);
  const browserTranscriptRef = useRef<string>('');
  const silenceTimerRef = useRef<number>(0);
  const silenceStartRef = useRef<number>(0);
  const hasSpeechRef = useRef(false);
  const animFrameRef = useRef<number>(0);

  const store = useVoiceStore();
  const profile = useProfileStore((s) => s.profile);

  useEffect(() => {
    speechRef.current = new SpeechOutput();
    return () => {
      speechRef.current?.stop();
    };
  }, []);

  const speak = useCallback(
    (text: string) => {
      if (!speechRef.current || text.startsWith('__')) return;
      store.setSpeaking(true);
      speechRef.current.speak(text, {
        lang: profile.response_language === 'hi' ? 'hi-IN' : 'en-IN',
        rate: profile.response_speed,
        volume: profile.response_volume,
        onEnd: () => {
          store.setSpeaking(false);
        },
      });
    },
    [profile, store],
  );

  const handleTranscript = useCallback(
    async (text: string) => {
      store.addTurn({ role: 'user', text, timestamp: Date.now() });
      store.setConversationState('interpreting');

      try {
        let sessionId = store.sessionId;
        if (!sessionId) {
          const session = await api.createSession(profile.preferred_language);
          sessionId = session.session_id;
          store.setSessionId(sessionId);
        }

        const response = await api.sendTurn(sessionId, text);
        const responseText = (response.response_text as string) || '';
        const action = response.action as Record<string, unknown> | undefined;
        const state = (response.state as string) || 'idle';

        if (action) {
          store.setCurrentAction(action as any);
        }

        store.setConversationState(state as any);

        if (responseText && !responseText.startsWith('__')) {
          store.addTurn({
            role: 'assistant',
            text: responseText,
            action: action as any,
            timestamp: Date.now(),
          });
          speak(responseText);
        }

        if (response.navigate) {
          window.dispatchEvent(
            new CustomEvent('swayam:navigate', { detail: { target: response.navigate } }),
          );
        }
      } catch (err) {
        console.error('Processing failed:', err);
        store.setConversationState('error');
        speak('Kuch gadbad ho gayi. Kya aap dobara try karenge?');
      } finally {
        store.setProcessing(false);
      }
    },
    [store, profile, speak],
  );

  const processAudio = useCallback(
    async (audioBlob: Blob) => {
      store.setProcessing(true);
      store.setConversationState('transcribing');

      try {
        const result = await api.transcribe(audioBlob);
        if (!result.text || result.text.startsWith('[')) {
          store.setConversationState('error');
          speak('Audio samajh nahi aaya. Kya aap dobara bolenge?');
          store.setProcessing(false);
          return;
        }
        await handleTranscript(result.text);
      } catch {
        const browserText = browserTranscriptRef.current.trim();
        if (browserText) {
          await handleTranscript(browserText);
        } else {
          store.setConversationState('idle');
          store.addTurn({
            role: 'assistant',
            text: 'Aapki awaaz samajh nahi aayi. Dobara boliye ya text input use karein.',
            timestamp: Date.now(),
          });
          store.setProcessing(false);
        }
      }
    },
    [store, speak, handleTranscript],
  );

  const sendText = useCallback(
    async (text: string) => {
      if (!text.trim() || store.isProcessing) return;
      store.setProcessing(true);
      await handleTranscript(text.trim());
    },
    [store, handleTranscript],
  );

  const startListening = useCallback(async () => {
    if (store.isListening) return;

    captureRef.current = new AudioCapture();
    const started = await captureRef.current.start(
      () => {
        hasSpeechRef.current = true;
        silenceStartRef.current = 0;
        store.setSilenceDuration(0);
        store.setSpeechConfidence(1);
      },
      (vol) => {
        store.setVolume(vol);

        if (vol < 0.02) {
          if (hasSpeechRef.current && !silenceStartRef.current) {
            silenceStartRef.current = Date.now();
          }
          if (silenceStartRef.current) {
            const dur = Date.now() - silenceStartRef.current;
            store.setSilenceDuration(dur);
            store.setSpeechConfidence(Math.max(0, 1 - dur / profile.pause_tolerance_ms));

            if (dur >= profile.pause_tolerance_ms) {
              stopListening();
            } else if (dur > 500) {
              store.setConversationState('waiting_through_pause');
            }
          }
        } else {
          hasSpeechRef.current = true;
          silenceStartRef.current = 0;
          store.setSilenceDuration(0);
          store.setSpeechConfidence(1);
          if (store.conversationState === 'waiting_through_pause') {
            store.setConversationState('listening');
          }
        }
      },
    );

    if (started) {
      store.setListening(true);
      store.setConversationState('listening');
      hasSpeechRef.current = false;
      silenceStartRef.current = 0;

      // Start browser speech recognition alongside audio capture
      browserTranscriptRef.current = '';
      if (SpeechRecognition) {
        try {
          const recognition = new SpeechRecognition();
          recognition.continuous = true;
          recognition.interimResults = true;
          recognition.lang = profile.preferred_language === 'en' ? 'en-IN' : 'hi-IN';
          recognition.onresult = (event: any) => {
            let final = '';
            let interim = '';
            for (let i = 0; i < event.results.length; i++) {
              if (event.results[i].isFinal) {
                final += event.results[i][0].transcript;
              } else {
                interim += event.results[i][0].transcript;
              }
            }
            browserTranscriptRef.current = final || interim;
          };
          recognition.onerror = () => {};
          recognition.start();
          recognitionRef.current = recognition;
        } catch {
          recognitionRef.current = null;
        }
      }

      const updateWaveform = () => {
        if (captureRef.current?.recording) {
          const data = captureRef.current.getWaveformData();
          if (data) {
            store.setWaveformData(Array.from(data));
          }
          animFrameRef.current = requestAnimationFrame(updateWaveform);
        }
      };
      animFrameRef.current = requestAnimationFrame(updateWaveform);
    }
  }, [store, profile, processAudio]);

  const stopListening = useCallback(() => {
    cancelAnimationFrame(animFrameRef.current);

    if (recognitionRef.current) {
      try { recognitionRef.current.stop(); } catch {}
      recognitionRef.current = null;
    }

    if (!captureRef.current) return;

    const blob = captureRef.current.stop();
    store.setListening(false);
    store.setSilenceDuration(0);
    store.setWaveformData([]);
    hasSpeechRef.current = false;
    silenceStartRef.current = 0;

    if (blob) {
      processAudio(blob);
    } else {
      store.setConversationState('idle');
    }
  }, [store, processAudio]);

  const toggleListening = useCallback(() => {
    if (store.isListening) {
      stopListening();
    } else {
      if (store.isSpeaking) {
        speechRef.current?.stop();
        store.setSpeaking(false);
      }
      startListening();
    }
  }, [store, startListening, stopListening]);

  return {
    startListening,
    stopListening,
    toggleListening,
    speak,
    sendText,
    isListening: store.isListening,
    isSpeaking: store.isSpeaking,
    isProcessing: store.isProcessing,
  };
}
