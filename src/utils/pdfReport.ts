import { jsPDF } from 'jspdf';
import { CurrencyCode, FraudComplaint, PaymentRequest } from '../types';
import { comparePaymentDetails, formatCurrency, formatDateShort, formatDateTime } from './format';

interface PdfOptions {
  payment?: PaymentRequest;
  complaint?: FraudComplaint;
  currency: CurrencyCode;
  reviewerName: string;
}

export function generatePdfReport({
  payment,
  complaint,
  currency,
  reviewerName,
}: PdfOptions): void {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 16;
  const contentWidth = pageWidth - margin * 2;
  let y = 18;

  const ensureSpace = (needed: number) => {
    if (y + needed > 278) {
      doc.addPage();
      y = 18;
    }
  };

  // Header band (Dark Navy)
  doc.setFillColor(15, 23, 42);
  doc.rect(0, 0, pageWidth, 34, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(17);
  doc.text('PayGuard', margin, 14);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(203, 213, 225);
  doc.text('Business Payment Review & Incident Documentation Report', margin, 21);

  doc.setFontSize(8);
  doc.setTextColor(147, 197, 253);
  doc.text('FICTIONAL DEMONSTRATION DATA  ·  MANUAL REVIEW RECORD', margin, 28);

  // Generated timestamp on right
  const nowStr = formatDateTime(new Date().toISOString());
  doc.setTextColor(226, 232, 240);
  doc.setFontSize(8);
  doc.text(`Generated: ${nowStr}`, pageWidth - margin, 14, { align: 'right' });
  const refLabel = complaint?.referenceNumber || payment?.id || 'PG-REPORT';
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text(`Ref: ${refLabel}`, pageWidth - margin, 22, { align: 'right' });

  y = 44;

  // Section helper
  const drawSectionTitle = (title: string) => {
    ensureSpace(14);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(15, 23, 42);
    doc.text(title, margin, y);
    y += 2.5;
    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(0.5);
    doc.line(margin, y, pageWidth - margin, y);
    y += 6;
  };

  // Summary Metadata Grid
  drawSectionTitle('1. Report Summary');

  doc.setFillColor(248, 250, 252);
  doc.roundedRect(margin, y, contentWidth, 26, 2, 2, 'F');
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(margin, y, contentWidth, 26, 2, 2, 'S');

  const metaLeftX = margin + 4;
  const metaRightX = margin + contentWidth / 2 + 4;

  doc.setFontSize(8);
  doc.setTextColor(100, 116, 139);
  doc.setFont('helvetica', 'normal');
  doc.text('Complaint Reference Number', metaLeftX, y + 6);
  doc.text('Payment Request ID', metaRightX, y + 6);

  doc.setFontSize(10);
  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.text(complaint?.referenceNumber || 'Not filed yet', metaLeftX, y + 11.5);
  doc.text(payment?.id || complaint?.linkedPaymentId || 'Manual Entry', metaRightX, y + 11.5);

  doc.setFontSize(8);
  doc.setTextColor(100, 116, 139);
  doc.setFont('helvetica', 'normal');
  doc.text('Manual Review Status', metaLeftX, y + 17.5);
  doc.text('Prepared By (Demo Reviewer)', metaRightX, y + 17.5);

  doc.setFontSize(9.5);
  const statusText = payment
    ? `${payment.status} (Manual Decision)`
    : `${complaint?.status || 'Documented'} (Complaint Status)`;
  doc.setTextColor(payment?.status === 'Needs Verification' ? 185 : 37, payment?.status === 'Needs Verification' ? 28 : 99, payment?.status === 'Needs Verification' ? 28 : 235);
  doc.setFont('helvetica', 'bold');
  doc.text(statusText, metaLeftX, y + 22.8);

  doc.setTextColor(15, 23, 42);
  doc.text(payment?.reviewedBy || reviewerName || 'Demo Reviewer', metaRightX, y + 22.8);

  y += 34;

  // Incident summary
  drawSectionTitle('2. Incident Summary');
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(51, 65, 85);

  const summaryParagraph = complaint
    ? `Company: ${complaint.companyName} | Contact: ${complaint.contactPerson} | Incident Date: ${formatDateShort(complaint.incidentDate)} | Reported Amount: ${formatCurrency(complaint.transactionAmount, currency)} | Status: ${complaint.status}\n\n${complaint.description}`
    : payment
      ? `Invoice Reference: ${payment.invoiceRef} | Category: ${payment.category} | Request Date: ${formatDateShort(payment.requestedDate)}\n\nReview Reason: ${payment.reviewReason}`
      : 'Summary documentation generated for demonstration purposes.';

  const summaryLines = doc.splitTextToSize(summaryParagraph, contentWidth);
  ensureSpace(summaryLines.length * 4.5 + 8);
  doc.text(summaryLines, margin, y);
  y += summaryLines.length * 4.5 + 8;

  // Side-by-side payment details table
  if (payment) {
    drawSectionTitle('3. Previous vs. Current Payment Details');

    const comparisons = comparePaymentDetails(payment.previous, payment.current, currency);
    const colField = 40;
    const colPrev = 57;
    const colCurr = 57;
    const colDiff = contentWidth - colField - colPrev - colCurr;

    ensureSpace(12 + comparisons.length * 9);

    // Table header
    doc.setFillColor(241, 245, 249);
    doc.rect(margin, y, contentWidth, 8, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(51, 65, 85);
    doc.text('Field', margin + 2.5, y + 5.3);
    doc.text('Previous (Verified)', margin + colField + 2, y + 5.3);
    doc.text('Current (Requested)', margin + colField + colPrev + 2, y + 5.3);
    doc.text('Diff', margin + colField + colPrev + colCurr + 2, y + 5.3);
    y += 8;

    comparisons.forEach((row, idx) => {
      if (row.changed) {
        doc.setFillColor(254, 242, 242);
      } else if (idx % 2 === 1) {
        doc.setFillColor(248, 250, 252);
      } else {
        doc.setFillColor(255, 255, 255);
      }

      const prevLines = doc.splitTextToSize(row.previousValue, colPrev - 4);
      const currLines = doc.splitTextToSize(row.currentValue, colCurr - 4);
      const maxLines = Math.max(prevLines.length, currLines.length, 1);
      const rowHeight = Math.max(8, maxLines * 4.2 + 3);

      ensureSpace(rowHeight + 2);

      doc.rect(margin, y, contentWidth, rowHeight, 'F');
      doc.setDrawColor(226, 232, 240);
      doc.line(margin, y + rowHeight, margin + contentWidth, y + rowHeight);

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.8);
      doc.setTextColor(51, 65, 85);
      doc.text(row.label, margin + 2.5, y + 5);

      doc.setFont('helvetica', 'normal');
      doc.setTextColor(71, 85, 105);
      doc.text(prevLines, margin + colField + 2, y + 5);

      doc.setFont('helvetica', row.changed ? 'bold' : 'normal');
      doc.setTextColor(row.changed ? 185 : 15, row.changed ? 28 : 23, row.changed ? 28 : 42);
      doc.text(currLines, margin + colField + colPrev + 2, y + 5);

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.2);
      doc.setTextColor(row.changed ? 185 : 22, row.changed ? 28 : 163, row.changed ? 28 : 74);
      doc.text(row.changed ? 'Changed' : 'Match', margin + colField + colPrev + colCurr + 2, y + 5);

      y += rowHeight;
    });

    y += 8;
  } else if (complaint) {
    drawSectionTitle('3. Reported Beneficiary Details');
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(51, 65, 85);
    const benLines = [
      `Beneficiary Name: ${complaint.beneficiaryName}`,
      `Bank Account Number: ${complaint.beneficiaryAccount}`,
      `IFSC Code: ${complaint.beneficiaryIfsc}`,
      `Transaction Amount: ${formatCurrency(complaint.transactionAmount, currency)}`,
    ];
    benLines.forEach((line) => {
      doc.text(line, margin, y);
      y += 5.5;
    });
    y += 4;
  }

  // Reviewer Notes
  drawSectionTitle('4. Reviewer Notes');
  const notesText =
    payment?.reviewerNotes?.trim() ||
    'No manual reviewer notes recorded yet. Record all callback verification outcomes and document references here.';
  const noteLines = doc.splitTextToSize(notesText, contentWidth - 8);
  const noteBoxHeight = Math.max(16, noteLines.length * 4.5 + 8);
  ensureSpace(noteBoxHeight + 8);

  doc.setFillColor(248, 250, 252);
  doc.roundedRect(margin, y, contentWidth, noteBoxHeight, 2, 2, 'F');
  doc.setDrawColor(203, 213, 225);
  doc.roundedRect(margin, y, contentWidth, noteBoxHeight, 2, 2, 'S');
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(30, 41, 59);
  doc.text(noteLines, margin + 4, y + 6);
  y += noteBoxHeight + 8;

  // Recommended Actions
  drawSectionTitle('5. Recommended Next Actions');
  const actions = [
    payment?.recommendedAction ||
      'Perform independent verification with the vendor using a known-good phone number from master vendor records before releasing funds.',
    'Contact your bank immediately if any suspicious transfer has already been initiated and request transaction assistance.',
    'Preserve original unaltered emails (with SMTP headers), invoices, and payment instructions for audit or law enforcement review.',
    'Report suspected business email fraud through official national cybercrime channels (e.g., cybercrime.gov.in / 1930 in India).',
  ];

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.8);
  doc.setTextColor(51, 65, 85);

  actions.forEach((action, idx) => {
    const lines = doc.splitTextToSize(`${idx + 1}. ${action}`, contentWidth - 2);
    ensureSpace(lines.length * 4.4 + 3);
    doc.text(lines, margin + 1, y);
    y += lines.length * 4.4 + 2.5;
  });

  // Disclaimer Box
  y += 4;
  ensureSpace(22);
  doc.setFillColor(239, 246, 255);
  doc.roundedRect(margin, y, contentWidth, 18, 2, 2, 'F');
  doc.setDrawColor(191, 219, 254);
  doc.roundedRect(margin, y, contentWidth, 18, 2, 2, 'S');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(30, 64, 175);
  doc.text('Prototype & Recovery Disclaimer', margin + 4, y + 6);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.6);
  doc.setTextColor(30, 58, 138);
  const discLines = doc.splitTextToSize(
    'This report is generated by PayGuard, a student hackathon prototype using fictional demonstration data. Review statuses represent manual human decisions. PayGuard does not connect to banks or email inboxes, cannot reverse bank transfers, and cannot guarantee recovery of funds.',
    contentWidth - 8
  );
  doc.text(discLines, margin + 4, y + 10.8);

  // Footer
  const totalPages = doc.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(148, 163, 184);
    doc.text(
      `PayGuard – Business Payment Review Portal  ·  Fictional Demo Record  ·  ${nowStr}`,
      margin,
      289
    );
    doc.text(`Page ${i} of ${totalPages}`, pageWidth - margin, 289, { align: 'right' });
  }

  const fileName = `PayGuard_Report_${refLabel.replace(/[^a-zA-Z0-9_-]/g, '_')}.pdf`;
  doc.save(fileName);
}
