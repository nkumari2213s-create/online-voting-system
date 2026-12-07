import React from 'react';
import { MapPin, CheckCircle2, Award } from 'lucide-react';

export default function CandidateCard({ candidate, selected, onSelect, disabled }) {
  return (
    <article
      className={`group relative flex flex-col justify-between rounded-xl border bg-white p-5 transition-all ${
        selected
          ? 'border-blue-700 ring-2 ring-blue-600/20 shadow-sm'
          : 'border-slate-200 hover:border-slate-300 hover:shadow-sm'
      }`}
    >
      {/* Party color top indicator */}
      <div
        className="absolute inset-x-0 top-0 h-1 rounded-t-xl"
        style={{ backgroundColor: candidate.partyColor || '#1E3A8A' }}
        aria-hidden="true"
      />

      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            {/* Initials / Emblem Avatar */}
            <div
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-sm font-bold text-white shadow-sm"
              style={{ backgroundColor: candidate.partyColor || '#1E3A8A' }}
              aria-hidden="true"
            >
              {candidate.partyCode.slice(0, 3)}
            </div>

            <div>
              <h3 className="font-display text-base font-bold text-slate-900">
                {candidate.name}
              </h3>
              <p className="text-xs font-medium text-slate-600">{candidate.partyName}</p>
            </div>
          </div>

          <span
            className="inline-flex shrink-0 items-center rounded-md px-2 py-1 text-xs font-bold text-white"
            style={{ backgroundColor: candidate.partyColor || '#1E3A8A' }}
          >
            {candidate.partyCode}
          </span>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-600">
          <span className="inline-flex items-center gap-1 font-medium text-slate-700">
            <MapPin className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
            {candidate.constituency}, {candidate.state}
          </span>
          <span className="inline-flex items-center gap-1 text-slate-500">
            <Award className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
            Symbol: {candidate.partySymbol}
          </span>
        </div>

        <p className="mt-3 text-xs leading-relaxed text-slate-600">
          {candidate.manifesto}
        </p>
      </div>

      <div className="mt-5 pt-4 border-t border-slate-100">
        <button
          type="button"
          disabled={disabled}
          onClick={() => onSelect(candidate)}
          aria-pressed={selected}
          className={`flex w-full items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 ${
            selected
              ? 'bg-blue-900 text-white hover:bg-blue-800'
              : 'border border-slate-300 bg-slate-50 text-slate-900 hover:bg-slate-100'
          } disabled:cursor-not-allowed disabled:opacity-50`}
        >
          {selected ? (
            <>
              <CheckCircle2 className="h-4 w-4 text-emerald-300" aria-hidden="true" />
              <span>Selected on Ballot</span>
            </>
          ) : (
            <span>Select Candidate</span>
          )}
        </button>
      </div>
    </article>
  );
}
