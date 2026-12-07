import React, { useMemo, useState } from 'react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
} from 'recharts';
import {
  Search,
  Users,
  Vote as VoteIcon,
  Award,
  CheckCircle2,
  ArrowUpRight,
} from 'lucide-react';
import ElectionBanner from '../components/ElectionBanner';

export default function DashboardPage({ resultsData, loading, onNavigate }) {
  const [tableSearch, setTableSearch] = useState('');
  const [selectedState, setSelectedState] = useState('');

  const election = resultsData?.election;
  const summary = resultsData?.summary;
  const candidates = resultsData?.candidates || [];
  const genderBreakdown = resultsData?.genderBreakdown || [];

  const states = useMemo(() => {
    const set = new Set(candidates.map((c) => c.state));
    return Array.from(set).sort();
  }, [candidates]);

  const topFour = candidates.slice(0, 4);

  const filteredCandidates = useMemo(() => {
    const q = tableSearch.trim().toLowerCase();
    return candidates.filter((c) => {
      if (selectedState && c.state !== selectedState) return false;
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        c.partyName.toLowerCase().includes(q) ||
        c.partyCode.toLowerCase().includes(q) ||
        c.constituency.toLowerCase().includes(q) ||
        c.state.toLowerCase().includes(q)
      );
    });
  }, [candidates, tableSearch, selectedState]);

  const genderTotal = genderBreakdown.reduce((sum, g) => sum + g.value, 0) || 1;

  if (loading && !resultsData) {
    return (
      <div className="space-y-6">
        <div className="h-52 animate-pulse rounded-2xl bg-slate-200" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-36 animate-pulse rounded-xl bg-slate-200" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Top Hero Row: Election Banner + Voters/Gender Donut (inspired by reference dashboard) */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="xl:col-span-8">
          <ElectionBanner
            election={election}
            onGoToVote={() => onNavigate('vote')}
            onGoToResults={() => onNavigate('results')}
          />
        </div>

        <section
          aria-label="Voter Turnout by Gender"
          className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5 xl:col-span-4"
        >
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-base font-bold text-slate-900">
                Voters / Gender
              </h2>
              <p className="text-xs text-slate-500">Verified voter turnout distribution</p>
            </div>
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">
              <Users className="h-3.5 w-3.5" aria-hidden="true" />
              {summary?.verifiedDigitalVoters || 0} Verified
            </span>
          </div>

          <div className="my-3 flex flex-col items-center justify-between gap-4 min-[380px]:flex-row">
            <div className="h-40 w-40 shrink-0 sm:h-44 sm:w-44">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={genderBreakdown}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={38}
                    outerRadius={70}
                    paddingAngle={2}
                  >
                    {genderBreakdown.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value, name) => [
                      `${Math.round((Number(value) / genderTotal) * 100)}% (${value})`,
                      name,
                    ]}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <ul className="flex-1 space-y-2.5 text-xs">
              {genderBreakdown.map((g) => {
                const pct = Math.round((g.value / genderTotal) * 100);
                return (
                  <li key={g.name} className="flex items-center justify-between gap-2">
                    <span className="flex items-center gap-2 font-medium text-slate-700">
                      <span
                        className="h-2.5 w-2.5 rounded-sm"
                        style={{ backgroundColor: g.color }}
                        aria-hidden="true"
                      />
                      <span>{g.name}</span>
                    </span>
                    <span className="font-bold text-slate-900 tabular-nums">{pct}%</span>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="grid grid-cols-2 gap-2 border-t border-slate-100 pt-3 text-xs">
            <div className="rounded-lg bg-slate-50 px-3 py-2">
              <span className="block text-[11px] text-slate-500">Total Ballots</span>
              <span className="font-display text-sm font-bold text-slate-900 tabular-nums">
                {summary?.totalVotes?.toLocaleString('en-IN') || 0}
              </span>
            </div>
            <div className="rounded-lg bg-slate-50 px-3 py-2">
              <span className="block text-[11px] text-slate-500">Parties Contested</span>
              <span className="font-display text-sm font-bold text-slate-900 tabular-nums">
                {summary?.totalParties || 14}
              </span>
            </div>
          </div>
        </section>
      </div>

      {/* Top 4 Leading Candidates Summary Cards */}
      <section aria-label="Leading Candidates">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-display text-base font-bold text-slate-900">
            Frontrunners by Vote Share
          </h2>
          <button
            type="button"
            onClick={() => onNavigate('results')}
            className="inline-flex items-center gap-1 text-xs font-semibold text-blue-800 hover:text-blue-950"
          >
            <span>Full Analytics</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {topFour.map((c) => {
            const relativeLead =
              topFour[0]?.voteCount > 0
                ? Math.round((c.voteCount / topFour[0].voteCount) * 100)
                : 0;
            return (
              <div
                key={c.id}
                className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition-shadow hover:shadow"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <div
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white"
                      style={{ backgroundColor: c.partyColor }}
                      aria-hidden="true"
                    >
                      {c.partyCode.slice(0, 3)}
                    </div>
                    <div className="min-w-0">
                      <h3 className="truncate font-display text-sm font-bold text-slate-900">
                        {c.name}
                      </h3>
                      <p className="truncate text-xs text-slate-500">
                        {c.partyCode} • {c.constituency}
                      </p>
                    </div>
                  </div>
                  <span
                    className="rounded-md px-2 py-0.5 text-[10px] font-bold text-white"
                    style={{ backgroundColor: c.partyColor }}
                  >
                    #{c.rank}
                  </span>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <div className="flex items-center justify-between text-slate-500">
                      <span>Vote Share</span>
                      <span className="font-bold text-slate-900 tabular-nums">
                        {c.sharePercent}%
                      </span>
                    </div>
                    <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${Math.min(100, c.sharePercent * 4)}%`,
                          backgroundColor: c.partyColor,
                        }}
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between text-slate-500">
                      <span>Index</span>
                      <span className="font-bold text-slate-900 tabular-nums">
                        {relativeLead}%
                      </span>
                    </div>
                    <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-emerald-600"
                        style={{ width: `${relativeLead}%` }}
                      />
                    </div>
                  </div>
                </div>

                <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5 text-[11px] text-slate-500">
                  <span className="inline-flex items-center gap-1">
                    <VoteIcon className="h-3 w-3" aria-hidden="true" />
                    <strong className="text-slate-800 tabular-nums">{c.voteCount}</strong> votes
                  </span>
                  <span>{c.state}</span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* All Candidates Directory Table */}
      <section
        aria-label="All Registered Candidates"
        className="rounded-2xl border border-slate-200 bg-white shadow-sm"
      >
        <div className="flex flex-col justify-between gap-3 border-b border-slate-200 p-4 sm:flex-row sm:items-center sm:p-5">
          <div>
            <h2 className="font-display text-base font-bold text-slate-900">
              All Candidates ({filteredCandidates.length})
            </h2>
            <p className="text-xs text-slate-500">
              14+ major Indian political parties with live constituency tallies
            </p>
          </div>

          <search className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                type="search"
                aria-label="Search candidates, parties, or constituencies"
                value={tableSearch}
                onChange={(e) => setTableSearch(e.target.value)}
                placeholder="Search candidate, party, seat..."
                className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-9 pr-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-700 focus:outline-none sm:w-64"
              />
            </div>

            <select
              aria-label="Filter by state"
              value={selectedState}
              onChange={(e) => setSelectedState(e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-xs font-medium text-slate-700 focus:border-blue-700 focus:outline-none"
            >
              <option value="">All States</option>
              {states.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </search>
        </div>

        {/* Mobile Card View */}
        <ul className="divide-y divide-slate-100 md:hidden">
          {filteredCandidates.map((c, idx) => (
            <li key={c.id} className="space-y-2.5 p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                  <span
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white"
                    style={{ backgroundColor: c.partyColor }}
                    aria-hidden="true"
                  >
                    {c.name
                      .split(' ')
                      .map((p) => p[0])
                      .slice(0, 2)
                      .join('')}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-slate-900">
                      <span className="mr-1 text-xs font-medium text-slate-400 tabular-nums">
                        {idx + 1}.
                      </span>
                      {c.name}
                    </p>
                    <p className="truncate text-xs text-slate-500">
                      {c.constituency}, {c.state}
                    </p>
                  </div>
                </div>

                <span
                  className="inline-flex shrink-0 items-center rounded-md px-2 py-0.5 text-[11px] font-bold text-white"
                  style={{ backgroundColor: c.partyColor }}
                >
                  {c.partyCode}
                </span>
              </div>

              <div className="flex items-center justify-between gap-2 rounded-lg bg-slate-50 px-3 py-2 text-xs">
                <span className="truncate text-slate-600">Symbol: {c.partySymbol}</span>
                <div className="flex shrink-0 items-center gap-2 tabular-nums">
                  <strong className="text-slate-900">{c.voteCount.toLocaleString('en-IN')} votes</strong>
                  <span className="inline-flex items-center gap-1 rounded bg-white px-1.5 py-0.5 font-semibold text-slate-800 ring-1 ring-slate-200">
                    {c.rank === 1 && <Award className="h-3 w-3 text-orange-600" aria-hidden="true" />}
                    {c.sharePercent}%
                  </span>
                </div>
              </div>
            </li>
          ))}
          {filteredCandidates.length === 0 && (
            <li className="px-4 py-8 text-center text-sm text-slate-500">
              No candidates match your current search or state filter.
            </li>
          )}
        </ul>

        {/* Tablet/Desktop Table View */}
        <div
          tabIndex={0}
          role="region"
          aria-label="All registered candidates table"
          className="hidden overflow-x-auto md:block"
        >
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <th className="px-5 py-3">S/N</th>
                <th className="px-5 py-3">Candidate Name</th>
                <th className="px-5 py-3">Party</th>
                <th className="px-5 py-3">Constituency &amp; State</th>
                <th className="px-5 py-3 text-right">Votes</th>
                <th className="px-5 py-3 text-right">Share</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredCandidates.map((c, idx) => (
                <tr key={c.id} className="hover:bg-slate-50/80">
                  <td className="px-5 py-3.5 text-xs font-medium text-slate-500 tabular-nums">
                    {idx + 1}.
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-3">
                      <span
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[11px] font-bold text-white"
                        style={{ backgroundColor: c.partyColor }}
                        aria-hidden="true"
                      >
                        {c.name
                          .split(' ')
                          .map((p) => p[0])
                          .slice(0, 2)
                          .join('')}
                      </span>
                      <div>
                        <p className="font-semibold text-slate-900">{c.name}</p>
                        <p className="text-[11px] text-slate-500">Symbol: {c.partySymbol}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-800">
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{ backgroundColor: c.partyColor }}
                        aria-hidden="true"
                      />
                      <span>{c.partyCode}</span>
                      <span className="hidden text-slate-400 md:inline">• {c.partyName}</span>
                    </div>
                  </td>
                  <td className="px-5 py-3.5 text-xs text-slate-700">
                    <span className="font-medium text-slate-900">{c.constituency}</span>
                    <span className="block text-slate-500">{c.state}</span>
                  </td>
                  <td className="px-5 py-3.5 text-right font-semibold text-slate-900 tabular-nums">
                    {c.voteCount.toLocaleString('en-IN')}
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-800 tabular-nums">
                      {c.rank === 1 && <Award className="h-3 w-3 text-orange-600" aria-hidden="true" />}
                      {c.sharePercent}%
                    </span>
                  </td>
                </tr>
              ))}
              {filteredCandidates.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-5 py-10 text-center text-sm text-slate-500">
                    No candidates match your current search or state filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 bg-slate-50 px-5 py-3 text-xs text-slate-600">
          <span className="inline-flex items-center gap-1.5">
            <CheckCircle2 className="h-4 w-4 text-emerald-600" aria-hidden="true" />
            All {summary?.totalParties || 14} seeded political parties are active on the digital ballot.
          </span>
          <button
            type="button"
            onClick={() => onNavigate('vote')}
            className="font-semibold text-blue-800 hover:underline"
          >
            Go to Voting Booth →
          </button>
        </div>
      </section>
    </div>
  );
}
