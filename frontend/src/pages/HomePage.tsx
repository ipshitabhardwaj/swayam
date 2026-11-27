import { MicButton } from '../components/MicButton';
import { Waveform } from '../components/Waveform';
import { VoiceStatus } from '../components/VoiceStatus';
import { ConversationHistory } from '../components/ConversationHistory';
import { ActionPreview } from '../components/ActionPreview';
import { useVoiceSession } from '../hooks/useVoiceSession';
import { useVoiceStore } from '../stores/voiceStore';
import { MessageSquare, FileText, FileSearch, FlaskConical, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const SHORTCUTS = [
  {
    icon: MessageSquare,
    label: 'Send a message',
    labelHi: 'संदेश भेजें',
    hint: '"Mummy ko message bhejo"',
    path: '/messages',
  },
  {
    icon: FileText,
    label: 'Fill a form',
    labelHi: 'फॉर्म भरें',
    hint: '"Pension ka form bharna hai"',
    path: '/forms',
  },
  {
    icon: FileSearch,
    label: 'Read a document',
    labelHi: 'दस्तावेज़ पढ़ें',
    hint: '"Mera bill kitna hai?"',
    path: '/documents',
  },
  {
    icon: FlaskConical,
    label: 'Speech Lab',
    labelHi: 'तुलना करें',
    hint: 'Compare listening modes',
    path: '/lab',
  },
];

export function HomePage() {
  const { toggleListening } = useVoiceSession();
  const conversationState = useVoiceStore((s) => s.conversationState);
  const navigate = useNavigate();
  const isIdle = conversationState === 'idle';

  return (
    <div className="max-w-2xl mx-auto px-gutter py-8 lg:py-12 space-y-10">
      {/* Editorial greeting */}
      {isIdle && (
        <div className="space-y-3 animate-fade-in">
          <p className="text-support text-ink-tertiary">Namaste · नमस्ते</p>
          <h1 className="font-editorial text-display text-forest leading-[1.1]">
            Life, at your pace.
          </h1>
          <p className="text-body-lg text-ink-secondary max-w-md">
            Speak in Hindi, English, or mix both freely.
            Take as long as you need — Swayam listens at your pace.
          </p>
        </div>
      )}

      {/* Voice workspace */}
      <div className="bg-surface rounded-xl border border-border-subtle p-6 lg:p-8 space-y-4">
        <Waveform />

        <div className="flex justify-center py-1">
          <MicButton onClick={toggleListening} />
        </div>

        <VoiceStatus />
        <ActionPreview />
      </div>

      <ConversationHistory />

      {/* Task shortcuts */}
      {isIdle && (
        <div className="space-y-4 animate-fade-in">
          <p className="text-support text-ink-tertiary">
            Or choose what you'd like to do
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {SHORTCUTS.map((item) => (
              <button
                key={item.path}
                onClick={() => navigate(item.path)}
                className="group flex items-start gap-3.5 p-4 rounded-lg border border-border-subtle bg-surface
                  hover:border-sage-300 hover:shadow-soft transition-all duration-250 text-left"
              >
                <div className="w-9 h-9 rounded-lg bg-sage-50 flex items-center justify-center flex-shrink-0 group-hover:bg-sage-100 transition-colors">
                  <item.icon className="w-[18px] h-[18px] text-forest" strokeWidth={1.75} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[0.875rem] font-medium text-ink">{item.label}</span>
                    <span className="text-[0.75rem] text-ink-faint">{item.labelHi}</span>
                  </div>
                  <p className="text-[0.75rem] text-ink-tertiary mt-0.5 truncate">{item.hint}</p>
                </div>
                <ArrowRight className="w-4 h-4 text-ink-faint group-hover:text-forest mt-1 transition-colors flex-shrink-0" strokeWidth={1.75} />
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
