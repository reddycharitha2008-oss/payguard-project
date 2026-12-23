/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { Menu, RotateCcw } from 'lucide-react';
import {
  DEFAULT_SETTINGS,
  INITIAL_COMPLAINTS,
  INITIAL_EMAILS,
  INITIAL_PAYMENTS,
  INITIAL_RECOVERY_STEPS,
} from './data/demoData';
import {
  AppSettings,
  AppState,
  ComplaintStatus,
  EmailConversation,
  FraudComplaint,
  NavPage,
  PaymentRequest,
  ReviewStatus,
} from './types';
import { generatePdfReport } from './utils/pdfReport';
import { LoginPage } from './components/LoginPage';
import { Sidebar } from './components/Sidebar';
import { DashboardView } from './components/DashboardView';
import { EmailViewer } from './components/EmailViewer';
import { PaymentReviewView } from './components/PaymentReviewView';
import { AlertCenterView } from './components/AlertCenterView';
import { ComplaintsView } from './components/ComplaintsView';
import { RecoveryView } from './components/RecoveryView';
import { ReportsView } from './components/ReportsView';
import { SettingsView } from './components/SettingsView';
import { ConfirmModal } from './components/ConfirmModal';
import { Toast, ToastMessage } from './components/Toast';

const STORAGE_KEY = 'payguard_portal_state_v1';

function getInitialState(): AppState {
  return {
    isAuthenticated: false,
    payments: INITIAL_PAYMENTS,
    emails: INITIAL_EMAILS,
    complaints: INITIAL_COMPLAINTS,
    recoverySteps: INITIAL_RECOVERY_STEPS,
    settings: DEFAULT_SETTINGS,
  };
}

function loadStateFromStorage(): AppState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return getInitialState();
    const parsed = JSON.parse(raw) as Partial<AppState>;
    if (!Array.isArray(parsed.payments) || !Array.isArray(parsed.emails)) {
      return getInitialState();
    }
    return {
      isAuthenticated: Boolean(parsed.isAuthenticated),
      payments: parsed.payments,
      emails: parsed.emails,
      complaints: Array.isArray(parsed.complaints) ? parsed.complaints : INITIAL_COMPLAINTS,
      recoverySteps: Array.isArray(parsed.recoverySteps)
        ? parsed.recoverySteps
        : INITIAL_RECOVERY_STEPS,
      settings: parsed.settings ? { ...DEFAULT_SETTINGS, ...parsed.settings } : DEFAULT_SETTINGS,
    };
  } catch {
    return getInitialState();
  }
}

const PAGE_META: Record<NavPage, { title: string; subtitle: string }> = {
  dashboard: {
    title: 'Dashboard',
    subtitle: 'Overview of fictional payment review activity and documented fraud complaints',
  },
  emails: {
    title: 'Email Viewer',
    subtitle: 'Inspect sample vendor threads or paste a new business email for manual review',
  },
  review: {
    title: 'Payment Review',
    subtitle: 'Compare previous and current payment details side by side and record a manual decision',
  },
  alerts: {
    title: 'Alert Center',
    subtitle: 'Payment requests flagged as needing verification prior to release',
  },
  complaints: {
    title: 'Complaints',
    subtitle: 'Register suspected fraud dossiers and track complaint status locally',
  },
  recovery: {
    title: 'Recovery Assistance',
    subtitle: 'Step-by-step incident response checklist and official reporting guidance',
  },
  reports: {
    title: 'Reports',
    subtitle: 'Preview and download formatted PDF incident dossiers or CSV summaries',
  },
  settings: {
    title: 'Settings',
    subtitle: 'Configure demo reviewer profile, display currency, and local dataset',
  },
};

