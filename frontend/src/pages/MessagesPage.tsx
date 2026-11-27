import { useEffect, useState } from 'react';
import { MicButton } from '../components/MicButton';
import { Waveform } from '../components/Waveform';
import { VoiceStatus } from '../components/VoiceStatus';
import { ConversationHistory } from '../components/ConversationHistory';
import { ActionPreview } from '../components/ActionPreview';
import { useVoiceSession } from '../hooks/useVoiceSession';
import { api } from '../services/api';
import { Send, Inbox, User } from 'lucide-react';

interface MessageItem {
  id: string;
  recipient_name: string;
  content: string;
  status: string;
  created_at: string;
}

export function MessagesPage() {
  const { toggleListening, speak } = useVoiceSession();
  const [messages, setMessages] = useState<MessageItem[]>([]);
  const [contacts, setContacts] = useState<Record<string, unknown>[]>([]);
  const [showInbox, setShowInbox] = useState(false);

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
    <div className="max-w-lg mx-auto px-4 py-6 space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-swayam-700">
          Messages <span className="text-sm text-swayam-400">संदेश</span>
        </h2>
        <button
          onClick={() => setShowInbox(!showInbox)}
          className="flex items-center gap-1 text-sm text-swayam-600 bg-swayam-50 px-3 py-1.5 rounded-lg"
        >
          <Inbox className="w-4 h-4" />
          Inbox ({messages.length})
        </button>
      </div>

      {showInbox ? (
        <div className="space-y-3">
          <h3 className="text-sm font-medium text-gray-500">Sent Messages</h3>
          {messages.length === 0 ? (
            <p className="text-gray-400 text-sm text-center py-4">
              Koi message nahi bheja gaya hai abhi tak.
            </p>
          ) : (
            messages.map((msg) => (
              <div key={msg.id} className="bg-white rounded-xl border border-gray-100 p-4">
                <div className="flex items-center gap-2 mb-2">
                  <User className="w-4 h-4 text-gray-400" />
                  <span className="font-medium text-sm">{msg.recipient_name}</span>
                  <span className="ml-auto text-xs text-green-600 bg-green-50 px-2 py-0.5 rounded-full">
                    {msg.status}
                  </span>
                </div>
                <p className="text-sm text-gray-700">{msg.content}</p>
                <p className="text-xs text-gray-400 mt-2">
                  {new Date(msg.created_at).toLocaleString('hi-IN')}
                </p>
              </div>
            ))
          )}
        </div>
      ) : (
        <>
          <div className="bg-white rounded-xl border border-gray-100 p-4">
            <h3 className="text-sm font-medium text-gray-500 mb-3">Contacts</h3>
            <div className="flex flex-wrap gap-2">
              {contacts.map((c) => (
                <button
                  key={c.id as string}
                  className="flex items-center gap-1.5 bg-gray-50 hover:bg-swayam-50 px-3 py-2 rounded-lg text-sm transition-colors"
                  onClick={() => speak(`${c.name} ko message bhejna hai.`)}
                >
                  <span className="w-6 h-6 bg-swayam-100 rounded-full flex items-center justify-center text-xs text-swayam-600 font-medium">
                    {(c.name as string).charAt(0)}
                  </span>
                  {c.name as string}
                </button>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 space-y-4">
            <p className="text-center text-sm text-gray-500">
              Boliye: "Mummy ko message bhejo ki main ghar aa raha hoon"
            </p>
            <Waveform />
            <div className="flex justify-center">
              <MicButton onClick={toggleListening} />
            </div>
            <VoiceStatus />
            <ActionPreview />
          </div>

          <ConversationHistory />
        </>
      )}
    </div>
  );
}
