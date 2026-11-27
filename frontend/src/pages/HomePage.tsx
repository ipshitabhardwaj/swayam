import { MicButton } from '../components/MicButton';
import { Waveform } from '../components/Waveform';
import { VoiceStatus } from '../components/VoiceStatus';
import { ConversationHistory } from '../components/ConversationHistory';
import { ActionPreview } from '../components/ActionPreview';
import { useVoiceSession } from '../hooks/useVoiceSession';
import { useVoiceStore } from '../stores/voiceStore';
import { MessageSquare, FileText, FileSearch, FlaskConical } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export function HomePage() {
  const { toggleListening } = useVoiceSession();
  const conversationState = useVoiceStore((s) => s.conversationState);
  const navigate = useNavigate();

  const quickActions = [
    { icon: MessageSquare, label: 'Message bhejo', labelHi: 'संदेश भेजें', path: '/messages', color: 'bg-blue-50 text-blue-600' },
    { icon: FileText, label: 'Form bharo', labelHi: 'फॉर्म भरें', path: '/forms', color: 'bg-orange-50 text-orange-600' },
    { icon: FileSearch, label: 'Bill padho', labelHi: 'बिल पढ़ें', path: '/documents', color: 'bg-purple-50 text-purple-600' },
    { icon: FlaskConical, label: 'Compare', labelHi: 'तुलना करें', path: '/lab', color: 'bg-green-50 text-green-600' },
  ];

  return (
    <div className="max-w-lg mx-auto px-4 py-6 space-y-6">
      {conversationState === 'idle' && (
        <div className="text-center space-y-2">
          <h2 className="text-2xl font-bold text-swayam-700">
            Namaste! <span className="text-swayam-400">नमस्ते!</span>
          </h2>
          <p className="text-gray-500 text-sm">
            Aap Hindi, English ya dono mila kar baat kar sakte hain.
          </p>
          <p className="text-gray-400 text-xs">
            Speak in Hindi, English, or mix both freely.
          </p>
        </div>
      )}

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 space-y-4">
        <Waveform />

        <div className="flex justify-center">
          <MicButton onClick={toggleListening} />
        </div>

        <VoiceStatus />

        <ActionPreview />
      </div>

      <ConversationHistory />

      {conversationState === 'idle' && (
        <div className="space-y-3">
          <p className="text-sm text-gray-500 text-center">Ya ek shortcut chunein:</p>
          <div className="grid grid-cols-2 gap-3">
            {quickActions.map((action) => (
              <button
                key={action.path}
                onClick={() => navigate(action.path)}
                className={`${action.color} rounded-xl p-4 text-left transition-transform hover:scale-[1.02] active:scale-[0.98]`}
              >
                <action.icon className="w-5 h-5 mb-2" />
                <p className="text-sm font-medium">{action.label}</p>
                <p className="text-xs opacity-60">{action.labelHi}</p>
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="text-center text-xs text-gray-300 pb-4">
        <p>Swayam (स्वयं) · Technology that listens at your pace</p>
        <p className="mt-0.5">Your voice. Your way. Your independence.</p>
      </div>
    </div>
  );
}
