import { useState, useEffect } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  Home, MessageSquare, FileText, FileSearch, FlaskConical,
  Settings, HelpCircle, User, Send, MessageCircle, X,
} from 'lucide-react';
import { ConversationHistory } from './ConversationHistory';
import { ActionPreview } from './ActionPreview';
import { useVoiceSession } from '../hooks/useVoiceSession';
import { useVoiceStore } from '../stores/voiceStore';

const NAV_MAIN = [
  { to: '/', icon: Home, label: 'Home', labelHi: 'होम' },
  { to: '/messages', icon: MessageSquare, label: 'Messages', labelHi: 'संदेश' },
  { to: '/forms', icon: FileText, label: 'Forms', labelHi: 'फॉर्म' },
  { to: '/documents', icon: FileSearch, label: 'Documents', labelHi: 'दस्तावेज़' },
];

const NAV_TOOLS = [
  { to: '/lab', icon: FlaskConical, label: 'Speech Lab', labelHi: 'लैब' },
  { to: '/settings', icon: Settings, label: 'Settings', labelHi: 'सेटिंग' },
  { to: '/help', icon: HelpCircle, label: 'Help', labelHi: 'मदद' },
];

function SidebarLink({ to, icon: Icon, label }: {
  to: string; icon: typeof Home; label: string;
}) {
  return (
    <NavLink
      to={to}
      end={to === '/'}
      className={({ isActive }) =>
        `group flex items-center gap-2.5 px-2.5 py-2 rounded-lg transition-all duration-250
        ${isActive
          ? 'bg-sage-200/60 text-forest'
          : 'text-ink-secondary hover:bg-sage-50 hover:text-forest'
        }`
      }
      aria-label={label}
    >
      <Icon className="w-[17px] h-[17px] flex-shrink-0" strokeWidth={1.75} />
      <span className="text-[0.8125rem] font-medium leading-tight">{label}</span>
    </NavLink>
  );
}

function ChatPanel() {
  const { toggleListening, sendText, isProcessing } = useVoiceSession();
  const turns = useVoiceStore((s) => s.turns);
  const [textInput, setTextInput] = useState('');

  return (
    <div className="flex flex-col h-full">
      <div className="px-4 py-3 border-b border-border-subtle flex items-center gap-2">
        <MessageCircle className="w-4 h-4 text-forest" strokeWidth={2} />
        <span className="text-[0.8125rem] font-semibold text-forest">Swayam Assistant</span>
        <span className="text-[0.6875rem] text-ink-faint">· स्वयं</span>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3">
        {turns.length === 0 ? (
          <div className="text-center py-8 space-y-2">
            <div className="w-10 h-10 rounded-full bg-sage-50 flex items-center justify-center mx-auto">
              <MessageCircle className="w-5 h-5 text-forest" strokeWidth={1.5} />
            </div>
            <p className="text-[0.8125rem] text-ink-secondary">Conversation will appear here</p>
            <p className="text-[0.6875rem] text-ink-faint">Use the mic or type below</p>
          </div>
        ) : (
          <ConversationHistory />
        )}
        <ActionPreview />
      </div>

      <div className="border-t border-border-subtle p-3">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (textInput.trim() && !isProcessing) {
              sendText(textInput);
              setTextInput('');
            }
          }}
          className="flex items-center gap-2"
        >
          <input
            type="text"
            value={textInput}
            onChange={(e) => setTextInput(e.target.value)}
            placeholder="Type a command…"
            disabled={isProcessing}
            className="flex-1 px-3 py-2 rounded-lg border border-border-subtle bg-canvas text-[0.8125rem] text-ink
              placeholder:text-ink-faint focus:outline-none focus:border-forest focus:ring-1 focus:ring-forest/20
              disabled:opacity-50 transition-colors"
          />
          <button
            type="submit"
            disabled={!textInput.trim() || isProcessing}
            className="p-2 rounded-lg bg-forest text-white disabled:opacity-30 hover:bg-forest-hover transition-colors flex-shrink-0"
            aria-label="Send"
          >
            <Send className="w-3.5 h-3.5" strokeWidth={2} />
          </button>
        </form>
      </div>
    </div>
  );
}