export default function App() {
  const [state, setState] = useState<AppState>(() => loadStateFromStorage());
  const [activePage, setActivePage] = useState<NavPage>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [selectedPaymentId, setSelectedPaymentId] = useState<string | null>(
    INITIAL_PAYMENTS[0].id
  );
  const [selectedEmailId, setSelectedEmailId] = useState<string | null>(INITIAL_EMAILS[0].id);
  const [prefillComplaintPayment, setPrefillComplaintPayment] = useState<PaymentRequest | null>(
    null
  );
  const [resetModalOpen, setResetModalOpen] = useState(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors gracefully
    }
  }, [state]);

  const showToast = (type: ToastMessage['type'], title: string, description?: string) => {
    setToast({ id: String(Date.now()), type, title, description });
  };

  const handleLogin = (email: string) => {
    setState((prev) => ({
      ...prev,
      isAuthenticated: true,
      settings: {
        ...prev.settings,
        reviewer: {
          ...prev.settings.reviewer,
          email: email || prev.settings.reviewer.email,
        },
      },
    }));
    setActivePage('dashboard');
    showToast('info', 'Entered PayGuard demo portal', 'All records displayed are fictional demonstration data.');
  };

  const handleLogout = () => {
    setState((prev) => ({ ...prev, isAuthenticated: false }));
    setMobileMenuOpen(false);
  };

  const handleOpenPayment = (paymentId: string) => {
    setSelectedPaymentId(paymentId);
    setActivePage('review');
  };

  const handleOpenEmail = (emailId: string) => {
    setSelectedEmailId(emailId);
    setActivePage('emails');
  };

  const handleSaveReview = (paymentId: string, status: ReviewStatus, notes: string) => {
    const nowIso = new Date().toISOString();
    setState((prev) => ({
      ...prev,
      payments: prev.payments.map((p) =>
        p.id === paymentId
          ? {
              ...p,
              status,
              reviewerNotes: notes,
              lastUpdated: nowIso,
              reviewedBy: prev.settings.reviewer.name,
              alertReviewed: status === 'Needs Verification' ? false : true,
            }
          : p
      ),
    }));
    showToast(
      status === 'Needs Verification' ? 'warning' : 'success',
      `Saved manual decision: ${status}`,
      `${paymentId} notes and status updated locally.`
    );
  };

  const handleToggleAlertReviewed = (paymentId: string) => {
    let nextReviewed = false;
    setState((prev) => ({
      ...prev,
      payments: prev.payments.map((p) => {
        if (p.id !== paymentId) return p;
        nextReviewed = !p.alertReviewed;
        return { ...p, alertReviewed: nextReviewed, lastUpdated: new Date().toISOString() };
      }),
    }));
    showToast(
      'success',
      nextReviewed ? 'Alert marked as reviewed' : 'Alert reopened',
      `${paymentId} updated in Alert Center.`
    );
  };

  const handleCreateEmailAndPayment = (
    conversation: EmailConversation,
    payment: PaymentRequest
  ) => {
    setState((prev) => ({
      ...prev,
      emails: [conversation, ...prev.emails],
      payments: [payment, ...prev.payments],
    }));
    setSelectedEmailId(conversation.id);
    setSelectedPaymentId(payment.id);
    showToast(
      'success',
      'Email logged & queued for review',
      `Created ${conversation.id} linked to ${payment.id}.`
    );
  };

  const handleFileComplaintFromPayment = (payment: PaymentRequest) => {
    setPrefillComplaintPayment(payment);
    setActivePage('complaints');
    showToast('info', 'Complaint form pre-filled', `Linked details from ${payment.id}.`);
  };

  const handleAddComplaint = (complaint: FraudComplaint) => {
    setState((prev) => ({
      ...prev,
      complaints: [complaint, ...prev.complaints],
    }));
    showToast(
      'success',
      'Complaint registered locally',
      `Reference number ${complaint.referenceNumber} generated.`
    );
  };

  const handleUpdateComplaintStatus = (complaintId: string, status: ComplaintStatus) => {
    setState((prev) => ({
      ...prev,
      complaints: prev.complaints.map((c) =>
        c.id === complaintId ? { ...c, status, updatedAt: new Date().toISOString() } : c
      ),
    }));
    showToast('success', 'Complaint status updated', `Status set to ${status}.`);
  };

  const handleToggleRecoveryStep = (stepId: string) => {
    setState((prev) => ({
      ...prev,
      recoverySteps: prev.recoverySteps.map((s) =>
        s.id === stepId
          ? {
              ...s,
              completed: !s.completed,
              completedAt: !s.completed ? new Date().toISOString() : undefined,
            }
          : s
      ),
    }));
  };

  const handleResetChecklist = () => {
    setState((prev) => ({
      ...prev,
      recoverySteps: INITIAL_RECOVERY_STEPS.map((s) => ({
        ...s,
        completed: false,
        completedAt: undefined,
      })),
    }));
    showToast('info', 'Recovery checklist reset', 'All 6 steps cleared.');
  };

  const handleSaveSettings = (settings: AppSettings) => {
    setState((prev) => ({ ...prev, settings }));
    showToast('success', 'Preferences saved', 'Updated reviewer profile and display format.');
  };

  const handleConfirmResetDemo = () => {
    const fresh: AppState = {
      ...getInitialState(),
      isAuthenticated: true,
    };
    setState(fresh);
    setSelectedPaymentId(INITIAL_PAYMENTS[0].id);
    setSelectedEmailId(INITIAL_EMAILS[0].id);
    setPrefillComplaintPayment(null);
    setResetModalOpen(false);
    showToast(
      'success',
      'Demo data restored',
      'All 12 payment requests, 6 email threads, and 4 complaints reset to defaults.'
    );
  };

  const handleDownloadPdf = (payment?: PaymentRequest, complaint?: FraudComplaint) => {
    const linkedComplaint =
      complaint ||
      (payment ? state.complaints.find((c) => c.linkedPaymentId === payment.id) : undefined);
    const linkedPayment =
      payment ||
      (complaint?.linkedPaymentId
        ? state.payments.find((p) => p.id === complaint.linkedPaymentId)
        : undefined);

    generatePdfReport({
      payment: linkedPayment,
      complaint: linkedComplaint,
      currency: state.settings.currency,
      reviewerName: state.settings.reviewer.name,
    });

    showToast(
      'success',
      'PDF report downloaded',
      'Generated dossier with payment details, notes, and timestamps.'
    );
  };

  if (!state.isAuthenticated) {
    return (
      <>
        <LoginPage onLogin={handleLogin} />
        <Toast toast={toast} onDismiss={() => setToast(null)} />
      </>
    );
  }

  const openAlertsCount = state.payments.filter(
    (p) => p.status === 'Needs Verification' && !p.alertReviewed
  ).length;
  const pendingReviewsCount = state.payments.filter((p) => p.status === 'Pending').length;
  const pageInfo = PAGE_META[activePage];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Sidebar
        activePage={activePage}
        onSelectPage={setActivePage}
        openAlertsCount={openAlertsCount}
        pendingReviewsCount={pendingReviewsCount}
        reviewer={state.settings.reviewer}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        onLogout={handleLogout}
      />

      <div className="flex min-h-screen flex-col lg:pl-64">
        {/* Top bar */}
        <header className="sticky top-0 z-20 flex items-center justify-between gap-4 border-b border-slate-200 bg-white/95 px-4 py-3.5 backdrop-blur-xs sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <h1 className="truncate text-lg font-bold tracking-tight text-slate-900">
                {pageInfo.title}
              </h1>
              <p className="hidden truncate text-xs text-slate-500 sm:block">
                {pageInfo.subtitle}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <span className="hidden text-xs font-medium text-slate-500 md:inline whitespace-nowrap">
              Fictional Demo Data
            </span>
            <button
              type="button"
              onClick={() => setResetModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:border-slate-300 hover:bg-slate-50 whitespace-nowrap"
            >
              <RotateCcw className="h-3.5 w-3.5 text-slate-500" />
              <span className="hidden sm:inline">Reset Demo Data</span>
              <span className="sm:hidden">Reset</span>
            </button>
          </div>
        </header>

        {/* Main Workspace */}
        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-[1400px]">
            {activePage === 'dashboard' && (
              <DashboardView
                payments={state.payments}
                emails={state.emails}
                complaints={state.complaints}
                currency={state.settings.currency}
                onNavigate={setActivePage}
                onOpenPayment={handleOpenPayment}
                onOpenEmail={handleOpenEmail}
              />
            )}

            {activePage === 'emails' && (
              <EmailViewer
                emails={state.emails}
                payments={state.payments}
                currency={state.settings.currency}
                selectedEmailId={selectedEmailId}
                onSelectEmail={setSelectedEmailId}
                onOpenPayment={handleOpenPayment}
                onCreateEmailAndPayment={handleCreateEmailAndPayment}
              />
            )}

            {activePage === 'review' && (
              <PaymentReviewView
                payments={state.payments}
                currency={state.settings.currency}
                selectedPaymentId={selectedPaymentId}
                onSelectPayment={setSelectedPaymentId}
                onSaveReview={handleSaveReview}
                onDownloadPdf={(payment) => handleDownloadPdf(payment)}
                onFileComplaint={handleFileComplaintFromPayment}
                onOpenEmail={handleOpenEmail}
              />
            )}

            {activePage === 'alerts' && (
              <AlertCenterView
                payments={state.payments}
                currency={state.settings.currency}
                onToggleAlertReviewed={handleToggleAlertReviewed}
                onOpenPayment={handleOpenPayment}
                onFileComplaint={handleFileComplaintFromPayment}
                onDownloadPdf={(payment) => handleDownloadPdf(payment)}
              />
            )}

            {activePage === 'complaints' && (
              <ComplaintsView
                complaints={state.complaints}
                currency={state.settings.currency}
                prefillPayment={prefillComplaintPayment}
                onClearPrefill={() => setPrefillComplaintPayment(null)}
                onAddComplaint={handleAddComplaint}
                onUpdateComplaintStatus={handleUpdateComplaintStatus}
                onDownloadComplaintPdf={(complaint) => handleDownloadPdf(undefined, complaint)}
              />
            )}

            {activePage === 'recovery' && (
              <RecoveryView
                steps={state.recoverySteps}
                onToggleStep={handleToggleRecoveryStep}
                onResetChecklist={handleResetChecklist}
                onNavigate={setActivePage}
              />
            )}

            {activePage === 'reports' && (
              <ReportsView
                payments={state.payments}
                complaints={state.complaints}
                currency={state.settings.currency}
                reviewerName={state.settings.reviewer.name}
                onDownloadPdf={handleDownloadPdf}
              />
            )}

            {activePage === 'settings' && (
              <SettingsView
                settings={state.settings}
                counts={{
                  payments: state.payments.length,
                  emails: state.emails.length,
                  complaints: state.complaints.length,
                }}
                onSaveSettings={handleSaveSettings}
                onRequestResetDemo={() => setResetModalOpen(true)}
                onLogout={handleLogout}
              />
            )}
          </div>
        </main>

        {/* Quiet Footer */}
        <footer className="border-t border-slate-200 bg-white px-4 py-3 text-xs text-slate-500 sm:px-6 lg:px-8">
          <div className="mx-auto flex max-w-[1400px] flex-wrap items-center justify-between gap-2">
            <span>
              PayGuard – Business Payment Review Portal · Fictional demonstration dataset
            </span>
            <span>
              Manual review decisions only · Not connected to banks or email inboxes
            </span>
          </div>
        </footer>
      </div>

      <ConfirmModal
        open={resetModalOpen}
        title="Reset all demo data?"
        description="This will erase any pasted emails, review note edits, newly registered complaints, and checklist progress stored in your browser, restoring the original 12 fictional payment requests and 6 email conversations."
        confirmLabel="Reset Demo Data"
        destructive
        onConfirm={handleConfirmResetDemo}
        onCancel={() => setResetModalOpen(false)}
      />

      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
