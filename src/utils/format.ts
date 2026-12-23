import { CurrencyCode, FieldComparison, PaymentDetails, PaymentRequest } from '../types';

const USD_RATE = 84;

export function formatCurrency(amountInr: number, currency: CurrencyCode = 'INR'): string {
  if (currency === 'USD') {
    const usd = amountInr / USD_RATE;
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 2,
    }).format(usd);
  }
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amountInr);
}

export function formatDateShort(dateStr: string): string {
  const parsed = new Date(dateStr);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(parsed);
}

export function formatDateTime(dateStr: string): string {
  const parsed = new Date(dateStr);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(parsed);
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function comparePaymentDetails(
  previous: PaymentDetails,
  current: PaymentDetails,
  currency: CurrencyCode = 'INR'
): FieldComparison[] {
  const rows: Array<{ key: keyof PaymentDetails; label: string; isAmount?: boolean }> = [
    { key: 'vendorName', label: 'Vendor name' },
    { key: 'beneficiaryName', label: 'Beneficiary name' },
    { key: 'accountNumber', label: 'Bank account number' },
    { key: 'ifscCode', label: 'IFSC code' },
    { key: 'amount', label: 'Payment amount', isAmount: true },
    { key: 'emailAddress', label: 'Email address' },
  ];

  return rows.map((row) => {
    const prevRaw = previous[row.key];
    const currRaw = current[row.key];
    const changed =
      typeof prevRaw === 'number' && typeof currRaw === 'number'
        ? prevRaw !== currRaw
        : String(prevRaw).trim().toLowerCase() !== String(currRaw).trim().toLowerCase();

    return {
      key: row.key,
      label: row.label,
      previousValue: row.isAmount ? formatCurrency(Number(prevRaw), currency) : String(prevRaw),
      currentValue: row.isAmount ? formatCurrency(Number(currRaw), currency) : String(currRaw),
      changed,
    };
  });
}

export function getChangedFieldLabels(payment: PaymentRequest): string[] {
  return comparePaymentDetails(payment.previous, payment.current)
    .filter((f) => f.changed)
    .map((f) => f.label);
}

export function generateComplaintReference(): string {
  const year = new Date().getFullYear();
  const rand = Math.floor(1000 + Math.random() * 9000);
  const stamp = String(Date.now()).slice(-3);
  return `PG-CMP-${year}-${rand}${stamp.slice(0, 1)}`;
}

export function exportPaymentsToCsv(payments: PaymentRequest[], currency: CurrencyCode): void {
  const headers = [
    'Request ID',
    'Invoice Ref',
    'Status (Manual Decision)',
    'Date',
    'Vendor Name',
    'Prev Beneficiary',
    'Curr Beneficiary',
    'Prev Account',
    'Curr Account',
    'Prev IFSC',
    'Curr IFSC',
    `Amount (${currency})`,
    'Prev Email',
    'Curr Email',
    'Changed Fields',
    'Reviewer Notes',
  ];

  const escape = (val: string | number) => {
    const str = String(val ?? '');
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const rows = payments.map((p) => [
    p.id,
    p.invoiceRef,
    p.status,
    formatDateShort(p.requestedDate),
    p.current.vendorName,
    p.previous.beneficiaryName,
    p.current.beneficiaryName,
    p.previous.accountNumber,
    p.current.accountNumber,
    p.previous.ifscCode,
    p.current.ifscCode,
    formatCurrency(p.current.amount, currency),
    p.previous.emailAddress,
    p.current.emailAddress,
    getChangedFieldLabels(p).join('; ') || 'None',
    p.reviewerNotes || '',
  ]);

  const csvContent = [headers, ...rows].map((row) => row.map(escape).join(',')).join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `PayGuard_Fictional_Payment_Reviews_${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