export function Layout() {
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileChat, setMobileChat] = useState(false);

  useEffect(() => {
    const handler = (e: Event) => {
      const target = (e as CustomEvent).detail?.target;
      if (target) navigate(target);
    };
    window.addEventListener('swayam:navigate', handler);
    return () => window.removeEventListener('swayam:navigate', handler);
  }, [navigate]);

  return (
    <div className="min-h-screen bg-canvas flex">
      {/* Desktop sidebar — narrower */}
      <aside className="hidden lg:flex flex-col w-[200px] border-r border-border-subtle bg-surface/80 backdrop-blur-sm fixed h-full z-30">
        <div className="p-4 pb-5">
          <NavLink to="/" className="flex items-center gap-2 group" aria-label="Swayam home">
            <div className="w-7 h-7 rounded-lg bg-forest flex items-center justify-center transition-transform group-hover:scale-105">
              <svg viewBox="0 0 32 32" className="w-5 h-5" fill="none">
                <path d="M6 16C6 16 9 8 16 8C23 8 26 16 26 16" stroke="#DCE8D8" strokeWidth="2.5" strokeLinecap="round"/>
                <circle cx="16" cy="21" r="3.5" fill="#B96549"/>
                <path d="M16 24.5V28" stroke="#DCE8D8" strokeWidth="2" strokeLinecap="round"/>
              </svg>
            </div>
            <div className="flex flex-col">
              <span className="text-[0.875rem] font-semibold text-forest leading-tight tracking-tight">Swayam</span>
              <span className="text-[0.625rem] text-ink-tertiary leading-tight">स्वयं</span>
            </div>
          </NavLink>
        </div>

        <nav className="flex-1 px-2.5 space-y-5 overflow-y-auto" aria-label="Main navigation">
          <div className="space-y-0.5">
            <p className="px-2.5 pb-1 text-[0.625rem] font-medium text-ink-faint uppercase tracking-wider">Everyday</p>
            {NAV_MAIN.map((item) => (
              <SidebarLink key={item.to} {...item} />
            ))}
          </div>
          <div className="space-y-0.5">
            <p className="px-2.5 pb-1 text-[0.625rem] font-medium text-ink-faint uppercase tracking-wider">Tools</p>
            {NAV_TOOLS.map((item) => (
              <SidebarLink key={item.to} {...item} />
            ))}
          </div>
        </nav>

        <div className="p-2.5 border-t border-border-subtle">
          <NavLink
            to="/settings"
            className="flex items-center gap-2 px-2.5 py-2 rounded-lg text-ink-secondary hover:bg-sage-50 transition-colors"
          >
            <div className="w-6 h-6 rounded-full bg-sage-100 flex items-center justify-center">
              <User className="w-3 h-3 text-forest" strokeWidth={2} />
            </div>
            <span className="text-[0.75rem]">Profile</span>
          </NavLink>
        </div>
      </aside>

      {/* Main content — between sidebar and chat panel */}
      <div className="flex-1 lg:ml-[200px] lg:mr-[340px] flex flex-col min-h-screen">
        {/* Mobile header */}
        <header className="lg:hidden bg-surface/90 backdrop-blur-sm border-b border-border-subtle px-4 py-3 flex items-center justify-between sticky top-0 z-20">
          <NavLink to="/" className="flex items-center gap-2" aria-label="Swayam home">
            <div className="w-7 h-7 rounded-md bg-forest flex items-center justify-center">
              <svg viewBox="0 0 32 32" className="w-5 h-5" fill="none">
                <path d="M6 16C6 16 9 8 16 8C23 8 26 16 26 16" stroke="#DCE8D8" strokeWidth="2.5" strokeLinecap="round"/>
                <circle cx="16" cy="21" r="3.5" fill="#B96549"/>
                <path d="M16 24.5V28" stroke="#DCE8D8" strokeWidth="2" strokeLinecap="round"/>
              </svg>
            </div>
            <span className="text-[0.9375rem] font-semibold text-forest tracking-tight">Swayam</span>
          </NavLink>
          <div className="flex items-center gap-1">
            <button
              onClick={() => setMobileChat(!mobileChat)}
              className={`p-2 rounded-lg transition-colors ${mobileChat ? 'bg-forest text-white' : 'text-ink-tertiary hover:text-forest hover:bg-sage-50'}`}
              aria-label="Toggle chat"
            >
              <MessageCircle className="w-5 h-5" strokeWidth={1.75} />
            </button>
            <NavLink
              to="/help"
              className="p-2 rounded-lg text-ink-tertiary hover:text-forest hover:bg-sage-50 transition-colors"
              aria-label="Help"
            >
              <HelpCircle className="w-5 h-5" strokeWidth={1.75} />
            </NavLink>
          </div>
        </header>

        <main className="flex-1" role="main">
          <Outlet />
        </main>

        {/* Mobile bottom navigation */}
        <nav
          className="lg:hidden bg-surface/90 backdrop-blur-sm border-t border-border-subtle px-2 pb-[env(safe-area-inset-bottom)] flex justify-around items-center sticky bottom-0 z-20"
          role="navigation"
          aria-label="Main navigation"
        >
          {[...NAV_MAIN.slice(0, 4), { to: '/lab', icon: FlaskConical, label: 'Lab', labelHi: 'लैब' }].map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive: active }) =>
                `flex flex-col items-center gap-0.5 py-2 px-3 rounded-lg transition-colors min-w-[52px]
                ${active ? 'text-forest' : 'text-ink-tertiary'}`
              }
              aria-label={item.label}
            >
              <item.icon className="w-5 h-5" strokeWidth={location.pathname === item.to || (item.to === '/' && location.pathname === '/') ? 2 : 1.75} />
              <span className="text-[0.625rem] font-medium">{item.label}</span>
            </NavLink>
          ))}
        </nav>
      </div>

      {/* Desktop chat panel — always visible on right */}
      <aside className="hidden lg:flex flex-col w-[340px] border-l border-border-subtle bg-surface/80 backdrop-blur-sm fixed right-0 h-full z-30">
        <ChatPanel />
      </aside>

      {/* Mobile chat overlay */}
      {mobileChat && (
        <div className="lg:hidden fixed inset-0 z-40 flex flex-col">
          <div className="absolute inset-0 bg-black/30" onClick={() => setMobileChat(false)} />
          <div className="relative mt-auto bg-surface rounded-t-2xl h-[75vh] flex flex-col shadow-elevated animate-slide-up">
            <button
              onClick={() => setMobileChat(false)}
              className="absolute top-3 right-3 p-1.5 rounded-lg text-ink-tertiary hover:text-ink hover:bg-sage-50 transition-colors z-10"
              aria-label="Close chat"
            >
              <X className="w-4 h-4" strokeWidth={2} />
            </button>
            <ChatPanel />
          </div>
        </div>
      )}
    </div>
  );
}
