import React, { useEffect, useRef } from 'react';
import { AlertTriangle, Lock, ShieldCheck, X } from 'lucide-react';

export default function ConfirmVoteModal({
  open,
  candidate,
  electionTitle,
  submitting,
  onConfirm,
  onCancel,
}) {
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleClose = () => {
      const val = dialog.returnValue;
      dialog.returnValue = '';
      if (val !== 'confirmed') {
        onCancel();
      }
    };

    const handleCancel = (e) => {
      if (submitting) {
        e.preventDefault();
      }
    };

    dialog.addEventListener('close', handleClose);
    dialog.addEventListener('cancel', handleCancel);
    return () => {
      dialog.removeEventListener('close', handleClose);
      dialog.removeEventListener('cancel', handleCancel);
    };
  }, [onCancel, submitting]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="confirm-vote-title"
      className="w-[calc(100vw-1.5rem)] max-w-lg overflow-y-auto rounded-2xl shadow-2xl"
    >
      <div className="rounded-2xl border border-slate-200 bg-white p-4 text-slate-900 sm:p-6">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-orange-100 text-orange-700">
              <AlertTriangle className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h1 id="confirm-vote-title" className="font-display text-lg font-bold text-slate-900">
                Confirm Your Ballot Choice
              </h1>
              <p className="text-xs text-slate-500">{electionTitle}</p>
            </div>
          </div>

          <button
            type="button"
            disabled={submitting}
            onClick={onCancel}
            aria-label="Close confirmation dialog"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {candidate && (
          <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50 p-4">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              Selected Candidate
            </p>
            <div className="mt-2 flex items-center justify-between gap-3">
              <div>
                <p className="font-display text-base font-bold text-slate-900">
                  {candidate.name}
                </p>
                <p className="text-sm font-medium text-slate-700">
                  {candidate.partyName} ({candidate.partyCode})
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Constituency: {candidate.constituency}, {candidate.state} • Symbol: {candidate.partySymbol}
                </p>
              </div>
              <span
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white"
                style={{ backgroundColor: candidate.partyColor || '#1E3A8A' }}
              >
                {candidate.partyCode.slice(0, 3)}
              </span>
            </div>
          </div>
        )}

        <div className="mt-4 flex items-start gap-2.5 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
          <Lock className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
          <p className="leading-relaxed">
            <strong>Final &amp; Irreversible Action:</strong> Once submitted, your vote cannot be changed or cast again. Your choice will be sealed anonymously with a cryptographic Reference Hash.
          </p>
        </div>

        <div className="mt-6 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
          <button
            type="button"
            autoFocus
            disabled={submitting}
            onClick={onCancel}
            className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50 sm:w-auto"
          >
            Go Back &amp; Review
          </button>

          <button
            type="button"
            disabled={submitting}
            onClick={() => {
              if (dialogRef.current) {
                dialogRef.current.returnValue = 'confirmed';
              }
              onConfirm();
            }}
            className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-600 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
          >
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            <span>{submitting ? 'Sealing Ballot...' : 'Yes, Lock & Cast My Vote'}</span>
          </button>
        </div>
      </div>
    </dialog>
  );
}
