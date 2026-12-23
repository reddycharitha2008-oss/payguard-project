import React, { useEffect, useMemo, useState } from 'react';
import {
  Search,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Save,
  FileDown,
  FileWarning,
  Mail,
  Check,
} from 'lucide-react';
import { CurrencyCode, PaymentRequest, ReviewStatus } from '../types';
import {
  comparePaymentDetails,
  formatCurrency,
  formatDateShort,
  formatDateTime,
  getChangedFieldLabels,
} from '../utils/format';

interface PaymentReviewViewProps {
  payments: PaymentRequest[];
  currency: CurrencyCode;
  selectedPaymentId: string | null;
  onSelectPayment: (paymentId: string) => void;
  onSaveReview: (paymentId: string, status: ReviewStatus, notes: string) => void;
  onDownloadPdf: (payment: PaymentRequest) => void;
  onFileComplaint: (payment: PaymentRequest) => void;
  onOpenEmail: (emailId: string) => void;
}

type StatusFilter = 'All' | ReviewStatus;

export const PaymentReviewView: React.FC<PaymentReviewViewProps> = ({
  payments,
  currency,
  selectedPaymentId,
  onSelectPayment,
  onSaveReview,
  onDownloadPdf,
  onFileComplaint,
  onOpenEmail,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('All');

  const filteredPayments = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return payments.filter((p) => {
      if (statusFilter !== 'All' && p.status !== statusFilter) return false;
      if (!q) return true;
      return (
        p.id.toLowerCase().includes(q) ||
        p.invoiceRef.toLowerCase().includes(q) ||
        p.current.vendorName.toLowerCase().includes(q) ||
        p.current.beneficiaryName.toLowerCase().includes(q) ||
        p.current.ifscCode.toLowerCase().includes(q) ||
        p.current.emailAddress.toLowerCase().includes(q)
      );
    });
  }, [payments, searchQuery, statusFilter]);

  const activePayment =
    filteredPayments.find((p) => p.id === selectedPaymentId) ||
    payments.find((p) => p.id === selectedPaymentId) ||
    filteredPayments[0] ||
    null;

  const [draftStatus, setDraftStatus] = useState<ReviewStatus>(
    activePayment?.status || 'Pending'
  );
  const [draftNotes, setDraftNotes] = useState<string>(activePayment?.reviewerNotes || '');

  useEffect(() => {
    if (activePayment) {
      setDraftStatus(activePayment.status);
      setDraftNotes(activePayment.reviewerNotes);
    }
  }, [activePayment?.id, activePayment?.status, activePayment?.reviewerNotes]);

  const comparisons = activePayment
    ? comparePaymentDetails(activePayment.previous, activePayment.current, currency)
    : [];
  const changedCount = comparisons.filter((c) => c.changed).length;

  const hasUnsavedChanges =
    activePayment !== null &&
    (draftStatus !== activePayment.status || draftNotes !== activePayment.reviewerNotes);

  const handleSave = () => {
    if (!activePayment) return;
    onSaveReview(activePayment.id, draftStatus, draftNotes);
  };

  const statusOptions: Array<{
    value: ReviewStatus;
    label: string;
    desc: string;
    icon: React.ComponentType<{ className?: string }>;
    activeStyle: string;
  }> = [
    {
      value: 'Pending',
      label: 'Pending',
      desc: 'Awaiting further review',
      icon: Clock,
      activeStyle: 'border-blue-600 bg-blue-50 text-blue-900 ring-1 ring-blue-600',
    },
    {
      value: 'Needs Verification',
      label: 'Needs Verification',
      desc: 'Send to Alert Center',
      icon: AlertTriangle,
      activeStyle: 'border-red-600 bg-red-50 text-red-900 ring-1 ring-red-600',
    },
    {
      value: 'Approved',
      label: 'Approved',
      desc: 'Manually cleared',
      icon: CheckCircle2,
      activeStyle: 'border-emerald-600 bg-emerald-50 text-emerald-900 ring-1 ring-emerald-600',
    },
  ];

  const filters: StatusFilter[] = ['All', 'Needs Verification', 'Pending', 'Approved'];

  return (
    <div className="space-y-4">
      {/* Filter & Search bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-200/70 p-1">
          {filters.map((filter) => {
            const count =
              filter === 'All'
                ? payments.length
                : payments.filter((p) => p.status === filter).length;
            return (
              <button
                key={filter}
                type="button"
                onClick={() => setStatusFilter(filter)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap tabular-nums ${
                  statusFilter === filter
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {filter} ({count})
              </button>
            );
          })}
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search vendor, ID, IFSC, email..."
            aria-label="Search payment requests"
            className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-9 pr-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
          />
        </div>
      </div>

      {/* Master-Detail Split */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        {/* Left List */}
        <div className="rounded-xl border border-slate-200 bg-white xl:col-span-4">
          <div className="border-b border-slate-200 px-4 py-3 text-xs font-semibold text-slate-600">
            Payment requests · {filteredPayments.length} shown
          </div>
          <div className="max-h-[700px] overflow-y-auto divide-y divide-slate-100">
            {filteredPayments.length === 0 ? (
              <div className="p-8 text-center text-sm text-slate-500">
                No payment requests match your current search or filter.
              </div>
            ) : (
              filteredPayments.map((req) => {
                const isSelected = activePayment?.id === req.id;
                const diffCount = getChangedFieldLabels(req).length;
                return (
                  <button
                    key={req.id}
                    type="button"
                    onClick={() => onSelectPayment(req.id)}
                    className={`block w-full px-4 py-3.5 text-left transition-colors ${
                      isSelected ? 'bg-blue-50/80' : 'hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span
                        className={`truncate text-sm font-semibold ${
                          isSelected ? 'text-blue-950' : 'text-slate-900'
                        }`}
                      >
                        {req.current.vendorName}
                      </span>
                      <span className="shrink-0 font-mono text-xs font-semibold text-slate-900 tabular-nums">
                        {formatCurrency(req.current.amount, currency)}
                      </span>
                    </div>
                    <div className="mt-1 flex items-center justify-between gap-2 text-xs text-slate-500">
                      <span className="font-mono tabular-nums">
                        {req.id} · {req.invoiceRef}
                      </span>
                      <span className="tabular-nums">{formatDateShort(req.requestedDate)}</span>
                    </div>
                    <div className="mt-1.5 flex items-center justify-between gap-2 text-xs">
                      <span
                        className={`font-semibold ${
                          req.status === 'Needs Verification'
                            ? 'text-red-700'
                            : req.status === 'Approved'
                              ? 'text-emerald-700'
                              : 'text-blue-700'
                        }`}
                      >
                        {req.status}
                      </span>
                      {diffCount > 0 ? (
                        <span className="font-medium text-amber-700 tabular-nums">
                          {diffCount} changed
                        </span>
                      ) : (
                        <span className="text-slate-400">Matches baseline</span>
                      )}
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Right Side-by-Side Comparison & Decision Panel */}
        <div className="space-y-5 xl:col-span-8">
          {!activePayment ? (
            <div className="rounded-xl border border-slate-200 bg-white p-12 text-center">
              <p className="text-sm font-semibold text-slate-800">
                Select a payment request to review
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Compare previous verified instructions with the current request side by side.
              </p>
            </div>
          ) : (
            <div className="rounded-xl border border-slate-200 bg-white">
              {/* Header */}
              <div className="border-b border-slate-200 px-6 py-5">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <p className="text-xs text-slate-500 tabular-nums">
                      {activePayment.id} · {activePayment.invoiceRef} · {activePayment.category} ·
                      Fictional Demo Record
                    </p>
                    <h2 className="mt-1 text-xl font-bold tracking-tight text-slate-900">
                      {activePayment.current.vendorName}
                    </h2>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {activePayment.linkedEmailId && (
                      <button
                        type="button"
                        onClick={() => onOpenEmail(activePayment.linkedEmailId!)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap"
                      >
                        <Mail className="h-3.5 w-3.5" />
                        View email
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => onFileComplaint(activePayment)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:border-red-300 hover:text-red-700 whitespace-nowrap"
                    >
                      <FileWarning className="h-3.5 w-3.5" />
                      File complaint
                    </button>
                    <button
                      type="button"
                      onClick={() => onDownloadPdf(activePayment)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:border-blue-300 hover:text-blue-700 whitespace-nowrap"
                    >
                      <FileDown className="h-3.5 w-3.5" />
                      Download PDF
                    </button>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs">
                  <span className="text-slate-600">
                    Current decision:{' '}
                    <strong
                      className={
                        activePayment.status === 'Needs Verification'
                          ? 'text-red-700'
                          : activePayment.status === 'Approved'
                            ? 'text-emerald-700'
                            : 'text-blue-700'
                      }
                    >
                      {activePayment.status} (Manual)
                    </strong>
                  </span>
                  <span className="text-slate-400" aria-hidden="true">
                    ·
                  </span>
                  <span
                    className={
                      changedCount > 0 ? 'font-semibold text-amber-700' : 'text-emerald-700 font-medium'
                    }
                  >
                    {changedCount > 0
                      ? `${changedCount} ${changedCount === 1 ? 'field differs' : 'fields differ'} from previous verified record`
                      : 'All 6 fields match previous verified record'}
                  </span>
                  <span className="text-slate-400" aria-hidden="true">
                    ·
                  </span>
                  <span className="text-slate-500 tabular-nums">
                    Updated {formatDateTime(activePayment.lastUpdated)}
                  </span>
                </div>
              </div>

              {/* Side-by-side comparison table */}
              <div className="px-6 py-5">
                <h3 className="text-sm font-semibold text-slate-900">
                  Side-by-side payment comparison
                </h3>
                <p className="mt-0.5 text-xs text-slate-500">
                  Compare the previous verified master record against the currently requested
                  payment instructions before recording a manual decision.
                </p>

                <div className="mt-4 overflow-x-auto rounded-lg border border-slate-200">
                  <table className="w-full min-w-[600px] border-collapse text-left text-sm">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                        <th className="w-44 px-4 py-3">Payment Field</th>
                        <th className="px-4 py-3">Previous Details (Verified)</th>
                        <th className="px-4 py-3">Current Details (Requested)</th>
                        <th className="w-24 px-4 py-3 text-right">Diff</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {comparisons.map((row) => (
                        <tr
                          key={row.key}
                          className={row.changed ? 'bg-red-50/55' : 'bg-white'}
                        >
                          <td className="px-4 py-3 text-xs font-semibold text-slate-700">
                            {row.label}
                          </td>
                          <td
                            className={`px-4 py-3 text-xs text-slate-600 break-all ${
                              row.key === 'accountNumber' ||
                              row.key === 'ifscCode' ||
                              row.key === 'amount'
                                ? 'font-mono tabular-nums'
                                : ''
                            }`}
                          >
                            {row.previousValue}
                          </td>
                          <td
                            className={`px-4 py-3 text-xs break-all ${
                              row.changed
                                ? 'font-semibold text-red-900'
                                : 'text-slate-900'
                            } ${
                              row.key === 'accountNumber' ||
                              row.key === 'ifscCode' ||
                              row.key === 'amount'
                                ? 'font-mono tabular-nums'
                                : ''
                            }`}
                          >
                            {row.currentValue}
                          </td>
                          <td className="px-4 py-3 text-right text-xs font-semibold whitespace-nowrap">
                            {row.changed ? (
                              <span className="inline-flex items-center gap-1 text-red-700">
                                <AlertTriangle className="h-3.5 w-3.5" />
                                Changed
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 text-emerald-700">
                                <Check className="h-3.5 w-3.5" />
                                Match
                              </span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Manual reviewer decision form */}
                <div className="mt-6 border-t border-slate-200 pt-6">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h3 className="text-sm font-semibold text-slate-900">
                        Manual reviewer decision
                      </h3>
                      <p className="mt-0.5 text-xs text-slate-500">
                        All approvals and holds are made manually by a human reviewer.
                      </p>
                    </div>
                    {activePayment.reviewedBy && (
                      <span className="text-xs text-slate-500">
                        Last reviewed by {activePayment.reviewedBy}
                      </span>
                    )}
                  </div>

                  <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
                    {statusOptions.map((opt) => {
                      const Icon = opt.icon;
                      const selected = draftStatus === opt.value;
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => setDraftStatus(opt.value)}
                          className={`flex items-start gap-3 rounded-lg border p-3.5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-blue-600 ${
                            selected
                              ? opt.activeStyle
                              : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                          }`}
                        >
                          <Icon className="mt-0.5 h-4 w-4 shrink-0" />
                          <div>
                            <p className="text-xs font-semibold">{opt.label}</p>
                            <p className="mt-0.5 text-[11px] opacity-80">{opt.desc}</p>
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  <div className="mt-4">
                    <label
                      htmlFor="reviewer-notes"
                      className="mb-1.5 block text-xs font-semibold text-slate-700"
                    >
                      Reviewer notes
                    </label>
                    <textarea
                      id="reviewer-notes"
                      rows={3}
                      value={draftNotes}
                      onChange={(e) => setDraftNotes(e.target.value)}
                      placeholder="Document phone callbacks, vendor master record checks, or reasons for placing a hold..."
                      className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
                    />
                  </div>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                    <p className="text-xs text-slate-500">
                      {hasUnsavedChanges
                        ? 'You have unsaved manual review changes.'
                        : 'Decision and notes are synced with local browser storage.'}
                    </p>
                    <button
                      type="button"
                      onClick={handleSave}
                      className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-blue-600 to-purple-600 px-5 py-2.5 text-sm font-semibold text-white shadow-xs hover:from-blue-700 hover:to-purple-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
                    >
                      <Save className="h-4 w-4" />
                      Save Review
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
