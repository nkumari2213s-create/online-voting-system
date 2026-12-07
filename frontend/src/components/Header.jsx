import React from 'react';
import { Menu, LogOut, ShieldCheck, UserCheck, AlertCircle } from 'lucide-react';

const PAGE_TITLES = {
  dashboard: {
    title: 'Indian General Elections',
    desktopTitle: 'Indian General Elections — Overview',
    subtitle: 'Live constituency standings, party representation, and voter turnout metrics',
  },
  vote: {
    title: 'Voting Booth',
    desktopTitle: 'Electronic Voting Booth',
    subtitle: '3-step verified process: Authenticate EPIC → Select Candidate → Seal & Get Receipt',
  },
  results: {
    title: 'Live Results',
    desktopTitle: 'Live Election Results',
    subtitle: 'Real-time tally across 14+ recognized Indian political parties',
  },
  verify: {
    title: 'Verify Receipt',
    desktopTitle: 'Cryptographic Receipt Verification',
    subtitle: 'Independently verify that your sealed ballot is recorded in the election ledger',
  },
  admin: {
    title: 'Admin Control',
    desktopTitle: 'Election Officer Control Panel',
    subtitle: 'Manage poll lifecycle, register candidates/parties, and audit ballot timestamps',
  },
};

export default function Header({ activePage, election, user, onLogout, onOpenMobile, onNavigate }) {
  const meta = PAGE_TITLES[activePage] || PAGE_TITLES.dashboard;
  const status = election?.status || 'active';

  return (
    <header className="no-print sticky top-0 z-20 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
      <div className="flex min-h-[60px] items-center justify-between gap-2 px-3 py-2 sm:h-16 sm:gap-4 sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
          <button
            type="button"
            onClick={onOpenMobile}
            aria-label="Open navigation menu"
            className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100 lg:hidden"
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
          </button>

          <div className="min-w-0">
            <h1 className="font-display text-sm font-bold leading-tight text-slate-900 sm:text-lg">
              <span className="sm:hidden">{meta.title}</span>
              <span className="hidden sm:inline">{meta.desktopTitle}</span>
            </h1>
            <p className="hidden truncate text-xs text-slate-500 sm:block">{meta.subtitle}</p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          {/* Election Status Pill */}
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold sm:text-xs ${
              status === 'active'
                ? 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200'
                : status === 'ended'
                  ? 'bg-slate-100 text-slate-700 ring-1 ring-slate-300'
                  : 'bg-amber-50 text-amber-800 ring-1 ring-amber-200'
            }`}
          >
            <span
              className={`h-2 w-2 rounded-full ${
                status === 'active'
                  ? 'bg-emerald-600'
                  : status === 'ended'
                    ? 'bg-slate-500'
                    : 'bg-amber-500'
              }`}
              aria-hidden="true"
            />
            <span className="sm:hidden">
              {status === 'active' ? 'Live' : status === 'ended' ? 'Closed' : 'Soon'}
            </span>
            <span className="hidden sm:inline">
              {status === 'active' ? 'Polls Live' : status === 'ended' ? 'Polls Closed' : 'Upcoming'}
            </span>
          </span>

          {user ? (
            <div className="flex items-center gap-2">
              <div className="hidden items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 md:flex">
                {user.isOtpVerified ? (
                  <ShieldCheck className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                ) : (
                  <AlertCircle className="h-4 w-4 text-amber-600" aria-hidden="true" />
                )}
                <div className="text-left">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-900">
                    <span>{user.fullName}</span>
                    {user.role === 'admin' && (
                      <span className="rounded bg-blue-900 px-1.5 py-0.5 text-[10px] font-bold uppercase text-white">
                        Admin
                      </span>
                    )}
                  </div>
                  <div className="font-mono text-[11px] text-slate-500">
                    EPIC: {user.epicNumber}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={onLogout}
                title="Sign out"
                aria-label="Sign out"
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 hover:text-slate-900 sm:px-3"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">Sign Out</span>
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => onNavigate('vote')}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-2 text-xs font-semibold text-white hover:bg-slate-800 sm:px-3.5"
            >
              <UserCheck className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Sign In</span>
            </button>
          )}
        </div>
      </div>

      {/* Compact Signed-In Strip on Mobile */}
      {user && (
        <div className="flex items-center justify-between gap-2 border-t border-slate-100 bg-slate-50/90 px-3 py-1.5 text-[11px] md:hidden">
          <div className="flex min-w-0 items-center gap-1.5 font-medium text-slate-700">
            {user.isOtpVerified ? (
              <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-emerald-600" aria-hidden="true" />
            ) : (
              <AlertCircle className="h-3.5 w-3.5 shrink-0 text-amber-600" aria-hidden="true" />
            )}
            <span className="truncate font-semibold text-slate-900">{user.fullName}</span>
            {user.role === 'admin' && (
              <span className="rounded bg-blue-900 px-1.5 py-0.5 text-[9px] font-bold uppercase text-white">
                Admin
              </span>
            )}
          </div>
          <span className="shrink-0 font-mono text-slate-500">{user.epicNumber}</span>
        </div>
      )}
    </header>
  );
}
