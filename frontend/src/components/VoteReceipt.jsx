import React, { useState } from 'react';
import {
  CheckCircle2,
  Copy,
  Check,
  Download,
  Printer,
  Shield,
  Lock,
  ArrowRight,
} from 'lucide-react';

export default function VoteReceipt({ receipt, onGoToResults, onGoToVerify }) {
  const [copied, setCopied] = useState(false);

  if (!receipt) return null;

  const formattedTime = new Date(receipt.timestamp).toLocaleString('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'medium',
  });

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(receipt.receiptHash);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Fallback ignored
    }
  };

  const handleDownload = () => {
    const content = [
      '============================================================',
      '           CIVICVOTE INDIA — DIGITAL VOTE RECEIPT           ',
      '============================================================',
      `Election        : ${receipt.electionTitle}`,
      `Reference Hash  : ${receipt.receiptHash}`,
      `Voter EPIC ID   : ${receipt.voterEpicMasked || 'Verified Citizen'}`,
      `Constituency    : ${receipt.constituency}`,
      `Recorded At     : ${formattedTime} (${receipt.timestamp})`,
      '------------------------------------------------------------',
      'BALLOT SECRECY GUARANTEE:',
      receipt.secrecyNotice ||
        'Your candidate choice is cryptographically detached from your EPIC ID and is intentionally omitted from this receipt.',
      '============================================================',
    ].join('\n');

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `CivicVote-Receipt-${receipt.receiptHash}.txt`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <div className="print-only-receipt overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="grid h-1.5 grid-cols-3" aria-hidden="true">
          <div className="bg-orange-600" />
          <div className="bg-slate-100" />
          <div className="bg-emerald-600" />
        </div>

        <div className="border-b border-slate-200 bg-slate-900 px-4 py-4 text-white sm:px-6 sm:py-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-400">
                <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
              </div>
              <div>
                <h2 className="font-display text-base font-bold sm:text-lg">Official Digital Vote Receipt</h2>
                <p className="text-xs text-slate-300">CivicVote India • Anonymous Ballot Verification</p>
              </div>
            </div>
            <span className="rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-semibold text-emerald-300 ring-1 ring-emerald-500/40">
              Ballot Sealed
            </span>
          </div>
        </div>

        <div className="space-y-5 p-4 sm:p-6">
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              Cryptographic Reference Hash
            </p>
            <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
              <code className="break-all font-mono text-base font-bold tracking-wider text-slate-900 sm:text-xl">
                {receipt.receiptHash}
              </code>
              <button
                type="button"
                onClick={handleCopy}
                className="no-print inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Copy Hash</span>
                  </>
                )}
              </button>
            </div>
          </div>

          <dl className="grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
            <div className="rounded-lg border border-slate-100 bg-slate-50/50 p-3">
              <dt className="text-xs font-medium text-slate-500">Election</dt>
              <dd className="mt-1 font-semibold text-slate-900">{receipt.electionTitle}</dd>
            </div>
            <div className="rounded-lg border border-slate-100 bg-slate-50/50 p-3">
              <dt className="text-xs font-medium text-slate-500">Timestamp (IST)</dt>
              <dd className="mt-1 font-semibold text-slate-900 tabular-nums">{formattedTime}</dd>
            </div>
            <div className="rounded-lg border border-slate-100 bg-slate-50/50 p-3">
              <dt className="text-xs font-medium text-slate-500">Masked Voter EPIC ID</dt>
              <dd className="mt-1 font-mono font-semibold text-slate-900">
                {receipt.voterEpicMasked || 'Verified Citizen'}
              </dd>
            </div>
            <div className="rounded-lg border border-slate-100 bg-slate-50/50 p-3">
              <dt className="text-xs font-medium text-slate-500">Ballot Constituency</dt>
              <dd className="mt-1 font-semibold text-slate-900">{receipt.constituency}</dd>
            </div>
          </dl>

          <div className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 text-xs text-emerald-950">
            <Lock className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" aria-hidden="true" />
            <div>
              <p className="font-semibold">Secret Ballot Protected</p>
              <p className="mt-0.5 leading-relaxed text-emerald-900">
                {receipt.secrecyNotice}
              </p>
            </div>
          </div>

          <div className="no-print flex flex-col gap-3 border-t border-slate-200 pt-4 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
            <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
              <button
                type="button"
                onClick={handleDownload}
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 sm:w-auto"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                <span>Download Receipt (.txt)</span>
              </button>

              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 sm:w-auto"
              >
                <Printer className="h-4 w-4" aria-hidden="true" />
                <span>Print Receipt</span>
              </button>
            </div>

            <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
              {onGoToVerify && (
                <button
                  type="button"
                  onClick={() => onGoToVerify(receipt.receiptHash)}
                  className="inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50 px-3.5 py-2.5 text-sm font-semibold text-blue-900 hover:bg-blue-100 sm:w-auto"
                >
                  <Shield className="h-4 w-4" aria-hidden="true" />
                  <span>Verify Hash</span>
                </button>
              )}
              {onGoToResults && (
                <button
                  type="button"
                  onClick={onGoToResults}
                  className="inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-lg px-3.5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-100 sm:w-auto"
                >
                  <span>Live Results</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
