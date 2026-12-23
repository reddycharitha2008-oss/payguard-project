export type ReviewStatus = 'Pending' | 'Approved' | 'Needs Verification';

export type ComplaintStatus =
  | 'Draft'
  | 'Submitted'
  | 'Under Review'
  | 'Escalated'
  | 'Resolved';

export type CurrencyCode = 'INR' | 'USD';

export type NavPage =
  | 'dashboard'
  | 'emails'
  | 'review'
  | 'alerts'
  | 'complaints'
  | 'recovery'
  | 'reports'
  | 'settings';

export interface PaymentDetails {
  vendorName: string;
  beneficiaryName: string;
  accountNumber: string;
  ifscCode: string;
  amount: number;
  emailAddress: string;
}

export interface PaymentRequest {
  id: string;
  invoiceRef: string;
  category: string;
  requestedDate: string;
  lastUpdated: string;
  status: ReviewStatus;
  previous: PaymentDetails;
  current: PaymentDetails;
  reviewerNotes: string;
  reviewedBy?: string;
  alertReviewed: boolean;
  reviewReason: string;
  recommendedAction: string;
  linkedEmailId?: string;
  isFictionalDemo: boolean;
}

export interface EmailMessage {
  id: string;
  senderName: string;
  senderEmail: string;
  recipientEmail: string;
  date: string;
  body: string;
  direction: 'inbound' | 'outbound';
}

export interface EmailConversation {
  id: string;
  subject: string;
  vendorName: string;
  lastDate: string;
  tag: 'Routine Invoice' | 'Instruction Change' | 'Verification Pending' | 'Completed';
  linkedPaymentId?: string;
  messages: EmailMessage[];
  isFictionalDemo: boolean;
}

export interface UploadedAttachment {
  name: string;
  sizeBytes: number;
  mimeType: string;
  uploadedAt: string;
}

export interface FraudComplaint {
  id: string;
  referenceNumber: string;
  linkedPaymentId?: string;
  companyName: string;
  contactPerson: string;
  incidentDate: string;
  transactionAmount: number;
  beneficiaryName: string;
  beneficiaryAccount: string;
  beneficiaryIfsc: string;
  description: string;
  attachments: UploadedAttachment[];
  status: ComplaintStatus;
  createdAt: string;
  updatedAt: string;
  isFictionalDemo: boolean;
}

export interface RecoveryStep {
  id: string;
  order: number;
  title: string;
  summary: string;
  details: string;
  completed: boolean;
  completedAt?: string;
  referenceNote: string;
}

export interface ReviewerProfile {
  name: string;
  email: string;
  role: string;
  department: string;
}

export interface AppSettings {
  currency: CurrencyCode;
  reviewer: ReviewerProfile;
}

export interface AppState {
  isAuthenticated: boolean;
  payments: PaymentRequest[];
  emails: EmailConversation[];
  complaints: FraudComplaint[];
  recoverySteps: RecoveryStep[];
  settings: AppSettings;
}

export type PaymentFieldKey = keyof PaymentDetails;

export interface FieldComparison {
  key: PaymentFieldKey;
  label: string;
  previousValue: string;
  currentValue: string;
  changed: boolean;
}
