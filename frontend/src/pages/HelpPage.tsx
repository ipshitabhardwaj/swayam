import { useState } from 'react';
import { Mic, MessageSquare, FileText, FileSearch, Shield, ChevronDown } from 'lucide-react';

const COMMAND_GROUPS = [
  {
    icon: Mic,
    title: 'General commands',
    commands: [
      { voice: '"Help" / "Madad"', action: 'Get help' },
      { voice: '"Dobara bolo"', action: 'Repeat last response' },
      { voice: '"Dheere bolo"', action: 'Speak slower' },
      { voice: '"Cancel karo"', action: 'Cancel current action' },
      { voice: '"Haan" / "Bhej do"', action: 'Confirm action' },
      { voice: '"Maine bolna khatam kiya"', action: 'Signal end of speech' },
    ],
  },
  {
    icon: MessageSquare,
    title: 'Messages',
    commands: [
      { voice: '"Mummy ko message bhejo ki…"', action: 'Send a message' },
      { voice: '"Nahi, likho [new text]"', action: 'Correct message' },
      { voice: '"Papa ko bhejo instead"', action: 'Change recipient' },
    ],
  },
  {
    icon: FileText,
    title: 'Forms',
    commands: [
      { voice: '"Pension ka form bharna hai"', action: 'Start form' },
      { voice: '"Umar 63 kar do"', action: 'Correct a field' },
      { voice: '"Pichla answer badlo"', action: 'Go back' },
    ],
  },
  {
    icon: FileSearch,
    title: 'Documents',
    commands: [
      { voice: '"Mera bill samjhao"', action: 'Explain bill' },
      { voice: '"Kitne rupaye hain?"', action: 'Ask about amount' },
      { voice: '"Due date kya hai?"', action: 'Ask about dates' },
    ],
  },
];

export function HelpPage() {
  const [openGroup, setOpenGroup] = useState<number | null>(0);

  return (
    <div className="max-w-2xl mx-auto px-gutter py-8 space-y-6">
      <div>
        <h1 className="font-editorial text-title text-forest">Help</h1>
        <p className="text-support text-ink-tertiary mt-0.5">मदद</p>
      </div>

      {/* About */}
      <div className="bg-surface rounded-xl border border-border-subtle p-5 space-y-3">
        <h2 className="text-heading text-ink font-editorial">About Swayam</h2>
        <p className="text-body text-ink-secondary">
          Swayam (स्वयं) is an adaptive voice-first platform that helps people with motor
          disabilities and speech differences complete everyday digital tasks independently.
        </p>
        <p className="text-body text-ink-secondary">
          Unlike conventional voice interfaces, Swayam adapts to your natural speaking pace
          and continues listening through natural pauses instead of cutting you off.
        </p>
      </div>

      {/* Voice commands */}
      <div>
        <h2 className="text-label text-ink-faint uppercase mb-3">Voice commands</h2>
        <div className="space-y-2">
          {COMMAND_GROUPS.map((group, idx) => (
            <div key={idx} className="bg-surface rounded-xl border border-border-subtle overflow-hidden">
              <button
                onClick={() => setOpenGroup(openGroup === idx ? null : idx)}
                className="w-full flex items-center gap-3 px-4 py-3.5 text-left hover:bg-sage-50/50 transition-colors"
              >
                <div className="w-7 h-7 rounded bg-sage-50 flex items-center justify-center flex-shrink-0">
                  <group.icon className="w-3.5 h-3.5 text-forest" strokeWidth={2} />
                </div>
                <span className="flex-1 text-[0.875rem] font-medium text-ink">{group.title}</span>
                <ChevronDown
                  className={`w-4 h-4 text-ink-faint transition-transform duration-250 ${openGroup === idx ? 'rotate-180' : ''}`}
                  strokeWidth={2}
                />
              </button>
              {openGroup === idx && (
                <div className="px-4 pb-3 animate-fade-in">
                  <div className="border-t border-border-subtle pt-3 space-y-2">
                    {group.commands.map((cmd, i) => (
                      <div key={i} className="flex items-baseline justify-between gap-4">
                        <span className="text-[0.8125rem] text-forest font-medium">{cmd.voice}</span>
                        <span className="text-[0.75rem] text-ink-faint whitespace-nowrap">{cmd.action}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Privacy */}
      <div className="bg-status-success-light/50 rounded-xl border border-sage-200 p-5">
        <div className="flex items-center gap-2.5 mb-3">
          <Shield className="w-4 h-4 text-status-success" strokeWidth={2} />
          <h3 className="text-[0.875rem] font-medium text-status-success">Privacy and safety</h3>
        </div>
        <ul className="space-y-1.5 text-[0.8125rem] text-ink-secondary">
          <li className="flex items-start gap-2">
            <span className="text-status-success mt-1.5 text-[0.5rem]">●</span>
            Audio is not stored by default
          </li>
          <li className="flex items-start gap-2">
            <span className="text-status-success mt-1.5 text-[0.5rem]">●</span>
            All processing happens locally
          </li>
          <li className="flex items-start gap-2">
            <span className="text-status-success mt-1.5 text-[0.5rem]">●</span>
            No API keys required for core features
          </li>
          <li className="flex items-start gap-2">
            <span className="text-status-success mt-1.5 text-[0.5rem]">●</span>
            Delete your profile anytime from Settings
          </li>
          <li className="flex items-start gap-2">
            <span className="text-status-success mt-1.5 text-[0.5rem]">●</span>
            Documents are never uploaded externally
          </li>
        </ul>
      </div>

      {/* Footer */}
      <div className="text-center space-y-1 pb-4">
        <p className="text-support text-ink-faint">Swayam (स्वयं) v0.1.0</p>
        <p className="text-[0.6875rem] text-ink-faint">Team Cygnus · Wispr Flow × Build for Bharat</p>
      </div>
    </div>
  );
}
