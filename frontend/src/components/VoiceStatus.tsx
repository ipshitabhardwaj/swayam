import { useVoiceStore } from '../stores/voiceStore';

const STATE_LABELS: Record<string, { text: string; textHi: string; color: string }> = {
  idle: { text: 'Ready', textHi: 'तैयार', color: 'text-gray-500' },
  listening: { text: 'Listening...', textHi: 'सुन रहा हूँ...', color: 'text-swayam-600' },
  waiting_through_pause: { text: 'Waiting through pause...', textHi: 'रुकिए, सुन रहा हूँ...', color: 'text-amber-600' },
  transcribing: { text: 'Processing...', textHi: 'समझ रहा हूँ...', color: 'text-blue-600' },
  interpreting: { text: 'Understanding...', textHi: 'समझ रहा हूँ...', color: 'text-blue-600' },
  clarifying: { text: 'Need more info', textHi: 'और जानकारी चाहिए', color: 'text-amber-600' },
  confirming: { text: 'Please confirm', textHi: 'कृपया पुष्टि करें', color: 'text-orange-600' },
  executing: { text: 'Executing...', textHi: 'कर रहा हूँ...', color: 'text-swayam-600' },
  completed: { text: 'Done!', textHi: 'हो गया!', color: 'text-green-600' },
  cancelled: { text: 'Cancelled', textHi: 'रद्द', color: 'text-gray-500' },
  error: { text: 'Error occurred', textHi: 'कुछ गड़बड़ हुई', color: 'text-red-600' },
};

export function VoiceStatus() {
  const state = useVoiceStore((s) => s.conversationState);
  const silenceMs = useVoiceStore((s) => s.silenceDurationMs);
  const thresholdMs = useVoiceStore((s) => s.thresholdMs);
  const confidence = useVoiceStore((s) => s.speechConfidence);

  const info = STATE_LABELS[state] || STATE_LABELS.idle;

  return (
    <div className="text-center space-y-2" role="status" aria-live="polite">
      <p className={`text-lg font-medium ${info.color}`}>
        {info.textHi} <span className="text-sm opacity-70">({info.text})</span>
      </p>

      {state === 'waiting_through_pause' && (
        <div className="space-y-1">
          <div className="flex items-center justify-center gap-2 text-sm text-gray-600">
            <span>Pause: {(silenceMs / 1000).toFixed(1)}s</span>
            <span>/</span>
            <span>Threshold: {(thresholdMs / 1000).toFixed(1)}s</span>
          </div>
          <div className="w-48 mx-auto h-2 bg-gray-200 rounded-full overflow-hidden">
            <div
              className="h-full bg-amber-500 rounded-full transition-all duration-100"
              style={{ width: `${Math.min(100, (silenceMs / thresholdMs) * 100)}%` }}
              role="progressbar"
              aria-valuenow={silenceMs}
              aria-valuemax={thresholdMs}
              aria-label="Silence duration progress"
            />
          </div>
        </div>
      )}

      {(state === 'listening' || state === 'waiting_through_pause') && (
        <p className="text-xs text-gray-400">
          Adaptive threshold: {(thresholdMs / 1000).toFixed(1)}s
        </p>
      )}
    </div>
  );
}
