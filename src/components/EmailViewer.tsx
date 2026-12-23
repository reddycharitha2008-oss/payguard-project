import React, { useMemo, useState } from 'react';
import {
  Search,
  Plus,
  X,
  ArrowUpRight,
  Mail,
  Send,
  Inbox,
  FileSearch,
} from 'lucide-react';
import { CurrencyCode, EmailConversation, PaymentDetails, PaymentRequest } from '../types';
import { formatDateShort, formatDateTime, formatCurrency } from '../utils/format';

interface EmailViewerProps {
  emails: EmailConversation[];
  payments: PaymentRequest[];
  currency: CurrencyCode;
  selectedEmailId: string | null;
  onSelectEmail: (emailId: string) => void;
  onOpenPayment: (paymentId: string) => void;
  onCreateEmailAndPayment: (
    conversation: EmailConversation,
    payment: PaymentRequest
  ) => void;
}

type TagFilter = 'All' | EmailConversation['tag'];

export const EmailViewer: React.FC<EmailViewerProps> = ({
  emails,
  payments,
  currency,
  selectedEmailId,
  onSelectEmail,
  onOpenPayment,
  onCreateEmailAndPayment,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [tagFilter, setTagFilter] = useState<TagFilter>('All');
  const [modalOpen, setModalOpen] = useState(false);

  // Paste email & manual payment form state
  const [subject, setSubject] = useState('');
  const [senderName, setSenderName] = useState('');
  const [senderEmail, setSenderEmail] = useState('');
  const [emailBody, setEmailBody] = useState('');
  const [vendorName, setVendorName] = useState('');
  const [currBeneficiary, setCurrBeneficiary] = useState('');
  const [currAccount, setCurrAccount] = useState('');
  const [currIfsc, setCurrIfsc] = useState('');
  const [currAmount, setCurrAmount] = useState('');
  const [prevBeneficiary, setPrevBeneficiary] = useState('');
  const [prevAccount, setPrevAccount] = useState('');
  const [prevIfsc, setPrevIfsc] = useState('');
  const [prevEmail, setPrevEmail] = useState('');
  const [prevAmount, setPrevAmount] = useState('');
  const [formError, setFormError] = useState('');

  const filteredEmails = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return emails.filter((eml) => {
      if (tagFilter !== 'All' && eml.tag !== tagFilter) return false;
      if (!q) return true;
      return (
        eml.subject.toLowerCase().includes(q) ||
        eml.vendorName.toLowerCase().includes(q) ||
        eml.messages.some(
          (m) =>
            m.senderEmail.toLowerCase().includes(q) ||
            m.senderName.toLowerCase().includes(q) ||
            m.body.toLowerCase().includes(q)
        )
      );
    });
  }, [emails, searchQuery, tagFilter]);

  const activeEmail =
    filteredEmails.find((e) => e.id === selectedEmailId) ||
    emails.find((e) => e.id === selectedEmailId) ||
    filteredEmails[0] ||
    null;

  const linkedPayment = activeEmail?.linkedPaymentId
    ? payments.find((p) => p.id === activeEmail.linkedPaymentId)
    : undefined;

  const resetForm = () => {
    setSubject('');
    setSenderName('');
    setSenderEmail('');
    setEmailBody('');
    setVendorName('');
    setCurrBeneficiary('');
    setCurrAccount('');
    setCurrIfsc('');
    setCurrAmount('');
    setPrevBeneficiary('');
    setPrevAccount('');
    setPrevIfsc('');
    setPrevEmail('');
    setPrevAmount('');
    setFormError('');
  };

  const handleLoadSamplePaste = () => {
    setSubject('Revised Remittance Account – Invoice INV-SP-9910');
    setSenderName('Rakesh Sharma (Claimed)');
    setSenderEmail('finance@solstice-pack-billing.example');
    setVendorName('Solstice Packaging Corp');
    setEmailBody(
      'Dear AP Team,\n\nOur primary bank branch is undergoing system maintenance. Please remit Invoice INV-SP-9910 (₹4,65,000) to our temporary settlement account instead:\n\nBeneficiary: Solstice Trading Associates\nAccount: 99881122004477\nIFSC: ICIX0009912\n\nPlease share confirmation once submitted.\n\nRegards,\nRakesh Sharma'
    );
    setCurrBeneficiary('Solstice Trading Associates');
    setCurrAccount('99881122004477');
    setCurrIfsc('ICIX0009912');
    setCurrAmount('465000');
    setPrevBeneficiary('Solstice Packaging Corp');
    setPrevAccount('11002299338844');
    setPrevIfsc('SBNX0003011');
    setPrevEmail('receivables@solsticepack.example');
    setPrevAmount('410000');
    setFormError('');
  };

  const handleSubmitNewEmail = (e: React.FormEvent) => {
    e.preventDefault();
    const amountNum = Number(currAmount);
    if (!subject.trim() || !senderEmail.trim() || !emailBody.trim()) {
      setFormError('Please provide the email subject, sender email, and pasted message body.');
      return;
    }
    if (!senderEmail.includes('@')) {
      setFormError('Enter a valid sender email address.');
      return;
    }
    if (!vendorName.trim() || !currBeneficiary.trim() || !currAccount.trim() || !currIfsc.trim()) {
      setFormError('Please fill in all current payment details for manual comparison.');
      return;
    }
    if (!Number.isFinite(amountNum) || amountNum <= 0) {
      setFormError('Enter a valid positive payment amount.');
      return;
    }

    const nowIso = new Date().toISOString();
    const emailId = `EML-${Date.now().toString().slice(-4)}`;
    const paymentId = `REQ-2026-${Math.floor(200 + Math.random() * 799)}`;

    const currentDetails: PaymentDetails = {
      vendorName: vendorName.trim(),
      beneficiaryName: currBeneficiary.trim(),
      accountNumber: currAccount.trim(),
      ifscCode: currIfsc.trim().toUpperCase(),
      amount: amountNum,
      emailAddress: senderEmail.trim(),
    };

    const previousDetails: PaymentDetails = {
      vendorName: vendorName.trim(),
      beneficiaryName: prevBeneficiary.trim() || currBeneficiary.trim(),
      accountNumber: prevAccount.trim() || currAccount.trim(),
      ifscCode: (prevIfsc.trim() || currIfsc.trim()).toUpperCase(),
      amount: Number(prevAmount) > 0 ? Number(prevAmount) : amountNum,
      emailAddress: prevEmail.trim() || senderEmail.trim(),
    };

    const hasDiff =
      previousDetails.beneficiaryName !== currentDetails.beneficiaryName ||
      previousDetails.accountNumber !== currentDetails.accountNumber ||
      previousDetails.ifscCode !== currentDetails.ifscCode ||
      previousDetails.amount !== currentDetails.amount ||
      previousDetails.emailAddress.toLowerCase() !== currentDetails.emailAddress.toLowerCase();

    const newConversation: EmailConversation = {
      id: emailId,
      subject: subject.trim(),
      vendorName: vendorName.trim(),
      lastDate: nowIso,
      tag: hasDiff ? 'Instruction Change' : 'Verification Pending',
      linkedPaymentId: paymentId,
      isFictionalDemo: true,
      messages: [
        {
          id: `MSG-${Date.now()}`,
          senderName: senderName.trim() || senderEmail.trim(),
          senderEmail: senderEmail.trim(),
          recipientEmail: 'ap@company-demo.example',
          date: nowIso,
          direction: 'inbound',
          body: emailBody.trim(),
        },
      ],
    };

    const newPayment: PaymentRequest = {
      id: paymentId,
      invoiceRef: `MAN-${Date.now().toString().slice(-4)}`,
      category: 'Manual Entry',
      requestedDate: nowIso,
      lastUpdated: nowIso,
      status: hasDiff ? 'Needs Verification' : 'Pending',
      previous: previousDetails,
      current: currentDetails,
      reviewerNotes:
        'Logged manually from pasted business email conversation. Pending reviewer decision.',
      alertReviewed: false,
      reviewReason: hasDiff
        ? 'Manually entered details differ from the provided previous baseline record.'
        : 'Newly logged email conversation awaiting manual verification.',
      recommendedAction:
        'Independently verify payment details with the vendor using a known-good phone number from master records before approving.',
      linkedEmailId: emailId,
      isFictionalDemo: true,
    };

    onCreateEmailAndPayment(newConversation, newPayment);
    resetForm();
    setModalOpen(false);
  };

  const tagOptions: TagFilter[] = [
    'All',
    'Instruction Change',
    'Verification Pending',
    'Routine Invoice',
    'Completed',
  ];

  return (
    <div className="space-y-4">
      {/* Top Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-200/70 p-1">
          {tagOptions.map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => setTagFilter(tag)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                tagFilter === tag
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tag}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-blue-600 whitespace-nowrap"
        >
          <Plus className="h-4 w-4" />
          Paste email & log payment
        </button>
      </div>

      {/* Master-Detail Split */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Conversation List */}
        <div className="flex flex-col rounded-xl border border-slate-200 bg-white lg:col-span-5 xl:col-span-4">
          <div className="border-b border-slate-200 p-3.5">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search vendor, subject, email..."
                aria-label="Search email conversations"
                className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600/15"
              />
            </div>
          </div>

          <div className="max-h-[620px] overflow-y-auto divide-y divide-slate-100">
            {filteredEmails.length === 0 ? (
              <div className="p-8 text-center">
                <Mail className="mx-auto h-6 w-6 text-slate-300" />
                <p className="mt-2 text-sm font-medium text-slate-700">No conversations found</p>
                <p className="mt-1 text-xs text-slate-500">
                  Adjust your search or paste a new business email thread.
                </p>
              </div>
            ) : (
              filteredEmails.map((eml) => {
                const isSelected = activeEmail?.id === eml.id;
                const latestMsg = eml.messages[eml.messages.length - 1];
                return (
                  <button
                    key={eml.id}
                    type="button"
                    onClick={() => onSelectEmail(eml.id)}
                    className={`block w-full px-4 py-3.5 text-left transition-colors ${
                      isSelected ? 'bg-blue-50/80' : 'hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                      <span className="truncate font-semibold text-slate-800">
                        {eml.vendorName}
                      </span>
                      <span className="shrink-0 tabular-nums">
                        {formatDateShort(eml.lastDate)}
                      </span>
                    </div>
                    <p
                      className={`mt-1 truncate text-sm ${
                        isSelected ? 'font-semibold text-blue-900' : 'font-medium text-slate-900'
                      }`}
                    >
                      {eml.subject}
                    </p>
                    <p className="mt-1 line-clamp-2 text-xs text-slate-500">
                      {latestMsg?.body.replace(/\s+/g, ' ')}
                    </p>
                    <p
                      className={`mt-2 text-[11px] font-semibold ${
                        eml.tag === 'Instruction Change'
                          ? 'text-red-700'
                          : eml.tag === 'Verification Pending'
                            ? 'text-amber-700'
                            : eml.tag === 'Completed'
                              ? 'text-emerald-700'
                              : 'text-slate-600'
                      }`}
                    >
                      {eml.tag} · {eml.messages.length}{' '}
                      {eml.messages.length === 1 ? 'message' : 'messages'}
                    </p>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Thread Detail */}
        <div className="flex flex-col rounded-xl border border-slate-200 bg-white lg:col-span-7 xl:col-span-8">
          {!activeEmail ? (
            <div className="flex flex-1 flex-col items-center justify-center p-12 text-center">
              <Mail className="h-8 w-8 text-slate-300" />
              <p className="mt-3 text-sm font-semibold text-slate-800">
                Select a conversation to inspect
              </p>
              <p className="mt-1 max-w-xs text-xs text-slate-500">
                Sample vendor emails are fictional demonstrations. No live mailbox is connected.
              </p>
            </div>
          ) : (
            <>
              <div className="border-b border-slate-200 px-6 py-5">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="min-w-0">
                    <p className="text-xs text-slate-500">
                      {activeEmail.vendorName} · {activeEmail.id} · Fictional Demo Thread
                    </p>
                    <h2 className="mt-1 text-lg font-bold tracking-tight text-slate-900">
                      {activeEmail.subject}
                    </h2>
                  </div>

                  {linkedPayment && (
                    <button
                      type="button"
                      onClick={() => onOpenPayment(linkedPayment.id)}
                      className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800 whitespace-nowrap"
                    >
                      <FileSearch className="h-3.5 w-3.5" />
                      Open payment review
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>

                {linkedPayment && (
                  <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-slate-100 pt-3.5 text-xs text-slate-600">
                    <span>
                      Linked request:{' '}
                      <strong className="font-mono text-slate-900">{linkedPayment.id}</strong>
                    </span>
                    <span>
                      Amount:{' '}
                      <strong className="font-mono text-slate-900 tabular-nums">
                        {formatCurrency(linkedPayment.current.amount, currency)}
                      </strong>
                    </span>
                    <span>
                      Status:{' '}
                      <strong
                        className={
                          linkedPayment.status === 'Needs Verification'
                            ? 'text-red-700'
                            : linkedPayment.status === 'Approved'
                              ? 'text-emerald-700'
                              : 'text-blue-700'
                        }
                      >
                        {linkedPayment.status} (Manual)
                      </strong>
                    </span>
                  </div>
                )}
              </div>

              <div className="flex-1 space-y-5 p-6">
                {activeEmail.messages.map((msg) => (
                  <article
                    key={msg.id}
                    className={`rounded-xl border p-5 ${
                      msg.direction === 'outbound'
                        ? 'border-slate-200 bg-slate-50/80'
                        : 'border-slate-200 bg-white'
                    }`}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2 border-b border-slate-100 pb-3">
                      <div className="flex items-start gap-2.5 min-w-0">
                        {msg.direction === 'outbound' ? (
                          <Send className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
                        ) : (
                          <Inbox className="mt-0.5 h-4 w-4 shrink-0 text-purple-600" />
                        )}
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-slate-900">
                            {msg.senderName}
                          </p>
                          <p className="break-all font-mono text-xs text-slate-500">
                            From: {msg.senderEmail} · To: {msg.recipientEmail}
                          </p>
                        </div>
                      </div>
                      <time className="text-xs text-slate-500 tabular-nums whitespace-nowrap">
                        {formatDateTime(msg.date)}
                      </time>
                    </div>
                    <pre className="mt-4 whitespace-pre-wrap font-sans text-sm leading-relaxed text-slate-800">
                      {msg.body}
                    </pre>
                  </article>
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Paste New Email + Manual Payment Details Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="paste-email-title"
        >
          <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-xl border border-slate-200 bg-white shadow-2xl">
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-white px-6 py-4">
              <div>
                <h3 id="paste-email-title" className="text-base font-bold text-slate-900">
                  Paste email conversation & payment details
                </h3>
                <p className="mt-0.5 text-xs text-slate-500">
                  Use fictional data only. Creates a conversation and linked manual review record.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleLoadSamplePaste}
                  className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-blue-700 hover:bg-blue-50 whitespace-nowrap"
                >
                  Fill fictional example
                </button>
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  aria-label="Close modal"
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            <form onSubmit={handleSubmitNewEmail} className="space-y-6 p-6" noValidate>
              {/* Email details */}
              <div className="space-y-4">
                <h4 className="text-xs font-semibold text-slate-900">
                  1. Email conversation details
                </h4>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-medium text-slate-700">
                      Sender name
                    </label>
                    <input
                      type="text"
                      value={senderName}
                      onChange={(e) => setSenderName(e.target.value)}
                      placeholder="e.g. Rakesh Sharma"
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-slate-700">
                      Sender email address *
                    </label>
                    <input
                      type="email"
                      value={senderEmail}
                      onChange={(e) => setSenderEmail(e.target.value)}
                      placeholder="sender@vendor-demo.example"
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
                    />
                  </div>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700">
                    Email subject *
                  </label>
                  <input
                    type="text"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="e.g. Revised remittance instructions for Invoice #..."
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700">
                    Pasted email message *
                  </label>
                  <textarea
                    rows={4}
                    value={emailBody}
                    onChange={(e) => setEmailBody(e.target.value)}
                    placeholder="Paste the business email message here..."
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
                  />
                </div>
              </div>

              {/* Current requested payment details */}
              <div className="space-y-4 border-t border-slate-200 pt-5">
                <h4 className="text-xs font-semibold text-slate-900">
                  2. Current payment details requested in email *
                </h4>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-medium text-slate-700">
                      Vendor name *
                    </label>
                    <input
                      type="text"
                      value={vendorName}
                      onChange={(e) => setVendorName(e.target.value)}
                      placeholder="Vendor company name"
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-slate-700">
                      Beneficiary name *
                    </label>
                    <input
                      type="text"
                      value={currBeneficiary}
                      onChange={(e) => setCurrBeneficiary(e.target.value)}
                      placeholder="Name on receiving account"
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-slate-700">
                      Bank account number (fictional) *
                    </label>
                    <input
                      type="text"
                      value={currAccount}
                      onChange={(e) => setCurrAccount(e.target.value)}
                      placeholder="e.g. 99881122004477"
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-slate-700">
                      IFSC code (fictional) *
                    </label>
                    <input
                      type="text"
                      value={currIfsc}
                      onChange={(e) => setCurrIfsc(e.target.value)}
                      placeholder="e.g. ICIX0009912"
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm uppercase focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-slate-700">
                      Payment amount (INR) *
                    </label>
                    <input
                      type="number"
                      min="1"
                      value={currAmount}
                      onChange={(e) => setCurrAmount(e.target.value)}
                      placeholder="e.g. 465000"
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm tabular-nums focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
                    />
                  </div>
                </div>
              </div>

              {/* Optional previous baseline */}
              <div className="space-y-4 border-t border-slate-200 pt-5">
                <div>
                  <h4 className="text-xs font-semibold text-slate-900">
                    3. Previous verified details (optional, for side-by-side comparison)
                  </h4>
                  <p className="mt-0.5 text-xs text-slate-500">
                    Leave blank if this is a brand-new vendor record.
                  </p>
                </div>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-medium text-slate-700">
                      Previous beneficiary name
                    </label>
                    <input
                      type="text"
                      value={prevBeneficiary}
                      onChange={(e) => setPrevBeneficiary(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-slate-700">
                      Previous email address
                    </label>
                    <input
                      type="email"
                      value={prevEmail}
                      onChange={(e) => setPrevEmail(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-slate-700">
                      Previous account number
                    </label>
                    <input
                      type="text"
                      value={prevAccount}
                      onChange={(e) => setPrevAccount(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-slate-700">
                      Previous IFSC code
                    </label>
                    <input
                      type="text"
                      value={prevIfsc}
                      onChange={(e) => setPrevIfsc(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm uppercase focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-slate-700">
                      Previous baseline amount (INR)
                    </label>
                    <input
                      type="number"
                      min="1"
                      value={prevAmount}
                      onChange={(e) => setPrevAmount(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm tabular-nums focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
                    />
                  </div>
                </div>
              </div>

              {formError && (
                <p role="alert" className="text-xs font-semibold text-red-600">
                  {formError}
                </p>
              )}

              <div className="flex items-center justify-end gap-2.5 border-t border-slate-200 pt-4">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
                >
                  Save & send to review
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
