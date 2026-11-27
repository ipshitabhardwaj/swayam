import { NavLink, Outlet, useLocation } from 'react-router-dom';
import {
  Home, MessageSquare, FileText, FileSearch, FlaskConical,
  Settings, HelpCircle, User,
} from 'lucide-react';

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

function SidebarLink({ to, icon: Icon, label, labelHi }: {
  to: string; icon: typeof Home; label: string; labelHi: string;
}) {
  return (
    <NavLink
      to={to}
      end={to === '/'}
      className={({ isActive }) =>
        `group flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-250
        ${isActive
          ? 'bg-sage-200/60 text-forest'
          : 'text-ink-secondary hover:bg-sage-50 hover:text-forest'
        }`
      }
      aria-label={label}
    >
      <Icon className="w-[18px] h-[18px] flex-shrink-0" strokeWidth={1.75} />
      <div className="flex flex-col min-w-0">
        <span className="text-[0.8125rem] font-medium leading-tight">{label}</span>
        <span className="text-[0.6875rem] text-ink-tertiary leading-tight">{labelHi}</span>
      </div>
    </NavLink>
  );
}


export function Layout() {
  const location = useLocation();

  return (
    <div className="min-h-screen bg-canvas flex">
      {/* Desktop sidebar */}
      <aside className="hidden lg:flex flex-col w-[var(--sidebar-width)] border-r border-border-subtle bg-surface/80 backdrop-blur-sm fixed h-full z-30">
        <div className="p-5 pb-6">
          <NavLink to="/" className="flex items-center gap-2.5 group" aria-label="Swayam home">
            <div className="w-8 h-8 rounded-lg bg-forest flex items-center justify-center transition-transform group-hover:scale-105">
              <svg viewBox="0 0 32 32" className="w-6 h-6" fill="none">
                <path d="M6 16C6 16 9 8 16 8C23 8 26 16 26 16" stroke="#DCE8D8" strokeWidth="2.5" strokeLinecap="round"/>
                <path d="M4 16C4 16 8.5 5 16 5C23.5 5 28 16 28 16" stroke="#DCE8D8" strokeWidth="1.5" strokeLinecap="round" opacity="0.4"/>
                <circle cx="16" cy="21" r="3.5" fill="#B96549"/>
                <path d="M16 24.5V28" stroke="#DCE8D8" strokeWidth="2" strokeLinecap="round"/>
              </svg>
            </div>
            <div className="flex flex-col">
              <span className="text-[0.9375rem] font-semibold text-forest leading-tight tracking-tight">Swayam</span>
              <span className="text-[0.6875rem] text-ink-tertiary leading-tight">स्वयं</span>
            </div>
          </NavLink>
        </div>

        <nav className="flex-1 px-3 space-y-6 overflow-y-auto" aria-label="Main navigation">
          <div className="space-y-0.5">
            <p className="px-3 pb-1 text-[0.6875rem] font-medium text-ink-faint uppercase tracking-wider">Everyday</p>
            {NAV_MAIN.map((item) => (
              <SidebarLink key={item.to} {...item} />
            ))}
          </div>
          <div className="space-y-0.5">
            <p className="px-3 pb-1 text-[0.6875rem] font-medium text-ink-faint uppercase tracking-wider">Tools</p>
            {NAV_TOOLS.map((item) => (
              <SidebarLink key={item.to} {...item} />
            ))}
          </div>
        </nav>

        <div className="p-3 border-t border-border-subtle">
          <NavLink
            to="/settings"
            className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-ink-secondary hover:bg-sage-50 transition-colors"
          >
            <div className="w-7 h-7 rounded-full bg-sage-100 flex items-center justify-center">
              <User className="w-3.5 h-3.5 text-forest" strokeWidth={2} />
            </div>
            <span className="text-support">Profile</span>
          </NavLink>
        </div>
      </aside>

      {/* Main content area */}
      <div className="flex-1 lg:ml-[var(--sidebar-width)] flex flex-col min-h-screen">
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
          <NavLink
            to="/help"
            className="p-2 rounded-lg text-ink-tertiary hover:text-forest hover:bg-sage-50 transition-colors"
            aria-label="Help"
          >
            <HelpCircle className="w-5 h-5" strokeWidth={1.75} />
          </NavLink>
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
    </div>
  );
}
