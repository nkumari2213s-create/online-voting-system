import React from 'react';
import {
  LayoutDashboard,
  Vote,
  BarChart3,
  ShieldCheck,
  SlidersHorizontal,
  X,
  Landmark,
  Lock,
  RotateCcw,
} from 'lucide-react';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Election Overview', icon: LayoutDashboard, group: 'Portal' },
  { id: 'vote', label: 'Cast Your Vote', icon: Vote, group: 'Portal' },
  { id: 'results', label: 'Live Results', icon: BarChart3, group: 'Analytics' },
  { id: 'verify', label: 'Verify Receipt', icon: ShieldCheck, group: 'Analytics' },
  { id: 'admin', label: 'Admin Control', icon: SlidersHorizontal, group: 'Governance' },
];

export default function Sidebar({
  activePage,
  onNavigate,
  user,
  mobileOpen,
  onCloseMobile,
  staticMode,
  onResetDemo,
}) {
  const groups = ['Portal', 'Analytics', 'Governance'];

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/50 backdrop-blur-[1px] lg:hidden"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      <aside
        aria-label="Primary navigation"
        className={`no-print fixed inset-y-0 left-0 z-50 flex w-72 max-w-[85vw] flex-col border-r border-slate-200 bg-white transition-transform duration-200 lg:static lg:z-auto lg:w-64 lg:translate-x-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-slate-200 px-5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-900 text-white">
              <Landmark className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <span className="block font-display text-sm font-bold tracking-tight text-slate-900">
                CivicVote India
              </span>
              <span className="block text-[11px] font-medium text-slate-500">
                Digital Ballot Portal
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation menu"
            className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900 lg:hidden"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Subtle Indian Tricolor civic accent bar */}
        <div className="grid h-1 w-full grid-cols-3" aria-hidden="true">
          <div className="bg-orange-600" />
          <div className="bg-slate-100" />
          <div className="bg-emerald-600" />
        </div>

        <nav className="flex-1 space-y-6 overflow-y-auto px-3 py-5">
          {groups.map((group) => (
            <div key={group}>
              <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                {group}
              </p>
              <ul className="space-y-1">
                {NAV_ITEMS.filter((item) => item.group === group).map((item) => {
                  const Icon = item.icon;
                  const isActive = activePage === item.id;
                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => {
                          onNavigate(item.id);
                          onCloseMobile();
                        }}
                        aria-current={isActive ? 'page' : undefined}
                        className={`flex min-h-[44px] w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-medium transition-colors ${
                          isActive
                            ? 'bg-blue-50 text-blue-900 ring-1 ring-blue-200'
                            : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                        }`}
                      >
                        <Icon
                          className={`h-4 w-4 shrink-0 ${
                            isActive ? 'text-blue-700' : 'text-slate-400'
                          }`}
                          aria-hidden="true"
                        />
                        <span>{item.label}</span>
                        {item.id === 'vote' && user && !user.hasVoted && user.role !== 'admin' && (
                          <span className="ml-auto inline-flex items-center rounded-full bg-orange-100 px-2 py-0.5 text-[10px] font-semibold text-orange-800">
                            Open
                          </span>
                        )}
                        {item.id === 'vote' && user?.hasVoted && (
                          <span className="ml-auto inline-flex items-center rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-semibold text-emerald-800">
                            Voted
                          </span>
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>

        <div className="space-y-3 border-t border-slate-200 p-4">
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-800">
              <Lock className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
              <span>Secret Ballot Guarantee</span>
            </div>
            <p className="mt-1 text-[11px] leading-relaxed text-slate-600">
              Voter EPIC identity is decoupled from cast ballots at the data layer. One person, one vote.
            </p>
          </div>

          {staticMode && onResetDemo && (
            <button
              type="button"
              onClick={() => {
                onResetDemo();
                onCloseMobile();
              }}
              className="flex min-h-[40px] w-full items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reset Static Demo Data</span>
            </button>
          )}
        </div>
      </aside>
    </>
  );
}
