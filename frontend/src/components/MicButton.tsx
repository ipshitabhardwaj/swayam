import { Mic, MicOff, Loader2 } from 'lucide-react';
import { useVoiceStore } from '../stores/voiceStore';

interface MicButtonProps {
  onClick: () => void;
}

export function MicButton({ onClick }: MicButtonProps) {
  const isListening = useVoiceStore((s) => s.isListening);
  const isProcessing = useVoiceStore((s) => s.isProcessing);
  const isSpeaking = useVoiceStore((s) => s.isSpeaking);

  const stateLabel = isProcessing
    ? 'Processing speech'
    : isListening
      ? 'Listening — tap to stop'
      : isSpeaking
        ? 'Speaking — tap to interrupt'
        : 'Tap to start speaking';

  return (
    <button
      onClick={onClick}
      disabled={isProcessing}
      className={`
        relative w-20 h-20 rounded-full flex items-center justify-center
        transition-all duration-300 focus:outline-none focus:ring-4
        focus:ring-swayam-300 focus:ring-offset-2
        ${isListening
          ? 'bg-red-500 hover:bg-red-600 text-white shadow-lg shadow-red-200 scale-110'
          : isProcessing
            ? 'bg-swayam-300 text-swayam-700 cursor-wait'
            : 'bg-swayam-500 hover:bg-swayam-600 text-white shadow-lg shadow-swayam-200'
        }
      `}
      aria-label={stateLabel}
      aria-pressed={isListening}
    >
      {isProcessing ? (
        <Loader2 className="w-8 h-8 animate-spin" />
      ) : isListening ? (
        <MicOff className="w-8 h-8" />
      ) : (
        <Mic className="w-8 h-8" />
      )}

      {isListening && (
        <span className="absolute -inset-1 rounded-full border-2 border-red-400 animate-ping opacity-50" />
      )}
    </button>
  );
}
