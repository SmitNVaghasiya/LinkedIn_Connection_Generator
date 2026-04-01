import { NavLink } from 'react-router-dom';
import { TrendingUp, Building2, Bot, Settings } from 'lucide-react';

const navItems = [
  { to: '/', label: 'Growth Hub', icon: TrendingUp },
  { to: '/targets', label: 'Targets & Companies', icon: Building2 },
  { to: '/claude', label: 'Claude Integration', icon: Bot },
];

const bottomNavItems = [
  { to: '/settings', label: 'Settings', icon: Settings },
];

export default function Sidebar() {
  return (
    <aside className="h-screen w-56 fixed left-0 top-0 z-50 bg-slate-50 border-r border-slate-200 flex flex-col py-4 px-3">
      {/* Logo */}
      <div className="px-2 mb-6">
        <h2 className="text-base font-black text-slate-900 tracking-tight">Growth Dashboard</h2>
        <p className="text-sm text-slate-400 font-medium mt-0.5">LinkedIn AI Outreach</p>
      </div>

      {/* Main Navigation */}
      <nav className="flex-1 space-y-0.5">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/'}
            className={({ isActive }) =>
              `px-3 py-2 flex items-center gap-2.5 rounded-lg transition-all duration-150 ${
                isActive
                  ? 'text-blue-600 bg-white shadow-sm font-semibold'
                  : 'text-slate-500 hover:bg-slate-100 hover:text-slate-800'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <item.icon className={`w-4 h-4 flex-shrink-0 ${isActive ? 'stroke-[2.5px]' : ''}`} />
                <span className="text-sm font-medium truncate">{item.label}</span>
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Bottom Navigation */}
      <div className="pt-3 border-t border-slate-200/60 space-y-0.5">
        {bottomNavItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `px-3 py-2 flex items-center gap-2.5 rounded-lg transition-all duration-150 ${
                isActive
                  ? 'text-blue-600 bg-white shadow-sm font-semibold'
                  : 'text-slate-500 hover:bg-slate-100 hover:text-slate-800'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <item.icon className={`w-4 h-4 flex-shrink-0 ${isActive ? 'stroke-[2.5px]' : ''}`} />
                <span className="text-sm font-medium">{item.label}</span>
              </>
            )}
          </NavLink>
        ))}
      </div>
    </aside>
  );
}
