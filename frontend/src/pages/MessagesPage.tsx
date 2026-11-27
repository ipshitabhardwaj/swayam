import { useEffect, useState } from 'react';
import { MicButton } from '../components/MicButton';
import { Waveform } from '../components/Waveform';
import { VoiceStatus } from '../components/VoiceStatus';
import { ConversationHistory } from '../components/ConversationHistory';
import { ActionPreview } from '../components/ActionPreview';
import { useVoiceSession } from '../hooks/useVoiceSession';
import { api } from '../services/api';
import { Inbox, Check, Clock } from 'lucide-react';

interface MessageItem {
  id: string;
  recipient_name: string;
  content: string;
  status: string;
  created_at: string;
}

const AVATAR_COLORS = [
  'bg-sage-200 text-forest',
  'bg-terra-light text-terra',
  'bg-status-info-light text-status-info',
  'bg-status-warning-light text-status-warning',
  'bg-status-success-light text-status-success',
  'bg-sage-100 text-forest',
];

function getAvatarColor(name: string) {
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
}

export function MessagesPage() {
  const { toggleListening, speak } = useVoiceSession();
  const [messages, setMessages] = useState<MessageItem[]>([]);
  const [contacts, setContacts] = useState<Record<string, unknown>[]>([]);
  const [view, setView] = useState<'compose' | 'inbox'>('compose');

  useEffect(() => {
    api.getContacts().then(setContacts).catch(console.error);
    api.getMessages().then((m) => setMessages(m as unknown as MessageItem[])).catch(console.error);
    const interval = setInterval(() => {
      api.getMessages().then((m) => setMessages(m as unknown as MessageItem[])).catch(console.error);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    speak('Aap kisko message bhejna chahte hain? Boliye ya contact chuniye.');
  }, []);

  return (
    <div className="max-w-2xl mx-auto px-gutter py-8 space-y-6">
      {/* Header with view toggle */}
      <div className="flex items-end justify-between">
        <div>
          <h1 className="font-editorial text-title text-forest">Messages</h1>
          <p className="text-support text-ink-tertiary mt-0.5">संदेश</p>
        </div>
        <div className="flex gap-1 bg-sage-50 rounded-lg p-0.5">
          <button
            onClick={() => setView('compose')}
            className={`text-support font-medium px-3 py-1.5 rounded-md transition-all duration-250
              ${view === 'compose' ? 'bg-surface text-forest shadow-soft' : 'text-ink-tertiary hover:text-ink-secondary'}`}
          >
            Compose
          </button>
          <button
            onClick={() => setView('inbox')}
            className={`text-support font-medium px-3 py-1.5 rounded-md transition-all duration-250 flex items-center gap-1.5
              ${view === 'inbox' ? 'bg-surface text-forest shadow-soft' : 'text-ink-tertiary hover:text-ink-secondary'}`}
          >
            <Inbox className="w-3.5 h-3.5" strokeWidth={2} />
            Sent {messages.length > 0 && <span className="text-[0.6875rem] bg-sage-200 text-forest px-1.5 py-0 rounded-full">{messages.length}</span>}
          </button>
        </div>
      </div>

      {view === 'inbox' ? (
        <div className="space-y-2">
          {messages.length === 0 ? (
            <div className="text-center py-16 space-y-2">
              <Inbox className="w-8 h-8 text-ink-faint mx-auto" strokeWidth={1.5} />
              <p className="text-body text-ink-secondary">Your messages will appear here</p>
              <p className="text-support text-ink-tertiary">Messages sent through voice go to the demo inbox</p>
            </div>
          ) : (
            messages.map((msg) => (
              <div key={msg.id} className="bg-surface rounded-lg border border-border-subtle p-4 animate-fade-in">
                <div className="flex items-center gap-3 mb-2">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-[0.75rem] font-semibold ${getAvatarColor(msg.recipient_name)}`}>
                    {msg.recipient_name.charAt(0)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <span className="text-[0.875rem] font-medium text-ink">{msg.recipient_name}</span>
                    <div className="flex items-center gap-1 text-[0.6875rem] text-ink-faint">
                      <Clock className="w-3 h-3" strokeWidth={2} />
                      {new Date(msg.created_at).toLocaleString('hi-IN', { hour: '2-digit', minute: '2-digit', day: 'numeric', month: 'short' })}
                    </div>
                  </div>
                  <div className="flex items-center gap-1 text-[0.6875rem] text-status-success bg-status-success-light px-2 py-0.5 rounded">
                    <Check className="w-3 h-3" strokeWidth={2.5} />
                    Sent
                  </div>
                </div>
                <p className="text-[0.875rem] text-ink-secondary pl-11">{msg.content}</p>
              </div>
            ))
          )}
        </div>
      ) : (
        <div className="space-y-6">
          {/* Contacts */}
          <div>
            <p className="text-label text-ink-faint uppercase mb-2.5">Contacts</p>
            <div className="flex flex-wrap gap-2">
              {contacts.map((c) => (
                <button
                  key={c.id as string}
                  className="flex items-center gap-2 bg-surface border border-border-subtle hover:border-sage-300
                    px-3 py-2 rounded-lg transition-all duration-250 group"
                  onClick={() => speak(`${c.name} ko message bhejna hai.`)}
                >
                  <div className={`w-7 h-7 rounded-full flex items-center justify-center text-[0.6875rem] font-semibold ${getAvatarColor(c.name as string)}`}>
                    {(c.name as string).charAt(0)}
                  </div>
                  <span className="text-[0.8125rem] font-medium text-ink group-hover:text-forest transition-colors">{c.name as string}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Voice compose area */}
          <div className="bg-surface rounded-xl border border-border-subtle p-6 space-y-4">
            <p className="text-support text-ink-tertiary text-center">
              Say something like: "Mummy ko message bhejo ki main ghar aa raha hoon"
            </p>
            <Waveform />
            <div className="flex justify-center py-1">
              <MicButton onClick={toggleListening} size="compact" />
            </div>
            <VoiceStatus />
            <ActionPreview />
          </div>

          <ConversationHistory />
        </div>
      )}
    </div>
  );
}
