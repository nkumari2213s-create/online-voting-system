import React, { useEffect, useState } from 'react';
import { ArrowRight, Shield, Clock } from 'lucide-react';

function getTimeRemaining(endsAtIso) {
  if (!endsAtIso) return { days: 0, hours: 0, mins: 0, secs: 0 };
  const diff = Math.max(0, new Date(endsAtIso).getTime() - Date.now());
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const mins = Math.floor((diff / (1000 * 60)) % 60);
  const secs = Math.floor((diff / 1000) % 60);
  return { days, hours, mins, secs };
}

export default function ElectionBanner({ election, onGoToVote, onGoToResults }) {
  const [remaining, setRemaining] = useState(() => getTimeRemaining(election?.endsAt));

  useEffect(() => {
    setRemaining(getTimeRemaining(election?.endsAt));
    const timer = setInterval(() => {
      setRemaining(getTimeRemaining(election?.endsAt));
    }, 1000);
    return () => clearInterval(timer);
  }, [election?.endsAt]);

  const isClosed = election?.status === 'ended';

  return (
    <section
      aria-label="Active Election Banner"
      className="relative overflow-hidden rounded-2xl border border-slate-800 bg-slate-900 p-4 text-white shadow-sm sm:p-7"
    >
      {/* Subtle geometric Ashoka-inspired accent border */}
      <div className="absolute inset-x-0 top-0 grid h-1 grid-cols-3" aria-hidden="true">
        <div className="bg-orange-500" />
        <div className="bg-white/90" />
        <div className="bg-emerald-500" />
      </div>

      <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center lg:gap-6">
        <div className="max-w-2xl space-y-3">
          <div className="inline-flex items-center gap-2 rounded-full border border-slate-700 bg-slate-800/80 px-3 py-1 text-[11px] font-medium text-slate-200 sm:text-xs">
            <Shield className="h-3.5 w-3.5 shrink-0 text-emerald-400" aria-hidden="true" />
            <span>Official Civic-Tech Ballot • Verified EPIC + OTP</span>
          </div>

          <h2 className="font-display text-xl font-bold tracking-tight text-white sm:text-3xl">
            {election?.title || 'Indian General Elections — Digital Lok Sabha Poll'}
          </h2>

          <p className="text-xs leading-relaxed text-slate-300 sm:text-sm">
            {election?.description ||
              'Cast your verified digital ballot securely across 14 major Indian political parties. Your vote is anonymous and backed by a verifiable Reference Hash.'}
          </p>

          <div className="flex flex-col gap-2.5 pt-1 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3">
            <button
              type="button"
              onClick={onGoToVote}
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-orange-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-orange-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-400 sm:w-auto"
            >
              <span>{isClosed ? 'View Ballot Status' : 'Cast Your Vote Now'}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={onGoToResults}
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg border border-slate-700 bg-slate-800 px-4 py-2.5 text-sm font-semibold text-slate-100 transition-colors hover:bg-slate-700 sm:w-auto"
            >
              <span>Live Standings</span>
            </button>
          </div>
        </div>

        {/* Countdown Panel */}
        <div className="shrink-0 rounded-xl border border-slate-700/80 bg-slate-800/70 p-4 sm:min-w-[270px]">
          <div className="mb-3 flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-slate-300">
            <span className="flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 text-orange-400" aria-hidden="true" />
              {isClosed ? 'Voting Window' : 'Polls Close In'}
            </span>
            <span className="text-emerald-400">
              {election?.status === 'active' ? 'LIVE' : election?.status?.toUpperCase()}
            </span>
          </div>

          {isClosed ? (
            <div className="rounded-lg bg-slate-900/70 px-4 py-3 text-center text-sm font-semibold text-slate-200">
              Ballot Box Sealed — Final Results Available
            </div>
          ) : (
            <div className="grid grid-cols-4 gap-2 text-center tabular-nums">
              {[
                { label: 'Days', value: remaining.days },
                { label: 'Hours', value: remaining.hours },
                { label: 'Mins', value: remaining.mins },
                { label: 'Secs', value: remaining.secs },
              ].map((slot) => (
                <div key={slot.label} className="rounded-lg bg-slate-900/90 px-2 py-2.5">
                  <div className="font-display text-xl font-bold text-white">
                    {String(slot.value).padStart(2, '0')}
                  </div>
                  <div className="text-[10px] font-medium uppercase tracking-wide text-slate-400">
                    {slot.label}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
