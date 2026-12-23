import React, { useMemo, useState } from 'react';
import { FileDown, FileSpreadsheet, AlertTriangle, Check, ShieldCheck } from 'lucide-react';
import { CurrencyCode, FraudComplaint, PaymentRequest } from '../types';
import {
  comparePaymentDetails,
  exportPaymentsToCsv,
  formatCurrency,
  formatDateShort,
  formatDateTime,
} from '../utils/format';

interface ReportsViewProps {
  payments: PaymentRequest[];
  complaints: FraudComplaint[];
  currency: CurrencyCode;
  reviewerName: string;
  onDownloadPdf: (payment?: PaymentRequest, complaint?: FraudComplaint) => void;
}

export const ReportsView: React.FC<ReportsViewProps> = ({
  payments,
  complaints,
  currency,
  reviewerName,
  onDownloadPdf,
}) => {
  const [selectedPaymentId, setSelectedPaymentId] = useState<string>(payments[0]?.id || '');
  const [selectedComplaintId, setSelectedComplaintId] = useState<string>(
    complaints[0]?.id || 'none'
  );

  const selectedPayment = useMemo(
    () => payments.find((p) => p.id === selectedPaymentId),
    [payments, selectedPaymentId]
  );

  const selectedComplaint = useMemo(
    () =>
      selectedComplaintId === 'none'
        ? complaints.find((c) => c.linkedPaymentId === selectedPaymentId)
        : complaints.find((c) => c.id === selectedComplaintId),
    [complaints, selectedComplaintId, selectedPaymentId]
  );

  const comparisons = selectedPayment
    ? comparePaymentDetails(selectedPayment.previous, selectedPayment.current, currency)
    : [];

  return (
    <div className="space-y-6">
      {/* Selector Toolbar */}
      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="grid flex-1 grid-cols-1 gap-4 sm:grid-cols-2 min-w-[260px]">
            <div>
              <label
                htmlFor="report-payment"
                className="mb-1.5 block text-xs font-semibold text-slate-700"
              >
                Payment request to include
              </label>
              <select
                id="report-payment"
                value={selectedPaymentId}
                onChange={(e) => setSelectedPaymentId(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
              >
                {payments.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.id} · {p.current.vendorName} ({p.status})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="report-complaint"
                className="mb-1.5 block text-xs font-semibold text-slate-700"
              >
                Complaint reference to link
              </label>
              <select
                id="report-complaint"
                value={selectedComplaintId}
                onChange={(e) => setSelectedComplaintId(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
              >
                <option value="none">Auto-match linked complaint (if any)</option>
                {complaints.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.referenceNumber} · {c.beneficiaryName} ({c.status})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => exportPaymentsToCsv(payments, currency)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap"
            >
              <FileSpreadsheet className="h-4 w-4 text-emerald-600" />
              Export All CSV
            </button>
            <button
              type="button"
              onClick={() => onDownloadPdf(selectedPayment, selectedComplaint)}
              disabled={!selectedPayment && !selectedComplaint}
              className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-blue-600 to-purple-600 px-5 py-2.5 text-xs font-semibold text-white shadow-xs hover:from-blue-700 hover:to-purple-700 disabled:opacity-50 whitespace-nowrap"
            >
              <FileDown className="h-4 w-4" />
              Download PDF Report
            </button>
          </div>
        </div>
      </div>

      {/* Live Printable Report Preview */}
      <article className="mx-auto max-w-4xl overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
        {/* Preview Header */}
        <div className="bg-[#0F172A] px-8 py-6 text-white">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold tracking-tight">PayGuard</h2>
              <p className="mt-1 text-xs text-slate-300">
                Business Payment Review & Incident Documentation Report
              </p>
              <p className="mt-2 text-[11px] font-medium text-blue-300">
                Fictional Demonstration Data · Manual Review Record
              </p>
            </div>
            <div className="text-left sm:text-right">
              <p className="font-mono text-sm font-semibold text-white">
                {selectedComplaint?.referenceNumber || selectedPayment?.id || 'PG-REPORT'}
              </p>
              <p className="mt-1 text-xs text-slate-300 tabular-nums">
                Generated {formatDateTime(new Date().toISOString())}
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-7 p-8">
          {/* Meta summary */}
          <div className="grid grid-cols-1 gap-4 rounded-lg border border-slate-200 bg-slate-50/70 p-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <p className="text-[11px] font-medium text-slate-500">Complaint reference</p>
              <p className="mt-0.5 font-mono text-xs font-bold text-slate-900">
                {selectedComplaint?.referenceNumber || 'Not filed yet'}
              </p>
            </div>
            <div>
              <p className="text-[11px] font-medium text-slate-500">Payment request ID</p>
              <p className="mt-0.5 font-mono text-xs font-bold text-slate-900">
                {selectedPayment?.id || 'N/A'}
              </p>
            </div>
            <div>
              <p className="text-[11px] font-medium text-slate-500">Review status (Manual)</p>
              <p
                className={`mt-0.5 text-xs font-bold ${
                  selectedPayment?.status === 'Needs Verification'
                    ? 'text-red-700'
                    : selectedPayment?.status === 'Approved'
                      ? 'text-emerald-700'
                      : 'text-blue-700'
                }`}
              >
                {selectedPayment?.status || selectedComplaint?.status || 'Documented'}
              </p>
            </div>
            <div>
              <p className="text-[11px] font-medium text-slate-500">Reviewer</p>
              <p className="mt-0.5 text-xs font-bold text-slate-900">
                {selectedPayment?.reviewedBy || reviewerName}
              </p>
            </div>
          </div>

          {/* Incident summary */}
          <section>
            <h3 className="border-b border-slate-200 pb-2 text-sm font-bold text-slate-900">
              1. Incident summary
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-slate-700">
              {selectedComplaint ? (
                <>
                  Reported by <strong>{selectedComplaint.contactPerson}</strong> (
                  {selectedComplaint.companyName}) on{' '}
                  {formatDateShort(selectedComplaint.incidentDate)} for{' '}
                  <strong className="font-mono tabular-nums">
                    {formatCurrency(selectedComplaint.transactionAmount, currency)}
                  </strong>
                  . {selectedComplaint.description}
                </>
              ) : selectedPayment ? (
                <>
                  Invoice <strong>{selectedPayment.invoiceRef}</strong> ({selectedPayment.category})
                  dated {formatDateShort(selectedPayment.requestedDate)}.{' '}
                  {selectedPayment.reviewReason}
                </>
              ) : (
                'Select a payment request or complaint dossier above.'
              )}
            </p>
          </section>

          {/* Payment comparison */}
          {selectedPayment && (
            <section>
              <h3 className="border-b border-slate-200 pb-2 text-sm font-bold text-slate-900">
                2. Previous vs. current payment details
              </h3>
              <div className="mt-3 overflow-x-auto rounded-lg border border-slate-200">
                <table className="w-full min-w-[560px] border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 font-semibold text-slate-600">
                      <th className="px-4 py-2.5">Field</th>
                      <th className="px-4 py-2.5">Previous (Verified)</th>
                      <th className="px-4 py-2.5">Current (Requested)</th>
                      <th className="px-4 py-2.5 text-right">Diff</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {comparisons.map((row) => (
                      <tr key={row.key} className={row.changed ? 'bg-red-50/55' : 'bg-white'}>
                        <td className="px-4 py-2.5 font-semibold text-slate-700">{row.label}</td>
                        <td className="px-4 py-2.5 font-mono text-slate-600 break-all">
                          {row.previousValue}
                        </td>
                        <td
                          className={`px-4 py-2.5 font-mono break-all ${
                            row.changed ? 'font-bold text-red-900' : 'text-slate-900'
                          }`}
                        >
                          {row.currentValue}
                        </td>
                        <td className="px-4 py-2.5 text-right font-semibold whitespace-nowrap">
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
            </section>
          )}

          {/* Reviewer Notes */}
          <section>
            <h3 className="border-b border-slate-200 pb-2 text-sm font-bold text-slate-900">
              3. Reviewer notes
            </h3>
            <p className="mt-3 rounded-lg border border-slate-200 bg-slate-50/70 p-4 text-sm leading-relaxed text-slate-700">
              {selectedPayment?.reviewerNotes?.trim() ||
                'No manual reviewer notes recorded yet. Add notes in the Payment Review page before downloading the final dossier.'}
            </p>
          </section>

          {/* Recommended Actions */}
          <section>
            <h3 className="border-b border-slate-200 pb-2 text-sm font-bold text-slate-900">
              4. Recommended next actions
            </h3>
            <ol className="mt-3 list-decimal space-y-1.5 pl-5 text-sm leading-relaxed text-slate-700">
              <li>
                {selectedPayment?.recommendedAction ||
                  'Independently verify bank changes using a trusted phone number from vendor master records.'}
              </li>
              <li>
                Contact your bank immediately if any suspicious transfer was already released.
              </li>
              <li>
                Preserve original unaltered emails with SMTP headers and attached invoice PDFs.
              </li>
              <li>
                Report suspected fraud through official national cybercrime channels (e.g.,
                cybercrime.gov.in / 1930 in India).
              </li>
            </ol>
          </section>

          {/* Footer Disclaimer */}
          <div className="flex items-start gap-2.5 rounded-lg border border-blue-200 bg-blue-50/70 p-4 text-xs text-blue-900">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-blue-700" />
            <p className="leading-relaxed">
              This report uses fictional demonstration data generated by PayGuard. All review
              statuses reflect manual human decisions. PayGuard cannot reverse bank transfers or
              guarantee recovery of money.
            </p>
          </div>
        </div>
      </article>
    </div>
  );
};
