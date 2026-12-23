import React, { useMemo, useState } from 'react';
import {
  ShieldAlert,
  CheckCircle2,
  ArrowUpRight,
  FileWarning,
  FileDown,
  PhoneCall,
  RotateCcw,
} from 'lucide-react';
import { CurrencyCode, PaymentRequest } from '../types';
import { formatCurrency, formatDateShort, getChangedFieldLabels } from '../utils/format';

interface AlertCenterViewProps {
  payments: PaymentRequest[];
  currency: CurrencyCode;
  onToggleAlertReviewed: (paymentId: string) => void;
  onOpenPayment: (paymentId: string) => void;
  onFileComplaint: (payment: PaymentRequest) => void;
  onDownloadPdf: (payment: PaymentRequest) => void;
}

type AlertFilter = 'open' | 'reviewed' | 'all';

export const AlertCenterView: React.FC<AlertCenterViewProps> = ({
  payments,
  currency,
  onToggleAlertReviewed,
  onOpenPayment,
  onFileComplaint,
  onDownloadPdf,
}) => {
  const [filter, setFilter] = useState<AlertFilter>('all');

  const flaggedPayments = useMemo(
    () => payments.filter((p) => p.status === 'Needs Verification'),
    [payments]
  );

  const visibleAlerts = useMemo(() => {
    if (filter === 'open') return flaggedPayments.filter((p) => !p.alertReviewed);
    if (filter === 'reviewed') return flaggedPayments.filter((p) => p.alertReviewed);
    return flaggedPayments;
  }, [flaggedPayments, filter]);

  const unreviewedCount = flaggedPayments.filter((p) => !p.alertReviewed).length;
  const reviewedCount = flaggedPayments.filter((p) => p.alertReviewed).length;

  return (
    <div className="space-y-5">
      {/* Independent verification guidance banner */}
      <div className="rounded-xl border border-amber-200 bg-amber-50/80 p-5">
        <div className="flex flex-wrap items-start gap-3.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-amber-100 text-amber-800">
            <PhoneCall className="h-5 w-5" />
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="text-sm font-semibold text-amber-950">
              Always perform independent verification before releasing flagged payments
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-amber-900/90">
              Call the vendor using a previously verified phone number stored in your company
              directory or ERP vendor master record. Never rely solely on phone numbers, reply-to
              addresses, or urgency claims inside the disputed email.
            </p>
          </div>
        </div>
      </div>

      {/* Filter tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-200/70 p-1">
          <button
            type="button"
            onClick={() => setFilter('all')}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap tabular-nums ${
              filter === 'all'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            All alerts ({flaggedPayments.length})
          </button>
          <button
            type="button"
            onClick={() => setFilter('open')}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap tabular-nums ${
              filter === 'open'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Unreviewed ({unreviewedCount})
          </button>
          <button
            type="button"
            onClick={() => setFilter('reviewed')}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap tabular-nums ${
              filter === 'reviewed'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Marked reviewed ({reviewedCount})
          </button>
        </div>

        <p className="text-xs text-slate-500">
          Showing payment requests manually marked as <strong className="text-slate-700">Needs Verification</strong>
        </p>
      </div>

      {/* Warning Cards */}
      {visibleAlerts.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-12 text-center">
          <CheckCircle2 className="mx-auto h-8 w-8 text-emerald-600" />
          <p className="mt-3 text-sm font-semibold text-slate-900">
            No alerts match this view
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Payment requests manually set to Needs Verification in Payment Review will appear here.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {visibleAlerts.map((alert) => {
            const changedFields = getChangedFieldLabels(alert);
            return (
              <article
                key={alert.id}
                className={`flex flex-col justify-between rounded-xl border bg-white p-6 ${
                  alert.alertReviewed ? 'border-slate-200' : 'border-red-200'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3 min-w-0">
                      <div
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                          alert.alertReviewed
                            ? 'bg-slate-100 text-slate-600'
                            : 'bg-red-50 text-red-600'
                        }`}
                      >
                        {alert.alertReviewed ? (
                          <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                        ) : (
                          <ShieldAlert className="h-5 w-5" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs text-slate-500 tabular-nums">
                          {alert.id} · {alert.invoiceRef} · {formatDateShort(alert.requestedDate)}
                        </p>
                        <h3 className="mt-0.5 truncate text-base font-bold text-slate-900">
                          {alert.current.vendorName}
                        </h3>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <p className="font-mono text-sm font-bold text-slate-900 tabular-nums">
                        {formatCurrency(alert.current.amount, currency)}
                      </p>
                      <p
                        className={`mt-0.5 text-xs font-semibold ${
                          alert.alertReviewed ? 'text-emerald-700' : 'text-red-700'
                        }`}
                      >
                        {alert.alertReviewed ? 'Alert reviewed' : 'Action required'}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 space-y-3 border-t border-slate-100 pt-4 text-xs">
                    <div>
                      <span className="font-semibold text-slate-700">Changed fields: </span>
                      <span className="text-red-800">
                        {changedFields.length > 0
                          ? changedFields.join(', ')
                          : 'Manual hold without field difference'}
                      </span>
                    </div>

                    <div>
                      <p className="font-semibold text-slate-700">Review reason</p>
                      <p className="mt-0.5 leading-relaxed text-slate-600">{alert.reviewReason}</p>
                    </div>

                    <div className="rounded-lg bg-slate-50 p-3">
                      <p className="font-semibold text-slate-800">Recommended next action</p>
                      <p className="mt-0.5 leading-relaxed text-slate-600">
                        {alert.recommendedAction}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-4">
                  <button
                    type="button"
                    onClick={() => onToggleAlertReviewed(alert.id)}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                      alert.alertReviewed
                        ? 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                        : 'bg-slate-900 text-white hover:bg-slate-800'
                    }`}
                  >
                    {alert.alertReviewed ? (
                      <>
                        <RotateCcw className="h-3.5 w-3.5" />
                        Reopen alert
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Mark alert as reviewed
                      </>
                    )}
                  </button>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onOpenPayment(alert.id)}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:border-blue-300 hover:text-blue-700 whitespace-nowrap"
                    >
                      Inspect
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onFileComplaint(alert)}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:border-red-300 hover:text-red-700 whitespace-nowrap"
                    >
                      <FileWarning className="h-3.5 w-3.5" />
                      Complaint
                    </button>
                    <button
                      type="button"
                      onClick={() => onDownloadPdf(alert)}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:border-blue-300 hover:text-blue-700 whitespace-nowrap"
                    >
                      <FileDown className="h-3.5 w-3.5" />
                      PDF
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
