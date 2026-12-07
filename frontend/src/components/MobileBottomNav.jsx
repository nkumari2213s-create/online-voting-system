import React from 'react';
import {
  LayoutDashboard,
  Vote,
  BarChart3,
  ShieldCheck,
  SlidersHorizontal,
} from 'lucide-react';

const MOBILE_NAV_ITEMS = [
  { id: 'dashboard', label: 'Overview', icon: LayoutDashboard },
  { id: 'vote', label: 'Vote', icon: Vote },
  { id: 'results', label: 'Results', icon: BarChart3 },
  { id: 'verify', label: 'Verify', icon: ShieldCheck },
  { id: 'admin', label: 'Admin', icon: SlidersHorizontal },
];

export default function MobileBottomNav({ activePage, onNavigate, user }) {
  return (
    <nav
      aria-label="Mobile bottom navigation"
      className="no-print fixed inset-x-0 bottom-0 z-30 border-t border-slate-200 bg-white/95 backdrop-blur-md lg:hidden"
      style={{
        paddingBottom: 'max(0.35rem, env(safe-area-inset-bottom, 0px))',
        paddingLeft: 'env(safe-area-inset-left, 0px)',
        paddingRight: 'env(safe-area-inset-right, 0px)',
      }}
    >
      <ul className="grid grid-cols-5">
        {MOBILE_NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activePage === item.id;
          const showOpenDot = item.id === 'vote' && user && !user.hasVoted && user.role !== 'admin';

          return (
            <li key={item.id}>
              <button
                type="button"
                onClick={() => onNavigate(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`relative flex min-h-[52px] w-full flex-col items-center justify-center gap-0.5 px-1 py-1.5 text-[11px] font-semibold transition-colors ${
                  isActive
                    ? 'text-blue-900'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                {isActive && (
                  <span
                    className="absolute inset-x-3 top-0 h-0.5 rounded-full bg-blue-800"
                    aria-hidden="true"
                  />
                )}
                <span className="relative">
                  <Icon
                    className={`h-5 w-5 ${isActive ? 'text-blue-800' : 'text-slate-400'}`}
                    aria-hidden="true"
                  />
                  {showOpenDot && (
                    <span
                      className="absolute -right-1 -top-0.5 h-2 w-2 rounded-full bg-orange-500 ring-2 ring-white"
                      aria-hidden="true"
                    />
                  )}
                </span>
                <span className="truncate">{item.label}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
