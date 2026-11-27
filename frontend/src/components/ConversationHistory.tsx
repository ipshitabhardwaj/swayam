import { useEffect, useRef } from 'react';
import { useVoiceStore } from '../stores/voiceStore';

export function ConversationHistory() {
  const turns = useVoiceStore((s) => s.turns);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [turns.length]);

  if (turns.length === 0) return null;

  return (
    <div
      className="space-y-3 max-h-[400px] overflow-y-auto"
      role="log"
      aria-label="Conversation history"
      aria-live="polite"
    >
      {turns.map((turn, i) => (
        <div
          key={i}
          className={`flex gap-3 animate-fade-in ${turn.role === 'user' ? 'justify-end' : 'justify-start'}`}
        >
          {turn.role === 'assistant' && (
            <div className="w-7 h-7 rounded-full bg-sage-100 flex items-center justify-center flex-shrink-0 mt-0.5">
              <svg viewBox="0 0 32 32" className="w-4 h-4" fill="none">
                <path d="M6 16C6 16 9 8 16 8C23 8 26 16 26 16" stroke="#183F35" strokeWidth="2.5" strokeLinecap="round"/>
                <circle cx="16" cy="21" r="3.5" fill="#B96549"/>
              </svg>
            </div>
          )}
          <div
            className={`max-w-[75%] px-4 py-2.5 ${
              turn.role === 'user'
                ? 'bg-forest text-white rounded-[14px] rounded-br-[4px]'
                : 'bg-surface border border-border-subtle text-ink rounded-[14px] rounded-bl-[4px]'
            }`}
          >
            <p className="text-[0.875rem] leading-relaxed">{turn.text}</p>
            {turn.action && turn.action.status === 'pending_confirmation' && (
              <div className={`mt-2 pt-2 text-[0.75rem] ${
                turn.role === 'user'
                  ? 'border-t border-white/15 opacity-80'
                  : 'border-t border-border-subtle text-terra'
              }`}>
                Confirmation needed
              </div>
            )}
          </div>
        </div>
      ))}
      <div ref={bottomRef} />
    </div>
  );
}
