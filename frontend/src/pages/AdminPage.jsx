import React, { useEffect, useState } from 'react';
import {
  SlidersHorizontal,
  Play,
  Square,
  Pause,
  PlusCircle,
  FileClock,
  ShieldAlert,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  Lock,
} from 'lucide-react';
import { api } from '../api/client';

export default function AdminPage({ user, onAuthSuccess, onElectionChanged }) {
  // Officer sign-in state (when not signed in as admin)
  const [adminEpic, setAdminEpic] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState('');

  // Admin dashboard data
  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [actionMessage, setActionMessage] = useState('');
  const [actionError, setActionError] = useState('');

  // Add Candidate / Party Form
  const [partyMode, setPartyMode] = useState('existing'); // 'existing' | 'new'
  const [partyId, setPartyId] = useState('');
  const [newPartyName, setNewPartyName] = useState('');
  const [newPartyCode, setNewPartyCode] = useState('');
  const [newPartyColor, setNewPartyColor] = useState('#1E3A8A');
  const [newPartySymbol, setNewPartySymbol] = useState('');
  const [candidateName, setCandidateName] = useState('');
  const [constituency, setConstituency] = useState('');
  const [stateName, setStateName] = useState('');
  const [manifesto, setManifesto] = useState('');
  const [submittingCandidate, setSubmittingCandidate] = useState(false);

  const isAdmin = user?.role === 'admin';

  const loadAdminOverview = async () => {
    setLoading(true);
    setActionError('');
    try {
      const data = await api.getAdminOverview();
      setOverview(data);
      if (data.parties?.length && !partyId) {
        setPartyId(String(data.parties[0].id));
      }
    } catch (err) {
      setActionError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAdmin) {
      loadAdminOverview();
    }
  }, [isAdmin]);

  const handleAdminLogin = async (e) => {
    e.preventDefault();
    setLoginError('');
    setLoginLoading(true);
    try {
      const res = await api.login({
        epicNumber: adminEpic,
        password: adminPassword,
        requireFreshOtp: false,
      });
      if (res.user.role !== 'admin') {
        setLoginError('This EPIC account is a standard voter, not an Election Officer (Admin).');
        return;
      }
      onAuthSuccess(res.token, res.user);
    } catch (err) {
      setLoginError(err.message);
    } finally {
      setLoginLoading(false);
    }
  };

  const handleStatusChange = async (electionId, nextStatus) => {
    setActionMessage('');
    setActionError('');
    try {
      const res = await api.updateElectionStatus(electionId, nextStatus);
      setActionMessage(res.message);
      await loadAdminOverview();
      onElectionChanged();
    } catch (err) {
      setActionError(err.message);
    }
  };

  const handleAddCandidate = async (e) => {
    e.preventDefault();
    const activeElection = overview?.elections?.[0];
    if (!activeElection) return;

    setActionMessage('');
    setActionError('');
    setSubmittingCandidate(true);
    try {
      const payload = {
        electionId: activeElection.id,
        candidateName,
        constituency,
        state: stateName,
        manifesto,
      };

      if (partyMode === 'existing') {
        payload.partyId = Number(partyId);
      } else {
        payload.newParty = {
          name: newPartyName,
          shortCode: newPartyCode,
          colorHex: newPartyColor,
          symbolName: newPartySymbol || 'Civic Emblem',
        };
      }

      const res = await api.addCandidate(payload);
      setActionMessage(res.message);
      setCandidateName('');
      setConstituency('');
      setStateName('');
      setManifesto('');
      setNewPartyName('');
      setNewPartyCode('');
      setNewPartySymbol('');
      await loadAdminOverview();
      onElectionChanged();
    } catch (err) {
      setActionError(err.message);
    } finally {
      setSubmittingCandidate(false);
    }
  };

  if (!isAdmin) {
    return (
      <div className="mx-auto max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-900 text-white">
              <ShieldAlert className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h2 className="font-display text-lg font-bold text-slate-900">
                Election Officer Sign In
              </h2>
              <p className="text-xs text-slate-500">Role-based administrative access required</p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              setAdminEpic('ADM0000001');
              setAdminPassword('Admin@123');
              setLoginError('');
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-900 hover:bg-blue-100"
          >
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Demo Admin</span>
          </button>
        </div>

        {user && user.role !== 'admin' && (
          <div className="mt-4 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
            Currently signed in as voter <strong>{user.epicNumber}</strong>. Sign in with an Election Officer account to access admin controls.
          </div>
        )}

        {loginError && (
          <div
            role="alert"
            className="mt-4 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-900"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" aria-hidden="true" />
            <span>{loginError}</span>
          </div>
        )}

        <form onSubmit={handleAdminLogin} className="mt-5 space-y-4">
          <div>
            <label htmlFor="admin-epic" className="block text-xs font-semibold text-slate-700">
              Officer EPIC ID
            </label>
            <input
              id="admin-epic"
              type="text"
              required
              value={adminEpic}
              onChange={(e) => setAdminEpic(e.target.value.toUpperCase())}
              placeholder="ADM0000001"
              className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 font-mono text-sm text-slate-900 focus:border-blue-700 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="admin-pass" className="block text-xs font-semibold text-slate-700">
              Officer Password
            </label>
            <input
              id="admin-pass"
              type="password"
              required
              value={adminPassword}
              onChange={(e) => setAdminPassword(e.target.value)}
              placeholder="Enter officer password"
              className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-700 focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={loginLoading}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-slate-900 px-4 py-3 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-60"
          >
            <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
            <span>{loginLoading ? 'Authenticating...' : 'Enter Admin Control Panel'}</span>
          </button>
        </form>
      </div>
    );
  }

  const primaryElection = overview?.elections?.[0];
  const parties = overview?.parties || [];
  const auditLogs = overview?.auditLogs || [];

  return (
    <div className="space-y-6">
      {actionMessage && (
        <div
          role="status"
          className="flex items-center gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700" aria-hidden="true" />
          <span>{actionMessage}</span>
        </div>
      )}

      {actionError && (
        <div
          role="alert"
          className="flex items-center gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900"
        >
          <AlertCircle className="h-4 w-4 shrink-0 text-red-600" aria-hidden="true" />
          <span>{actionError}</span>
        </div>
      )}

      {/* Election Lifecycle Control */}
      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              Election Lifecycle Control
            </p>
            <h2 className="mt-1 font-display text-lg font-bold text-slate-900">
              {primaryElection?.title || 'Loading election...'}
            </h2>
            <p className="mt-1 text-xs text-slate-600">
              Current Status:{' '}
              <span
                className={`inline-flex items-center rounded-full px-2.5 py-0.5 font-semibold uppercase ${
                  primaryElection?.status === 'active'
                    ? 'bg-emerald-100 text-emerald-800'
                    : primaryElection?.status === 'ended'
                      ? 'bg-slate-200 text-slate-800'
                      : 'bg-amber-100 text-amber-800'
                }`}
              >
                {primaryElection?.status || 'active'}
              </span>
            </p>
          </div>

          {primaryElection && (
            <div className="grid grid-cols-1 gap-2 sm:flex sm:flex-wrap sm:gap-2.5">
              <button
                type="button"
                disabled={primaryElection.status === 'active' || loading}
                onClick={() => handleStatusChange(primaryElection.id, 'active')}
                className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-lg bg-emerald-700 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-600 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Play className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Start / Open Polls</span>
              </button>

              <button
                type="button"
                disabled={primaryElection.status === 'upcoming' || loading}
                onClick={() => handleStatusChange(primaryElection.id, 'upcoming')}
                className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50 px-4 py-2 text-xs font-semibold text-amber-900 hover:bg-amber-100 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Pause Polls</span>
              </button>

              <button
                type="button"
                disabled={primaryElection.status === 'ended' || loading}
                onClick={() => handleStatusChange(primaryElection.id, 'ended')}
                className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-lg bg-red-700 px-4 py-2 text-xs font-semibold text-white hover:bg-red-600 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Square className="h-3.5 w-3.5" aria-hidden="true" />
                <span>End Election</span>
              </button>
            </div>
          )}
        </div>
      </section>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Add Candidate / Party Form */}
        <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6 xl:col-span-5">
          <div className="flex items-center gap-2.5 border-b border-slate-200 pb-4">
            <PlusCircle className="h-5 w-5 text-blue-700" aria-hidden="true" />
            <div>
              <h3 className="font-display text-base font-bold text-slate-900">
                Add Candidate / Party
              </h3>
              <p className="text-xs text-slate-500">Register a new nominee onto the active ballot</p>
            </div>
          </div>

          <form onSubmit={handleAddCandidate} className="mt-4 space-y-4">
            <div className="grid grid-cols-2 gap-2 rounded-lg bg-slate-100 p-1 text-xs font-semibold">
              <button
                type="button"
                onClick={() => setPartyMode('existing')}
                className={`rounded-md py-1.5 ${
                  partyMode === 'existing' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
                }`}
              >
                Existing Party
              </button>
              <button
                type="button"
                onClick={() => setPartyMode('new')}
                className={`rounded-md py-1.5 ${
                  partyMode === 'new' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
                }`}
              >
                New Political Party
              </button>
            </div>

            {partyMode === 'existing' ? (
              <div>
                <label htmlFor="admin-party-select" className="block text-xs font-semibold text-slate-700">
                  Political Party
                </label>
                <select
                  id="admin-party-select"
                  value={partyId}
                  onChange={(e) => setPartyId(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-700 focus:outline-none"
                >
                  {parties.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.shortCode} — {p.name}
                    </option>
                  ))}
                </select>
              </div>
            ) : (
              <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                  <div className="sm:col-span-2">
                    <label htmlFor="new-party-name" className="block text-xs font-semibold text-slate-700">
                      Party Full Name
                    </label>
                    <input
                      id="new-party-name"
                      type="text"
                      required
                      value={newPartyName}
                      onChange={(e) => setNewPartyName(e.target.value)}
                      placeholder="e.g., Jan Suraaj Party"
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900"
                    />
                  </div>
                  <div>
                    <label htmlFor="new-party-code" className="block text-xs font-semibold text-slate-700">
                      Code
                    </label>
                    <input
                      id="new-party-code"
                      type="text"
                      required
                      value={newPartyCode}
                      onChange={(e) => setNewPartyCode(e.target.value.toUpperCase())}
                      placeholder="JSP"
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-xs text-slate-900"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label htmlFor="new-party-symbol" className="block text-xs font-semibold text-slate-700">
                      Election Symbol
                    </label>
                    <input
                      id="new-party-symbol"
                      type="text"
                      value={newPartySymbol}
                      onChange={(e) => setNewPartySymbol(e.target.value)}
                      placeholder="School Bag"
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900"
                    />
                  </div>
                  <div>
                    <label htmlFor="new-party-color" className="block text-xs font-semibold text-slate-700">
                      Party Tag Color
                    </label>
                    <input
                      id="new-party-color"
                      type="color"
                      value={newPartyColor}
                      onChange={(e) => setNewPartyColor(e.target.value)}
                      className="mt-1 h-9 w-full cursor-pointer rounded-lg border border-slate-300 bg-white p-1"
                    />
                  </div>
                </div>
              </div>
            )}

            <div>
              <label htmlFor="cand-name" className="block text-xs font-semibold text-slate-700">
                Candidate Full Name
              </label>
              <input
                id="cand-name"
                type="text"
                required
                value={candidateName}
                onChange={(e) => setCandidateName(e.target.value)}
                placeholder="e.g., Prashant Kishor"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-700 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="cand-const" className="block text-xs font-semibold text-slate-700">
                  Constituency
                </label>
                <input
                  id="cand-const"
                  type="text"
                  required
                  value={constituency}
                  onChange={(e) => setConstituency(e.target.value)}
                  placeholder="e.g., Patna Sahib"
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-700 focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="cand-state" className="block text-xs font-semibold text-slate-700">
                  State / UT
                </label>
                <input
                  id="cand-state"
                  type="text"
                  required
                  value={stateName}
                  onChange={(e) => setStateName(e.target.value)}
                  placeholder="e.g., Bihar"
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-700 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label htmlFor="cand-manifesto" className="block text-xs font-semibold text-slate-700">
                Manifesto Summary
              </label>
              <textarea
                id="cand-manifesto"
                rows={3}
                required
                minLength={10}
                value={manifesto}
                onChange={(e) => setManifesto(e.target.value)}
                placeholder="Key civic priorities, economic policy, and constituency pledges..."
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-700 focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={submittingCandidate}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-60"
            >
              <PlusCircle className="h-4 w-4" aria-hidden="true" />
              <span>{submittingCandidate ? 'Adding to Ballot...' : 'Add Candidate to Ballot'}</span>
            </button>
          </form>
        </section>

        {/* Anonymous Audit Log */}
        <section className="rounded-2xl border border-slate-200 bg-white shadow-sm xl:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-5 py-4">
            <div className="flex items-center gap-2.5">
              <FileClock className="h-5 w-5 text-slate-700" aria-hidden="true" />
              <div>
                <h3 className="font-display text-base font-bold text-slate-900">
                  Immutable Audit Log ({auditLogs.length})
                </h3>
                <p className="text-xs text-slate-500">
                  Timestamped ballot events without linking voter identity to candidate choice
                </p>
              </div>
            </div>

            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-800 ring-1 ring-emerald-200">
              <Lock className="h-3 w-3" aria-hidden="true" />
              Zero-Knowledge Privacy
            </span>
          </div>

          {/* Mobile Card View for Audit Log */}
          <ul className="divide-y divide-slate-100 md:hidden">
            {auditLogs.map((log) => (
              <li key={log.id} className="space-y-1.5 p-4 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span
                    className={`inline-flex rounded px-2 py-0.5 text-[10px] font-bold uppercase ${
                      log.eventType === 'VOTE_CAST'
                        ? 'bg-emerald-100 text-emerald-800'
                        : log.eventType === 'ELECTION_ENDED'
                          ? 'bg-red-100 text-red-800'
                          : 'bg-blue-100 text-blue-800'
                    }`}
                  >
                    {log.eventType}
                  </span>
                  <span className="text-[11px] text-slate-500 tabular-nums">
                    {new Date(log.createdAt).toLocaleString('en-IN', {
                      dateStyle: 'short',
                      timeStyle: 'short',
                    })}
                  </span>
                </div>
                <p className="text-slate-800">{log.summary}</p>
                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
                  <span>Actor: {log.actorLabel}</span>
                  {log.referenceHash && (
                    <code className="break-all font-mono text-slate-700">{log.referenceHash}</code>
                  )}
                </div>
              </li>
            ))}
          </ul>

          <div className="hidden max-h-[540px] overflow-auto md:block">
            <table className="w-full border-collapse text-left text-xs">
              <thead className="sticky top-0 bg-slate-50">
                <tr className="border-b border-slate-200 font-semibold uppercase tracking-wider text-slate-500">
                  <th className="px-4 py-3">Timestamp</th>
                  <th className="px-4 py-3">Event</th>
                  <th className="px-4 py-3">Reference Hash</th>
                  <th className="px-4 py-3">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {auditLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50/70">
                    <td className="whitespace-nowrap px-4 py-3 text-slate-600 tabular-nums">
                      {new Date(log.createdAt).toLocaleString('en-IN', {
                        dateStyle: 'short',
                        timeStyle: 'medium',
                      })}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex rounded px-2 py-0.5 text-[10px] font-bold uppercase ${
                          log.eventType === 'VOTE_CAST'
                            ? 'bg-emerald-100 text-emerald-800'
                            : log.eventType === 'ELECTION_ENDED'
                              ? 'bg-red-100 text-red-800'
                              : 'bg-blue-100 text-blue-800'
                        }`}
                      >
                        {log.eventType}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-mono text-[11px] text-slate-700">
                      {log.referenceHash || '—'}
                    </td>
                    <td className="px-4 py-3 text-slate-700">
                      <p>{log.summary}</p>
                      <p className="text-[10px] text-slate-400">Actor: {log.actorLabel}</p>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}
