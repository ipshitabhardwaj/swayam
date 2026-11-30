import { useVoiceStore } from '../stores/voiceStore';

const STATE_CONFIG: Record<string, { text: string; textHi: string; className: string }> = {
  idle: { text: 'Ready to listen', textHi: 'सुनने के लिए तैयार', className: 'text-ink-tertiary' },
  listening: { text: 'Listening…', textHi: 'सुन रहा हूँ…', className: 'text-status-listening' },
  waiting_through_pause: { text: 'Take your time', textHi: 'आराम से बोलिए', className: 'text-status-confirm' },
  transcribing: { text: 'Understanding…', textHi: 'समझ रहा हूँ…', className: 'text-status-processing' },
  interpreting: { text: 'Understanding…', textHi: 'समझ रहा हूँ…', className: 'text-status-processing' },
  clarifying: { text: 'Need more info', textHi: 'और जानकारी चाहिए', className: 'text-status-confirm' },
  confirming: { text: 'Please confirm', textHi: 'कृपया पुष्टि करें', className: 'text-terra' },
  executing: { text: 'Working on it…', textHi: 'कर रहा हूँ…', className: 'text-status-processing' },
  completed: { text: 'Done', textHi: 'हो गया', className: 'text-status-success' },
  cancelled: { text: 'Cancelled', textHi: 'रद्द', className: 'text-ink-tertiary' },
  error: { text: 'Try typing your command instead', textHi: 'नीचे टाइप करें', className: 'text-status-error' },
};

export function VoiceStatus() {
  const state = useVoiceStore((s) => s.conversationState);
  const silenceMs = useVoiceStore((s) => s.silenceDurationMs);
  const thresholdMs = useVoiceStore((s) => s.thresholdMs);

  const info = STATE_CONFIG[state] || STATE_CONFIG.idle;
  const progress = thresholdMs > 0 ? Math.min(100, (silenceMs / thresholdMs) * 100) : 0;

  return (
    <div className="text-center space-y-2.5" role="status" aria-live="polite">
      <div className="space-y-0.5">
        <p className={`text-body font-medium ${info.className}`}>
          {info.textHi}
        </p>
        <p className="text-support text-ink-tertiary">
          {info.text}
        </p>
      </div>

      {state === 'waiting_through_pause' && (
        <div className="space-y-1.5 max-w-[200px] mx-auto">
          <div className="h-1 bg-border rounded-full overflow-hidden">
            <div
              className="h-full bg-status-confirm rounded-full transition-all duration-100"
              style={{ width: `${progress}%` }}
              role="progressbar"
              aria-valuenow={silenceMs}
              aria-valuemax={thresholdMs}
              aria-label="Pause duration"
            />
          </div>
          <p className="text-[0.6875rem] text-ink-faint">
            Still listening · {(thresholdMs / 1000).toFixed(1)}s threshold
          </p>
        </div>
      )}
    </div>
  );
}
