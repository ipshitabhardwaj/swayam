import { Mic, MicOff, Loader2 } from 'lucide-react';
import { useVoiceStore } from '../stores/voiceStore';

interface MicButtonProps {
  onClick: () => void;
  size?: 'default' | 'compact';
}

export function MicButton({ onClick, size = 'default' }: MicButtonProps) {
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

  const isCompact = size === 'compact';
  const outerSize = isCompact ? 'w-14 h-14' : 'w-[72px] h-[72px]';
  const iconSize = isCompact ? 'w-5 h-5' : 'w-6 h-6';

  return (
    <div className="relative inline-flex items-center justify-center">
      {isListening && (
        <>
          <span className="absolute inset-0 rounded-full bg-status-listening/10 animate-pulse-soft" style={{ margin: '-12px' }} />
          <span className="absolute inset-0 rounded-full bg-status-listening/5 animate-pulse-soft" style={{ margin: '-24px', animationDelay: '0.5s' }} />
        </>
      )}
      <button
        onClick={onClick}
        disabled={isProcessing}
        className={`
          relative ${outerSize} rounded-full flex items-center justify-center
          transition-all duration-250 focus-visible:outline-none focus-visible:ring-2
          focus-visible:ring-forest focus-visible:ring-offset-2 focus-visible:ring-offset-canvas
          ${isListening
            ? 'bg-status-listening text-white shadow-mic-active'
            : isProcessing
              ? 'bg-sage-200 text-forest cursor-wait'
              : 'bg-forest hover:bg-forest-hover text-white shadow-mic hover:shadow-elevated'
          }
        `}
        aria-label={stateLabel}
        aria-pressed={isListening}
      >
        {isProcessing ? (
          <Loader2 className={`${iconSize} animate-spin`} strokeWidth={2} />
        ) : isListening ? (
          <MicOff className={iconSize} strokeWidth={2} />
        ) : (
          <Mic className={iconSize} strokeWidth={2} />
        )}
      </button>
    </div>
  );
}
