import { NavLink, Outlet } from 'react-router-dom';
import { Home, MessageSquare, FileText, FileSearch, FlaskConical, Settings, HelpCircle } from 'lucide-react';

const NAV_ITEMS = [
  { to: '/', icon: Home, label: 'Home', labelHi: 'होम' },
  { to: '/messages', icon: MessageSquare, label: 'Messages', labelHi: 'संदेश' },
  { to: '/forms', icon: FileText, label: 'Forms', labelHi: 'फॉर्म' },
  { to: '/documents', icon: FileSearch, label: 'Documents', labelHi: 'दस्तावेज़' },
  { to: '/lab', icon: FlaskConical, label: 'Lab', labelHi: 'लैब' },
  { to: '/settings', icon: Settings, label: 'Settings', labelHi: 'सेटिंग' },
];

export function Layout() {
  return (
    <div className="min-h-screen bg-warm-50 flex flex-col">
      <header className="bg-white border-b border-gray-100 px-4 py-3 flex items-center justify-between">
        <NavLink to="/" className="flex items-center gap-2">
          <div className="w-8 h-8 bg-swayam-500 rounded-lg flex items-center justify-center">
            <span className="text-white font-bold text-sm">स्व</span>
          </div>
          <div>
            <h1 className="text-lg font-bold text-swayam-700 leading-tight">
              Swayam <span className="text-sm font-normal text-swayam-400">स्वयं</span>
            </h1>
          </div>
        </NavLink>
        <NavLink
          to="/help"
          className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
          aria-label="Help"
        >
          <HelpCircle className="w-5 h-5 text-gray-500" />
        </NavLink>
      </header>

      <main className="flex-1 overflow-y-auto" role="main">
        <Outlet />
      </main>

      <nav
        className="bg-white border-t border-gray-100 px-2 py-2 flex justify-around"
        role="navigation"
        aria-label="Main navigation"
      >
        {NAV_ITEMS.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-lg transition-colors min-w-[56px]
              ${isActive
                ? 'text-swayam-600 bg-swayam-50'
                : 'text-gray-400 hover:text-gray-600 hover:bg-gray-50'
              }`
            }
            aria-label={item.label}
          >
            <item.icon className="w-5 h-5" />
            <span className="text-[10px] font-medium">{item.label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
