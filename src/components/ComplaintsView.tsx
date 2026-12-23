import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  FileWarning,
  Upload,
  X,
  FileText,
  Search,
  FileDown,
  CheckCircle2,
  Trash2,
} from 'lucide-react';
import {
  ComplaintStatus,
  CurrencyCode,
  FraudComplaint,
  PaymentRequest,
  UploadedAttachment,
} from '../types';
import {
  formatCurrency,
  formatDateShort,
  formatFileSize,
  generateComplaintReference,
} from '../utils/format';

interface ComplaintsViewProps {
  complaints: FraudComplaint[];
  currency: CurrencyCode;
  prefillPayment: PaymentRequest | null;
  onClearPrefill: () => void;
  onAddComplaint: (complaint: FraudComplaint) => void;
  onUpdateComplaintStatus: (complaintId: string, status: ComplaintStatus) => void;
  onDownloadComplaintPdf: (complaint: FraudComplaint) => void;
}

const ALL_STATUSES: ComplaintStatus[] = [
  'Draft',
  'Submitted',
  'Under Review',
  'Escalated',
  'Resolved',
];

export const ComplaintsView: React.FC<ComplaintsViewProps> = ({
  complaints,
  currency,
  prefillPayment,
  onClearPrefill,
  onAddComplaint,
  onUpdateComplaintStatus,
  onDownloadComplaintPdf,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [companyName, setCompanyName] = useState('Apex Retail Ventures (Fictional)');
  const [contactPerson, setContactPerson] = useState('');
  const [incidentDate, setIncidentDate] = useState(new Date().toISOString().slice(0, 10));
  const [transactionAmount, setTransactionAmount] = useState('');
  const [beneficiaryName, setBeneficiaryName] = useState('');
  const [beneficiaryAccount, setBeneficiaryAccount] = useState('');
  const [beneficiaryIfsc, setBeneficiaryIfsc] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState<ComplaintStatus>('Submitted');
  const [attachments, setAttachments] = useState<UploadedAttachment[]>([]);
  const [linkedPaymentId, setLinkedPaymentId] = useState<string | undefined>(undefined);
  const [formError, setFormError] = useState('');
  const [lastCreatedRef, setLastCreatedRef] = useState<string | null>(null);

  // Ledger filters
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | ComplaintStatus>('All');

  useEffect(() => {
    if (!prefillPayment) return;
    setLinkedPaymentId(prefillPayment.id);
    setTransactionAmount(String(prefillPayment.current.amount));
    setBeneficiaryName(prefillPayment.current.beneficiaryName);
    setBeneficiaryAccount(prefillPayment.current.accountNumber);
    setBeneficiaryIfsc(prefillPayment.current.ifscCode);
    setIncidentDate(prefillPayment.requestedDate.slice(0, 10));
    setDescription(
      `Escalated from Payment Review ${prefillPayment.id} (${prefillPayment.invoiceRef}). ${prefillPayment.reviewReason} Reviewer notes: ${prefillPayment.reviewerNotes || 'Pending detailed review.'}`
    );
    setStatus('Submitted');
    setFormError('');
  }, [prefillPayment]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    const mapped: UploadedAttachment[] = files.map((file) => ({
      name: file.name,
      sizeBytes: file.size,
      mimeType: file.type || 'application/octet-stream',
      uploadedAt: new Date().toISOString(),
    }));
    setAttachments((prev) => [...prev, ...mapped]);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const removeAttachment = (index: number) => {
    setAttachments((prev) => prev.filter((_, i) => i !== index));
  };

  const handleFillSample = () => {
    setCompanyName('Apex Retail Ventures (Fictional)');
    setContactPerson('Priya Sharma');
    setIncidentDate(new Date().toISOString().slice(0, 10));
    setTransactionAmount('385000');
    setBeneficiaryName('Orion Supply Holdings (Unverified)');
    setBeneficiaryAccount('88001122993344');
    setBeneficiaryIfsc('ICIX0008420');
    setDescription(
      'Received an invoice email requesting an urgent bank account update from a newly registered domain. Held payment for independent verification and logged this demonstration complaint dossier.'
    );
    setStatus('Submitted');
    setFormError('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const amountNum = Number(transactionAmount);
    if (!companyName.trim() || !contactPerson.trim()) {
      setFormError('Company name and contact person are required.');
      return;
    }
    if (!incidentDate) {
      setFormError('Please select the incident date.');
      return;
    }
    if (!Number.isFinite(amountNum) || amountNum <= 0) {
      setFormError('Enter a valid positive transaction amount.');
      return;
    }
    if (!beneficiaryName.trim() || !beneficiaryAccount.trim() || !beneficiaryIfsc.trim()) {
      setFormError('Provide beneficiary name, account number, and IFSC code.');
      return;
    }
    if (description.trim().length < 20) {
      setFormError('Please enter an incident description of at least 20 characters.');
      return;
    }

    const nowIso = new Date().toISOString();
    const refNumber = generateComplaintReference();
    const newComplaint: FraudComplaint = {
      id: `CMP-${Date.now().toString().slice(-5)}`,
      referenceNumber: refNumber,
      linkedPaymentId,
      companyName: companyName.trim(),
      contactPerson: contactPerson.trim(),
      incidentDate,
      transactionAmount: amountNum,
      beneficiaryName: beneficiaryName.trim(),
      beneficiaryAccount: beneficiaryAccount.trim(),
      beneficiaryIfsc: beneficiaryIfsc.trim().toUpperCase(),
      description: description.trim(),
      attachments,
      status,
      createdAt: nowIso,
      updatedAt: nowIso,
      isFictionalDemo: true,
    };

    onAddComplaint(newComplaint);
    setLastCreatedRef(refNumber);
    setContactPerson('');
    setTransactionAmount('');
    setBeneficiaryName('');
    setBeneficiaryAccount('');
    setBeneficiaryIfsc('');
    setDescription('');
    setAttachments([]);
    setLinkedPaymentId(undefined);
    setFormError('');
    onClearPrefill();
  };

  const filteredComplaints = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return complaints.filter((c) => {
      if (statusFilter !== 'All' && c.status !== statusFilter) return false;
      if (!q) return true;
      return (
        c.referenceNumber.toLowerCase().includes(q) ||
        c.companyName.toLowerCase().includes(q) ||
        c.contactPerson.toLowerCase().includes(q) ||
        c.beneficiaryName.toLowerCase().includes(q) ||
        c.beneficiaryIfsc.toLowerCase().includes(q)
      );
    });
  }, [complaints, searchQuery, statusFilter]);

  const getStatusClass = (s: ComplaintStatus) => {
    if (s === 'Escalated') return 'text-red-700 font-semibold';
    if (s === 'Resolved') return 'text-emerald-700 font-semibold';
    if (s === 'Under Review') return 'text-purple-700 font-semibold';
    if (s === 'Submitted') return 'text-blue-700 font-semibold';
    return 'text-slate-600 font-medium';
  };

  return (
    <div className="space-y-6">
      {/* Form Section */}
      <section className="rounded-xl border border-slate-200 bg-white">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200 px-6 py-5">
          <div className="flex items-start gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-red-50 text-red-600">
              <FileWarning className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Register fraud complaint dossier
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Generates a unique PayGuard reference number for internal documentation and PDF
                reporting. Do not enter real financial credentials.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {prefillPayment && (
              <button
                type="button"
                onClick={() => {
                  onClearPrefill();
                  setLinkedPaymentId(undefined);
                }}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 whitespace-nowrap"
              >
                <X className="h-3.5 w-3.5" />
                Clear linked {prefillPayment.id}
              </button>
            )}
            <button
              type="button"
              onClick={handleFillSample}
              className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-blue-700 hover:bg-blue-50 whitespace-nowrap"
            >
              Fill sample data
            </button>
          </div>
        </div>

        {lastCreatedRef && (
          <div className="mx-6 mt-5 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs text-emerald-900">
            <span className="flex items-center gap-2 font-medium">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              Complaint logged locally with reference number{' '}
              <strong className="font-mono">{lastCreatedRef}</strong>.
            </span>
            <button
              type="button"
              onClick={() => setLastCreatedRef(null)}
              className="text-emerald-800 hover:underline"
            >
              Dismiss
            </button>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5 p-6" noValidate>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label
                htmlFor="cmp-company"
                className="mb-1.5 block text-xs font-semibold text-slate-700"
              >
                Company name *
              </label>
              <input
                id="cmp-company"
                type="text"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder="Company name"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
              />
            </div>

            <div>
              <label
                htmlFor="cmp-contact"
                className="mb-1.5 block text-xs font-semibold text-slate-700"
              >
                Contact person *
              </label>
              <input
                id="cmp-contact"
                type="text"
                value={contactPerson}
                onChange={(e) => setContactPerson(e.target.value)}
                placeholder="Full name"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
              />
            </div>

            <div>
              <label
                htmlFor="cmp-date"
                className="mb-1.5 block text-xs font-semibold text-slate-700"
              >
                Incident date *
              </label>
              <input
                id="cmp-date"
                type="date"
                value={incidentDate}
                onChange={(e) => setIncidentDate(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm tabular-nums focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
              />
            </div>

            <div>
              <label
                htmlFor="cmp-amount"
                className="mb-1.5 block text-xs font-semibold text-slate-700"
              >
                Transaction amount (INR) *
              </label>
              <input
                id="cmp-amount"
                type="number"
                min="1"
                value={transactionAmount}
                onChange={(e) => setTransactionAmount(e.target.value)}
                placeholder="e.g. 612000"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm tabular-nums focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label
                htmlFor="cmp-ben-name"
                className="mb-1.5 block text-xs font-semibold text-slate-700"
              >
                Beneficiary name *
              </label>
              <input
                id="cmp-ben-name"
                type="text"
                value={beneficiaryName}
                onChange={(e) => setBeneficiaryName(e.target.value)}
                placeholder="Reported beneficiary name"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
              />
            </div>

            <div>
              <label
                htmlFor="cmp-ben-acc"
                className="mb-1.5 block text-xs font-semibold text-slate-700"
              >
                Beneficiary account (fictional) *
              </label>
              <input
                id="cmp-ben-acc"
                type="text"
                value={beneficiaryAccount}
                onChange={(e) => setBeneficiaryAccount(e.target.value)}
                placeholder="Account number"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
              />
            </div>

            <div>
              <label
                htmlFor="cmp-ben-ifsc"
                className="mb-1.5 block text-xs font-semibold text-slate-700"
              >
                IFSC code (fictional) *
              </label>
              <input
                id="cmp-ben-ifsc"
                type="text"
                value={beneficiaryIfsc}
                onChange={(e) => setBeneficiaryIfsc(e.target.value)}
                placeholder="e.g. ICIX0004810"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm uppercase focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
              />
            </div>

            <div>
              <label
                htmlFor="cmp-status"
                className="mb-1.5 block text-xs font-semibold text-slate-700"
              >
                Complaint status
              </label>
              <select
                id="cmp-status"
                value={status}
                onChange={(e) => setStatus(e.target.value as ComplaintStatus)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
              >
                {ALL_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label
              htmlFor="cmp-desc"
              className="mb-1.5 block text-xs font-semibold text-slate-700"
            >
              Incident description *
            </label>
            <textarea
              id="cmp-desc"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Summarize what happened, how the payment request arrived, which fields changed, and what verification steps were taken..."
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
            />
          </div>

          {/* Supporting Document Upload */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Supporting documents (metadata stored locally for demo)
            </label>
            <div className="flex flex-wrap items-center gap-3">
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept=".pdf,.png,.jpg,.jpeg,.eml,.txt,.csv,.docx"
                onChange={handleFileChange}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-2 rounded-lg border border-dashed border-slate-300 bg-slate-50 px-4 py-2.5 text-xs font-semibold text-slate-700 hover:border-blue-400 hover:bg-blue-50/50 hover:text-blue-700"
              >
                <Upload className="h-4 w-4" />
                Attach invoice, email (.eml), or screenshot
              </button>
              <span className="text-xs text-slate-500">
                Files stay inside your browser session metadata only.
              </span>
            </div>

            {attachments.length > 0 && (
              <ul className="mt-3 divide-y divide-slate-100 rounded-lg border border-slate-200 bg-slate-50/60">
                {attachments.map((file, idx) => (
                  <li
                    key={`${file.name}-${idx}`}
                    className="flex items-center justify-between gap-3 px-3.5 py-2 text-xs"
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      <FileText className="h-4 w-4 shrink-0 text-slate-400" />
                      <span className="truncate font-medium text-slate-800">{file.name}</span>
                      <span className="shrink-0 text-slate-500 tabular-nums">
                        {formatFileSize(file.sizeBytes)}
                      </span>
                    </span>
                    <button
                      type="button"
                      onClick={() => removeAttachment(idx)}
                      aria-label={`Remove ${file.name}`}
                      className="rounded p-1 text-slate-400 hover:bg-slate-200 hover:text-red-600"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {formError && (
            <p role="alert" className="text-xs font-semibold text-red-600">
              {formError}
            </p>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4">
            <p className="text-xs text-slate-500">
              A unique reference ID (e.g., PG-CMP-2026-XXXX) will be assigned on submit.
            </p>
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-blue-600 to-purple-600 px-5 py-2.5 text-sm font-semibold text-white shadow-xs hover:from-blue-700 hover:to-purple-700"
            >
              Submit Complaint
            </button>
          </div>
        </form>
      </section>

      {/* Registered Complaints Ledger */}
      <section className="rounded-xl border border-slate-200 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-6 py-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Registered complaints ({complaints.length})
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Update status inline as investigation progresses or export a PDF dossier.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search ref, beneficiary..."
                aria-label="Search complaints"
                className="w-48 rounded-lg border border-slate-200 bg-slate-50 py-1.5 pl-8 pr-3 text-xs focus:border-blue-600 focus:bg-white focus:outline-none"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as 'All' | ComplaintStatus)}
              aria-label="Filter complaints by status"
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 focus:border-blue-600 focus:outline-none"
            >
              <option value="All">All statuses</option>
              {ALL_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[780px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/70 text-xs font-semibold text-slate-600">
                <th className="px-6 py-3">Reference / Date</th>
                <th className="px-4 py-3">Beneficiary Details</th>
                <th className="px-4 py-3">Contact</th>
                <th className="px-4 py-3 text-right">Amount</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-6 py-3 text-right">Report</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredComplaints.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-sm text-slate-500">
                    No complaints match your current search or status filter.
                  </td>
                </tr>
              ) : (
                filteredComplaints.map((cmp) => (
                  <tr key={cmp.id} className="hover:bg-slate-50/70">
                    <td className="px-6 py-3.5 align-top">
                      <p className="font-mono text-xs font-bold text-slate-900">
                        {cmp.referenceNumber}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-500 tabular-nums">
                        {formatDateShort(cmp.incidentDate)}
                        {cmp.attachments.length > 0 && ` · ${cmp.attachments.length} file(s)`}
                      </p>
                    </td>
                    <td className="px-4 py-3.5 align-top">
                      <p className="text-xs font-semibold text-slate-900">{cmp.beneficiaryName}</p>
                      <p className="mt-0.5 font-mono text-[11px] text-slate-500">
                        {cmp.beneficiaryAccount} · {cmp.beneficiaryIfsc}
                      </p>
                    </td>
                    <td className="px-4 py-3.5 align-top text-xs text-slate-700">
                      <p className="font-medium">{cmp.contactPerson}</p>
                      <p className="text-[11px] text-slate-500">{cmp.companyName}</p>
                    </td>
                    <td className="px-4 py-3.5 align-top text-right font-mono text-xs font-semibold text-slate-900 tabular-nums">
                      {formatCurrency(cmp.transactionAmount, currency)}
                    </td>
                    <td className="px-4 py-3.5 align-top">
                      <select
                        value={cmp.status}
                        onChange={(e) =>
                          onUpdateComplaintStatus(cmp.id, e.target.value as ComplaintStatus)
                        }
                        aria-label={`Update status for ${cmp.referenceNumber}`}
                        className={`rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs focus:border-blue-600 focus:outline-none ${getStatusClass(cmp.status)}`}
                      >
                        {ALL_STATUSES.map((s) => (
                          <option key={s} value={s} className="text-slate-900 font-normal">
                            {s}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-6 py-3.5 align-top text-right">
                      <button
                        type="button"
                        onClick={() => onDownloadComplaintPdf(cmp)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-blue-300 hover:text-blue-700 whitespace-nowrap"
                      >
                        <FileDown className="h-3.5 w-3.5" />
                        PDF
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
