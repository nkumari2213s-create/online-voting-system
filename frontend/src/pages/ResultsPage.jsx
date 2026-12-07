import React from 'react';
import {
  Trophy,
  Vote as VoteIcon,
  Flag,
  Users,
  RefreshCw,
  Award,
} from 'lucide-react';
import LiveResultsCharts from '../components/LiveResultsCharts';

export default function ResultsPage({ resultsData, loading, onRefresh }) {
  const summary = resultsData?.summary;
  const partyStandings = resultsData?.partyStandings || [];
  const candidates = resultsData?.candidates || [];
  const leadingParty = summary?.leadingParty;
  const leadingCandidate = summary?.leadingCandidate;

  return (
    <div className="space-y-6">
      {/* Header Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-5 py-4 shadow-sm">
        <div>
          <h2 className="font-display text-lg font-bold text-slate-900">
            {resultsData?.election?.title || 'Live Election Tally'}
          </h2>
          <p className="text-xs text-slate-500">
            Real-time anonymized ballot aggregation across {summary?.totalParties || 14} political parties
          </p>
        </div>

        <button
          type="button"
          onClick={onRefresh}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
          <span>Refresh Live Count</span>
        </button>
      </div>

      {/* KPI Metrics Row */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Total Ballots Cast</span>
            <VoteIcon className="h-4 w-4 text-blue-700" aria-hidden="true" />
          </div>
          <p className="mt-2 font-display text-2xl font-extrabold text-slate-900 tabular-nums">
            {summary?.totalVotes?.toLocaleString('en-IN') || 0}
          </p>
          <p className="mt-1 text-xs text-emerald-700">100% cryptographically sealed</p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Leading Party</span>
            <Trophy className="h-4 w-4 text-orange-600" aria-hidden="true" />
          </div>
          {leadingParty ? (
            <>
              <div className="mt-2 flex items-center gap-2">
                <span
                  className="rounded-md px-2 py-0.5 text-xs font-bold text-white"
                  style={{ backgroundColor: leadingParty.partyColor }}
                >
                  {leadingParty.partyCode}
                </span>
                <span className="truncate font-display text-lg font-extrabold text-slate-900">
                  {leadingParty.sharePercent}%
                </span>
              </div>
              <p className="mt-1 truncate text-xs text-slate-600">
                {leadingParty.partyName} ({leadingParty.voteCount} votes)
              </p>
            </>
          ) : (
            <p className="mt-2 text-sm text-slate-500">Awaiting first ballot</p>
          )}
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Leading Candidate</span>
            <Award className="h-4 w-4 text-emerald-600" aria-hidden="true" />
          </div>
          {leadingCandidate ? (
            <>
              <p className="mt-2 truncate font-display text-lg font-extrabold text-slate-900">
                {leadingCandidate.name}
              </p>
              <p className="mt-1 truncate text-xs text-slate-600">
                {leadingCandidate.constituency} • {leadingCandidate.voteCount} votes
              </p>
            </>
          ) : (
            <p className="mt-2 text-sm text-slate-500">No votes yet</p>
          )}
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Parties &amp; Candidates</span>
            <Flag className="h-4 w-4 text-slate-600" aria-hidden="true" />
          </div>
          <p className="mt-2 font-display text-2xl font-extrabold text-slate-900 tabular-nums">
            {summary?.totalParties || 14}{' '}
            <span className="text-sm font-medium text-slate-500">
              / {summary?.totalCandidates || 16} seats
            </span>
          </p>
          <p className="mt-1 flex items-center gap-1 text-xs text-slate-500">
            <Users className="h-3.5 w-3.5" aria-hidden="true" />
            {summary?.verifiedDigitalVoters || 0} verified digital voters
          </p>
        </div>
      </div>

      {/* Charts */}
      <LiveResultsCharts partyStandings={partyStandings} />

      {/* Party Standings Table */}
      <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 px-4 py-4 sm:px-5">
          <h3 className="font-display text-base font-bold text-slate-900">
            Complete Party Standings ({partyStandings.length} Parties)
          </h3>
          <p className="text-xs text-slate-500">Ranked by total verified votes and percentage share</p>
        </div>

        {/* Mobile Card View */}
        <ul className="divide-y divide-slate-100 md:hidden">
          {partyStandings.map((p) => (
            <li key={p.partyId} className="space-y-2 p-4">
              <div className="flex items-center justify-between gap-2">
                <div className="flex min-w-0 items-center gap-2">
                  <span className="text-xs font-bold text-slate-500 tabular-nums">#{p.rank}</span>
                  <span
                    className="inline-flex shrink-0 rounded px-2 py-0.5 text-[11px] font-bold text-white"
                    style={{ backgroundColor: p.partyColor }}
                  >
                    {p.partyCode}
                  </span>
                  <span className="truncate text-sm font-semibold text-slate-900">{p.partyName}</span>
                </div>
                {p.rank === 1 && p.voteCount > 0 && (
                  <span className="shrink-0 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                    Leading
                  </span>
                )}
              </div>

              <div className="flex items-center justify-between text-xs text-slate-600">
                <span>Symbol: {p.partySymbol}</span>
                <span className="font-bold text-slate-900 tabular-nums">
                  {p.voteCount.toLocaleString('en-IN')} ({p.sharePercent}%)
                </span>
              </div>

              <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full transition-all"
                  style={{
                    width: `${Math.min(100, p.sharePercent * 3)}%`,
                    backgroundColor: p.partyColor,
                  }}
                />
              </div>
            </li>
          ))}
        </ul>

        <div tabIndex={0} role="region" aria-label="Complete party standings table" className="hidden overflow-x-auto md:block">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <th className="px-5 py-3">Rank</th>
                <th className="px-5 py-3">Political Party</th>
                <th className="px-5 py-3">Symbol</th>
                <th className="px-5 py-3 text-right">Votes</th>
                <th className="px-5 py-3 text-right">Vote Share</th>
                <th className="px-5 py-3">Distribution</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {partyStandings.map((p) => (
                <tr key={p.partyId} className="hover:bg-slate-50/70">
                  <td className="px-5 py-3 text-xs font-bold text-slate-600 tabular-nums">
                    #{p.rank}
                  </td>
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-2.5">
                      <span
                        className="inline-flex rounded px-2 py-0.5 text-[11px] font-bold text-white"
                        style={{ backgroundColor: p.partyColor }}
                      >
                        {p.partyCode}
                      </span>
                      <span className="font-semibold text-slate-900">{p.partyName}</span>
                      {p.rank === 1 && p.voteCount > 0 && (
                        <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                          Leading
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-5 py-3 text-xs text-slate-600">{p.partySymbol}</td>
                  <td className="px-5 py-3 text-right font-bold text-slate-900 tabular-nums">
                    {p.voteCount.toLocaleString('en-IN')}
                  </td>
                  <td className="px-5 py-3 text-right text-xs font-semibold text-slate-700 tabular-nums">
                    {p.sharePercent}%
                  </td>
                  <td className="px-5 py-3 w-48">
                    <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full transition-all"
                        style={{
                          width: `${Math.min(100, p.sharePercent * 3)}%`,
                          backgroundColor: p.partyColor,
                        }}
                      />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Candidate Breakdown */}
      <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 px-4 py-4 sm:px-5">
          <h3 className="font-display text-base font-bold text-slate-900">
            Candidate-Wise Results
          </h3>
        </div>

        {/* Mobile Card View */}
        <ul className="divide-y divide-slate-100 md:hidden">
          {candidates.map((c) => (
            <li key={c.id} className="flex items-center justify-between gap-3 p-4">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-slate-500 tabular-nums">#{c.rank}</span>
                  <span className="truncate text-sm font-semibold text-slate-900">{c.name}</span>
                </div>
                <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-slate-600">
                  <span
                    className="inline-flex rounded px-1.5 py-0.5 text-[10px] font-bold text-white"
                    style={{ backgroundColor: c.partyColor }}
                  >
                    {c.partyCode}
                  </span>
                  <span className="truncate">
                    {c.constituency}, {c.state}
                  </span>
                </div>
              </div>

              <div className="shrink-0 text-right tabular-nums">
                <p className="text-sm font-bold text-slate-900">{c.voteCount.toLocaleString('en-IN')}</p>
                <p className="text-xs font-semibold text-slate-500">{c.sharePercent}%</p>
              </div>
            </li>
          ))}
        </ul>

        <div tabIndex={0} role="region" aria-label="Candidate-wise results table" className="hidden overflow-x-auto md:block">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <th className="px-5 py-3">Rank</th>
                <th className="px-5 py-3">Candidate</th>
                <th className="px-5 py-3">Constituency</th>
                <th className="px-5 py-3">Party</th>
                <th className="px-5 py-3 text-right">Votes</th>
                <th className="px-5 py-3 text-right">Share</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {candidates.map((c) => (
                <tr key={c.id} className="hover:bg-slate-50/70">
                  <td className="px-5 py-3 text-xs font-bold text-slate-500 tabular-nums">
                    #{c.rank}
                  </td>
                  <td className="px-5 py-3 font-semibold text-slate-900">{c.name}</td>
                  <td className="px-5 py-3 text-xs text-slate-600">
                    {c.constituency}, {c.state}
                  </td>
                  <td className="px-5 py-3">
                    <span
                      className="inline-flex rounded px-2 py-0.5 text-[11px] font-bold text-white"
                      style={{ backgroundColor: c.partyColor }}
                    >
                      {c.partyCode}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-right font-bold text-slate-900 tabular-nums">
                    {c.voteCount.toLocaleString('en-IN')}
                  </td>
                  <td className="px-5 py-3 text-right text-xs font-semibold text-slate-700 tabular-nums">
                    {c.sharePercent}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
