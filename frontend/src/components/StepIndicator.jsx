import React from 'react';
import { Check } from 'lucide-react';

const STEPS = [
  { id: 1, shortTitle: 'Verify', title: 'Verify Identity', subtitle: 'EPIC ID & 6-digit OTP' },
  { id: 2, shortTitle: 'Ballot', title: 'Select Candidate', subtitle: 'Review ballot & confirm' },
  { id: 3, shortTitle: 'Receipt', title: 'Vote Receipt', subtitle: 'Anonymous reference hash' },
];

export default function StepIndicator({ currentStep }) {
  return (
    <nav aria-label="Voting process progress" className="no-print rounded-xl border border-slate-200 bg-white p-2.5 sm:p-5">
      <ol className="grid grid-cols-3 gap-1.5 sm:gap-4">
        {STEPS.map((step) => {
          const isCompleted = currentStep > step.id;
          const isCurrent = currentStep === step.id;

          return (
            <li
              key={step.id}
              aria-current={isCurrent ? 'step' : undefined}
              className={`flex flex-col items-center gap-1.5 rounded-lg border p-2 text-center transition-colors sm:flex-row sm:gap-3 sm:p-3 sm:text-left ${
                isCurrent
                  ? 'border-blue-600 bg-blue-50/70'
                  : isCompleted
                    ? 'border-emerald-200 bg-emerald-50/50'
                    : 'border-slate-200 bg-slate-50/50'
              }`}
            >
              <span
                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold sm:h-8 sm:w-8 ${
                  isCompleted
                    ? 'bg-emerald-600 text-white'
                    : isCurrent
                      ? 'bg-blue-700 text-white'
                      : 'bg-slate-200 text-slate-600'
                }`}
              >
                {isCompleted ? <Check className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden="true" /> : step.id}
              </span>
              <div className="min-w-0">
                <p
                  className={`text-xs font-semibold sm:text-sm ${
                    isCurrent
                      ? 'text-blue-950'
                      : isCompleted
                        ? 'text-emerald-900'
                        : 'text-slate-600'
                  }`}
                >
                  <span className="sm:hidden">{step.shortTitle}</span>
                  <span className="hidden sm:inline">{step.title}</span>
                </p>
                <p className="hidden truncate text-xs text-slate-500 sm:block">{step.subtitle}</p>
              </div>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
