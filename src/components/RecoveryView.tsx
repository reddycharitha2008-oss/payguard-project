import React from 'react';
import {
  CheckSquare,
  Square,
  AlertCircle,
  ArrowUpRight,
  RotateCcw,
  FileWarning,
  FileDown,
} from 'lucide-react';
import { NavPage, RecoveryStep } from '../types';
import { formatDateTime } from '../utils/format';

interface RecoveryViewProps {
  steps: RecoveryStep[];
  onToggleStep: (stepId: string) => void;
  onResetChecklist: () => void;
  onNavigate: (page: NavPage) => void;
}

export const RecoveryView: React.FC<RecoveryViewProps> = ({
  steps,
  onToggleStep,
  onResetChecklist,
  onNavigate,
}) => {
  const completedCount = steps.filter((s) => s.completed).length;
  const percent = steps.length > 0 ? Math.round((completedCount / steps.length) * 100) : 0;

  return (
    <div className="space-y-6">
      {/* Honest Disclaimer Banner */}
      <div className="rounded-xl border border-blue-200 bg-blue-50/80 p-5">
        <div className="flex items-start gap-3.5">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-blue-700" />
          <div>
            <h2 className="text-sm font-semibold text-blue-950">
              Important recovery assistance disclaimer
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-blue-900/90">
              PayGuard is an educational incident-response and documentation portal. It{' '}
              <strong>cannot reverse bank transfers</strong>, freeze accounts, contact banks on
              your behalf, or <strong>guarantee recovery of funds</strong>. Always work directly
              with your bank and official law enforcement or cybercrime authorities.
            </p>
          </div>
        </div>
      </div>

      {/* Progress & Quick Actions */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-6">
        <div className="min-w-[240px] flex-1">
          <div className="flex items-baseline justify-between gap-4">
            <h3 className="text-base font-bold text-slate-900">
              Incident response checklist
            </h3>
            <span className="font-mono text-sm font-semibold text-blue-700 tabular-nums">
              {completedCount} of {steps.length} completed ({percent}%)
            </span>
          </div>
          <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-gradient-to-r from-blue-600 to-purple-600 transition-all duration-300"
              style={{ width: `${percent}%` }}
            />
          </div>
          <p className="mt-2 text-xs text-slate-500">
            Check off each step as your team responds to a suspected fraudulent payment change.
            Progress is saved locally.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onResetChecklist}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset checklist
          </button>
          <button
            type="button"
            onClick={() => onNavigate('complaints')}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:border-red-300 hover:text-red-700 whitespace-nowrap"
          >
            <FileWarning className="h-3.5 w-3.5" />
            File complaint
          </button>
          <button
            type="button"
            onClick={() => onNavigate('reports')}
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800 whitespace-nowrap"
          >
            <FileDown className="h-3.5 w-3.5" />
            Generate PDF dossier
          </button>
        </div>
      </div>

      {/* Checklist Steps */}
      <div className="space-y-3">
        {steps
          .slice()
          .sort((a, b) => a.order - b.order)
          .map((step) => (
            <div
              key={step.id}
              className={`rounded-xl border bg-white p-5 transition-colors ${
                step.completed ? 'border-emerald-200 bg-emerald-50/25' : 'border-slate-200'
              }`}
            >
              <div className="flex items-start gap-4">
                <button
                  type="button"
                  onClick={() => onToggleStep(step.id)}
                  aria-label={`Mark step ${step.order} as ${step.completed ? 'incomplete' : 'complete'}`}
                  className="mt-0.5 shrink-0 rounded text-slate-500 hover:text-blue-600 focus-visible:outline-2 focus-visible:outline-blue-600"
                >
                  {step.completed ? (
                    <CheckSquare className="h-5 w-5 text-emerald-600" />
                  ) : (
                    <Square className="h-5 w-5 text-slate-400" />
                  )}
                </button>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => onToggleStep(step.id)}
                      className="text-left"
                    >
                      <h4
                        className={`text-sm font-bold ${
                          step.completed ? 'text-slate-600 line-through' : 'text-slate-900'
                        }`}
                      >
                        0{step.order}. {step.title}
                      </h4>
                    </button>
                    {step.completed && step.completedAt && (
                      <span className="text-[11px] font-medium text-emerald-700 tabular-nums">
                        Checked {formatDateTime(step.completedAt)}
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-xs font-medium text-slate-700">{step.summary}</p>
                  <p className="mt-2 text-xs leading-relaxed text-slate-600">{step.details}</p>
                  <p className="mt-2.5 text-xs text-slate-500">
                    Note: {step.referenceNote}
                  </p>
                </div>
              </div>
            </div>
          ))}
      </div>

      {/* Reference Channels Info Card */}
      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <h3 className="text-sm font-bold text-slate-900">
          Evidence & reporting checklist quick reference
        </h3>
        <div className="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-3">
          <div>
            <p className="text-xs font-semibold text-slate-800">What to prepare for your bank</p>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              UTR or transfer reference ID, debit account number, beneficiary account & IFSC code,
              exact transfer amount, and timestamp of instruction.
            </p>
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-800">Digital evidence to retain</p>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              Original email files (.eml/.msg) with full routing headers, altered invoice PDFs,
              comparison notes, and call logs from independent vendor verification.
            </p>
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-800">Official reporting channels</p>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              In India: National Cyber Crime Reporting Portal (cybercrime.gov.in) or helpline 1930.
              Outside India: contact your local law enforcement cybercrime desk.
            </p>
          </div>
        </div>
        <div className="mt-5 flex justify-end border-t border-slate-100 pt-4">
          <button
            type="button"
            onClick={() => onNavigate('complaints')}
            className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700"
          >
            Go to Complaints Ledger
            <ArrowUpRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
