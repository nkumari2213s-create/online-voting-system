import React, { useEffect, useState } from 'react';
import { ShieldCheck, Search, CheckCircle2, AlertCircle, Lock } from 'lucide-react';
import { api } from '../api/client';

export default function VerifyReceiptPage({ initialHash = '' }) {
  const [hashInput, setHashInput] = useState(initialHash);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (initialHash) {
      setHashInput(initialHash);
      verifyHash(initialHash);
    }
  }, [initialHash]);

  const verifyHash = async (value) => {
    const clean = String(value || '').trim().toUpperCase();
    if (!clean) return;
    setLoading(true);
    setError('');
    setResult(null);
    try {
      const res = await api.verifyReceipt(clean);
      setResult(res);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    verifyHash(hashInput);
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-8">
        <div className="flex items-center gap-3 border-b border-slate-200 pb-4">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-100 text-blue-800">
            <ShieldCheck className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900">
              Verify Anonymous Vote Receipt
            </h2>
            <p className="text-xs text-slate-500">
              Confirm your ballot hash exists in the sealed ledger without revealing your candidate choice
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label htmlFor="receipt-hash" className="block text-xs font-semibold text-slate-700">
              Receipt Reference Hash <span className="text-red-600">*</span>
            </label>
            <div className="mt-1.5 flex flex-col gap-2.5 sm:flex-row">
              <div className="relative flex-1">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                  aria-hidden="true"
                />
                <input
                  id="receipt-hash"
                  name="receiptHash"
                  type="text"
                  required
                  spellCheck={false}
                  value={hashInput}
                  onChange={(e) => setHashInput(e.target.value.toUpperCase())}
                  placeholder="e.g., CV-GENESIS2026SEAL01"
                  className="min-h-[44px] w-full rounded-lg border border-slate-300 py-2.5 pl-9 pr-3 font-mono text-sm text-slate-900 focus:border-blue-700 focus:outline-none"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="min-h-[44px] rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-60"
              >
                {loading ? 'Checking Ledger...' : 'Verify Ballot'}
              </button>
            </div>
            <div className="mt-2 flex flex-wrap items-center gap-2 text-[11px] text-slate-500">
              <span>Sample Genesis Seal:</span>
              <button
                type="button"
                onClick={() => {
                  setHashInput('CV-GENESIS2026SEAL01');
                  verifyHash('CV-GENESIS2026SEAL01');
                }}
                className="rounded border border-slate-200 bg-slate-50 px-2 py-0.5 font-mono font-semibold text-blue-800 hover:bg-blue-50"
              >
                CV-GENESIS2026SEAL01
              </button>
            </div>
          </div>
        </form>

        {error && (
          <div
            role="alert"
            aria-live="polite"
            className="mt-5 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-900"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        {result?.verified && (
          <div className="mt-5 space-y-4 rounded-xl border border-emerald-200 bg-emerald-50/70 p-5">
            <div className="flex items-center gap-2.5 text-emerald-900">
              <CheckCircle2 className="h-5 w-5 text-emerald-700" aria-hidden="true" />
              <h3 className="font-display text-base font-bold">
                Ballot Confirmed in Election Ledger
              </h3>
            </div>

            <dl className="grid grid-cols-1 gap-3 text-xs sm:grid-cols-2">
              <div className="rounded-lg bg-white p-3 ring-1 ring-emerald-200/70">
                <dt className="text-slate-500">Reference Hash</dt>
                <dd className="mt-1 break-all font-mono font-bold text-slate-900">{result.receiptHash}</dd>
              </div>
              <div className="rounded-lg bg-white p-3 ring-1 ring-emerald-200/70">
                <dt className="text-slate-500">Timestamp Recorded</dt>
                <dd className="mt-1 font-semibold text-slate-900 tabular-nums">
                  {new Date(result.castAt).toLocaleString('en-IN')}
                </dd>
              </div>
              <div className="rounded-lg bg-white p-3 ring-1 ring-emerald-200/70 sm:col-span-2">
                <dt className="text-slate-500">Election</dt>
                <dd className="mt-1 font-semibold text-slate-900">{result.electionTitle}</dd>
              </div>
            </dl>

            <p className="flex items-center gap-2 text-xs text-emerald-900">
              <Lock className="h-3.5 w-3.5 shrink-0 text-emerald-700" aria-hidden="true" />
              <span>{result.note}</span>
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
