import { HelpCircle, Mic, MessageSquare, FileText, FileSearch, FlaskConical, Shield, Info } from 'lucide-react';

export function HelpPage() {
  return (
    <div className="max-w-lg mx-auto px-4 py-6 space-y-6">
      <h2 className="text-xl font-bold text-swayam-700">
        Help <span className="text-sm text-swayam-400">मदद</span>
      </h2>

      <div className="bg-white rounded-xl border border-gray-100 p-4 space-y-3">
        <h3 className="font-medium text-swayam-700 flex items-center gap-2">
          <Info className="w-4 h-4" /> About Swayam
        </h3>
        <p className="text-sm text-gray-600">
          Swayam (स्वयं) is an adaptive voice-first platform that helps people with motor
          disabilities and speech differences complete everyday digital tasks independently.
        </p>
        <p className="text-sm text-gray-600">
          Unlike conventional voice interfaces, Swayam adapts to your natural speaking pace
          and continues listening through natural pauses instead of cutting you off.
        </p>
      </div>

      <div className="space-y-3">
        <h3 className="font-medium text-sm text-gray-500">Voice Commands / बोलने के तरीके</h3>

        <HelpCard icon={Mic} title="General" commands={[
          { hi: '"Help" ya "Madad"', en: 'Get help' },
          { hi: '"Dobara bolo"', en: 'Repeat last response' },
          { hi: '"Dheere bolo"', en: 'Speak slower' },
          { hi: '"Cancel karo"', en: 'Cancel current action' },
          { hi: '"Haan" / "Bhej do"', en: 'Confirm action' },
          { hi: '"Maine bolna khatam kiya"', en: 'Signal end of speech' },
        ]} />

        <HelpCard icon={MessageSquare} title="Messages" commands={[
          { hi: '"Mummy ko message bhejo ki..."', en: 'Send a message' },
          { hi: '"Nahi, likho [new message]"', en: 'Correct message' },
          { hi: '"Papa ko bhejo instead"', en: 'Change recipient' },
        ]} />

        <HelpCard icon={FileText} title="Forms" commands={[
          { hi: '"Pension ka form bharna hai"', en: 'Start form' },
          { hi: '"Umar 63 kar do"', en: 'Correct a field' },
          { hi: '"Pichla answer badlo"', en: 'Go back' },
        ]} />

        <HelpCard icon={FileSearch} title="Documents" commands={[
          { hi: '"Mera bill samjhao"', en: 'Explain bill' },
          { hi: '"Kitne rupaye hain?"', en: 'Ask about amount' },
          { hi: '"Due date kya hai?"', en: 'Ask about dates' },
        ]} />
      </div>

      <div className="bg-green-50 rounded-xl border border-green-100 p-4">
        <h3 className="font-medium text-green-700 flex items-center gap-2">
          <Shield className="w-4 h-4" /> Privacy
        </h3>
        <ul className="text-sm text-green-600 mt-2 space-y-1">
          <li>• Audio is not stored by default</li>
          <li>• All processing happens locally</li>
          <li>• No API keys required for core features</li>
          <li>• You can delete your profile anytime</li>
          <li>• Documents are not uploaded externally</li>
        </ul>
      </div>

      <div className="text-center text-xs text-gray-300 pb-4">
        <p>Swayam (स्वयं) v0.1.0</p>
        <p>Team Cygnus · Wispr Flow × Build for Bharat</p>
      </div>
    </div>
  );
}

function HelpCard({ icon: Icon, title, commands }: {
  icon: any;
  title: string;
  commands: { hi: string; en: string }[];
}) {
  return (
    <div className="bg-white rounded-xl border border-gray-100 p-4">
      <h4 className="font-medium text-sm text-gray-700 flex items-center gap-2 mb-2">
        <Icon className="w-4 h-4 text-swayam-500" /> {title}
      </h4>
      <div className="space-y-1.5">
        {commands.map((cmd, i) => (
          <div key={i} className="flex justify-between text-xs">
            <span className="text-swayam-700 font-medium">{cmd.hi}</span>
            <span className="text-gray-400">{cmd.en}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
