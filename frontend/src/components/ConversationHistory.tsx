import { useEffect, useRef } from 'react';
import { User, Bot } from 'lucide-react';
import { useVoiceStore } from '../stores/voiceStore';

export function ConversationHistory() {
  const turns = useVoiceStore((s) => s.turns);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [turns.length]);

  if (turns.length === 0) {
    return (
      <div className="text-center py-8 text-gray-400">
        <p className="text-lg">Aap bolna shuru karein</p>
        <p className="text-sm mt-1">Start speaking to begin</p>
      </div>
    );
  }

  return (
    <div
      className="space-y-3 max-h-96 overflow-y-auto px-2"
      role="log"
      aria-label="Conversation history"
      aria-live="polite"
    >
      {turns.map((turn, i) => (
        <div
          key={i}
          className={`flex gap-3 ${turn.role === 'user' ? 'justify-end' : 'justify-start'}`}
        >
          {turn.role === 'assistant' && (
            <div className="w-8 h-8 rounded-full bg-swayam-100 flex items-center justify-center flex-shrink-0">
              <Bot className="w-4 h-4 text-swayam-600" />
            </div>
          )}
          <div
            className={`max-w-[75%] rounded-2xl px-4 py-2.5 ${
              turn.role === 'user'
                ? 'bg-swayam-500 text-white rounded-br-md'
                : 'bg-gray-100 text-gray-800 rounded-bl-md'
            }`}
          >
            <p className="text-sm leading-relaxed">{turn.text}</p>
            {turn.action && turn.action.status === 'pending_confirmation' && (
              <div className="mt-2 pt-2 border-t border-white/20 text-xs opacity-80">
                Confirmation needed
              </div>
            )}
          </div>
          {turn.role === 'user' && (
            <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
              <User className="w-4 h-4 text-blue-600" />
            </div>
          )}
        </div>
      ))}
      <div ref={bottomRef} />
    </div>
  );
}
