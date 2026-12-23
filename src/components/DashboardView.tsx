import React, { useMemo } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell,
} from 'recharts';
import {
  ArrowUpRight,
  Clock,
  CheckCircle2,
  ShieldAlert,
  FileText,
  FileWarning,
  Mail,
} from 'lucide-react';
import {
  CurrencyCode,
  EmailConversation,
  FraudComplaint,
  NavPage,
  PaymentRequest,
} from '../types';
import { formatCurrency, formatDateShort, getChangedFieldLabels } from '../utils/format';

interface DashboardViewProps {
  payments: PaymentRequest[];
  emails: EmailConversation[];
  complaints: FraudComplaint[];
  currency: CurrencyCode;
  onNavigate: (page: NavPage) => void;
  onOpenPayment: (paymentId: string) => void;
  onOpenEmail: (emailId: string) => void;
}

const COMPLAINT_COLORS: Record<string, string> = {
  Draft: '#94A3B8',
  Submitted: '#2563EB',
  'Under Review': '#6D28D9',
  Escalated: '#DC2626',
  Resolved: '#16A34A',
};

export const DashboardView: React.FC<DashboardViewProps> = ({
  payments,
  emails,
  complaints,
  currency,
  onNavigate,
  onOpenPayment,
  onOpenEmail,
}) => {
  const stats = useMemo(() => {
    const total = payments.length;
    const pending = payments.filter((p) => p.status === 'Pending').length;
    const needsVerification = payments.filter((p) => p.status === 'Needs Verification').length;
    const approved = payments.filter((p) => p.status === 'Approved').length;
    const totalFlaggedValue = payments
      .filter((p) => p.status === 'Needs Verification')
      .reduce((sum, p) => sum + p.current.amount, 0);
    return {
      total,
      pending,
      needsVerification,
      approved,
      complaints: complaints.length,
      totalFlaggedValue,
    };
  }, [payments, complaints]);

  // Activity chart blending fictional baseline trend with live current week counts
  const activityData = useMemo(() => {
    const approvedNow = payments.filter((p) => p.status === 'Approved').length;
    const pendingNow = payments.filter((p) => p.status === 'Pending').length;
    const verifyNow = payments.filter((p) => p.status === 'Needs Verification').length;

    return [
      { period: 'Nov W3', Approved: 4, Pending: 1, Verification: 1 },
      { period: 'Nov W4', Approved: 6, Pending: 2, Verification: 1 },
      { period: 'Dec W1', Approved: 5, Pending: 1, Verification: 2 },
      { period: 'Dec W2', Approved: Math.max(2, Math.floor(approvedNow * 0.6)), Pending: Math.max(1, Math.floor(pendingNow * 0.4)), Verification: Math.max(1, Math.floor(verifyNow * 0.5)) },
      { period: 'Current', Approved: approvedNow, Pending: pendingNow, Verification: verifyNow },
    ];
  }, [payments]);

  const complaintChartData = useMemo(() => {
    const order = ['Submitted', 'Under Review', 'Escalated', 'Resolved', 'Draft'];
    return order.map((status) => ({
      status,
      count: complaints.filter((c) => c.status === status).length,
      color: COMPLAINT_COLORS[status],
    }));
  }, [complaints]);

  const priorityQueue = useMemo(() => {
    return [...payments]
      .filter((p) => p.status === 'Needs Verification' || getChangedFieldLabels(p).length > 0)
      .sort((a, b) => {
        if (a.status === 'Needs Verification' && b.status !== 'Needs Verification') return -1;
        if (b.status === 'Needs Verification' && a.status !== 'Needs Verification') return 1;
        return new Date(b.requestedDate).getTime() - new Date(a.requestedDate).getTime();
      })
      .slice(0, 6);
  }, [payments]);

  const recentEmails = useMemo(() => {
    return [...emails]
      .sort((a, b) => new Date(b.lastDate).getTime() - new Date(a.lastDate).getTime())
      .slice(0, 4);
  }, [emails]);

  const kpiCards = [
    {
      label: 'Total payment requests',
      value: stats.total,
      meta: 'All demo records',
      icon: FileText,
      iconColor: 'text-blue-600 bg-blue-50',
      onClick: () => onNavigate('review'),
    },
    {
      label: 'Pending reviews',
      value: stats.pending,
      meta: 'Awaiting manual decision',
      icon: Clock,
      iconColor: 'text-purple-600 bg-purple-50',
      onClick: () => onNavigate('review'),
    },
    {
      label: 'Needs verification',
      value: stats.needsVerification,
      meta: `${formatCurrency(stats.totalFlaggedValue, currency)} held`,
      icon: ShieldAlert,
      iconColor: 'text-red-600 bg-red-50',
      onClick: () => onNavigate('alerts'),
    },
    {
      label: 'Approved requests',
      value: stats.approved,
      meta: 'Cleared manually',
      icon: CheckCircle2,
      iconColor: 'text-emerald-600 bg-emerald-50',
      onClick: () => onNavigate('review'),
    },
    {
      label: 'Registered complaints',
      value: stats.complaints,
      meta: 'Documented dossiers',
      icon: FileWarning,
      iconColor: 'text-amber-600 bg-amber-50',
      onClick: () => onNavigate('complaints'),
    },
  ];

  const getStatusTextClass = (status: PaymentRequest['status']) => {
    if (status === 'Needs Verification') return 'text-red-700 font-semibold';
    if (status === 'Approved') return 'text-emerald-700 font-semibold';
    return 'text-blue-700 font-semibold';
  };

  return (
    <div className="space-y-6">
      {/* KPI Summary Grid */}
      <section aria-label="Payment review summary">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
          {kpiCards.map((card) => {
            const Icon = card.icon;
            return (
              <button
                key={card.label}
                type="button"
                onClick={card.onClick}
                className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 text-left transition-colors hover:border-blue-300 hover:bg-slate-50/50 focus-visible:outline-2 focus-visible:outline-blue-600"
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="text-xs font-medium text-slate-600">{card.label}</span>
                  <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${card.iconColor}`}>
                    <Icon className="h-4 w-4" />
                  </span>
                </div>
                <div className="mt-4">
                  <p className="font-mono text-2xl font-bold tracking-tight text-slate-900 tabular-nums">
                    {card.value}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">{card.meta}</p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Charts Row */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-8">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Payment review activity
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Weekly manual review outcomes · Current bar reflects live demo records
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs text-slate-600">
              <span className="flex items-center gap-1.5">
                <span className="inline-block h-2.5 w-2.5 rounded-xs bg-blue-600" />
                Approved
              </span>
              <span className="flex items-center gap-1.5">
                <span className="inline-block h-2.5 w-2.5 rounded-xs bg-purple-600" />
                Pending
              </span>
              <span className="flex items-center gap-1.5">
                <span className="inline-block h-2.5 w-2.5 rounded-xs bg-red-500" />
                Needs Verification
              </span>
            </div>
          </div>

          <div className="mt-6 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={activityData} margin={{ top: 6, right: 8, left: -18, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis
                  dataKey="period"
                  tick={{ fill: '#64748B', fontSize: 12 }}
                  axisLine={{ stroke: '#E2E8F0' }}
                  tickLine={false}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fill: '#64748B', fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  cursor={{ fill: '#F1F5F9' }}
                  contentStyle={{
                    borderRadius: '8px',
                    border: '1px solid #E2E8F0',
                    boxShadow: '0 4px 12px rgba(15,23,42,0.08)',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="Approved" fill="#2563EB" radius={[4, 4, 0, 0]} maxBarSize={28} />
                <Bar dataKey="Pending" fill="#6D28D9" radius={[4, 4, 0, 0]} maxBarSize={28} />
                <Bar
                  dataKey="Verification"
                  fill="#EF4444"
                  radius={[4, 4, 0, 0]}
                  maxBarSize={28}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 lg:col-span-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Complaint status</h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Registered fraud dossiers by workflow stage
            </p>
          </div>

          <div className="mt-5 h-48 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={complaintChartData}
                layout="vertical"
                margin={{ top: 0, right: 16, left: 10, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" horizontal={false} />
                <XAxis
                  type="number"
                  allowDecimals={false}
                  tick={{ fill: '#64748B', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  type="category"
                  dataKey="status"
                  width={92}
                  tick={{ fill: '#334155', fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  cursor={{ fill: '#F8FAFC' }}
                  contentStyle={{
                    borderRadius: '8px',
                    border: '1px solid #E2E8F0',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="count" radius={[0, 4, 4, 0]} barSize={18}>
                  {complaintChartData.map((entry) => (
                    <Cell key={entry.status} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-4 text-xs">
            <span className="text-slate-500">Total complaints logged</span>
            <button
              type="button"
              onClick={() => onNavigate('complaints')}
              className="inline-flex items-center gap-1 font-semibold text-blue-600 hover:text-blue-700"
            >
              Manage ledger ({complaints.length})
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </section>

      {/* Priority Queue & Recent Emails */}
      <section className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="rounded-xl border border-slate-200 bg-white xl:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-6 py-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Requests with changed details or holds
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Select any row to compare previous and current payment instructions side by side.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('review')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700 whitespace-nowrap"
            >
              View all requests
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/70 text-xs font-semibold text-slate-600">
                  <th className="px-6 py-3">Request / Vendor</th>
                  <th className="px-4 py-3">Changed Fields</th>
                  <th className="px-4 py-3 text-right">Amount</th>
                  <th className="px-4 py-3">Manual Status</th>
                  <th className="px-6 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {priorityQueue.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-8 text-center text-sm text-slate-500">
                      No payment requests currently have changed instructions or verification holds.
                    </td>
                  </tr>
                ) : (
                  priorityQueue.map((req) => {
                    const changedCount = getChangedFieldLabels(req).length;
                    return (
                      <tr key={req.id} className="hover:bg-slate-50/80">
                        <td className="px-6 py-3.5">
                          <div className="font-semibold text-slate-900">
                            {req.current.vendorName}
                          </div>
                          <div className="mt-0.5 text-xs text-slate-500 tabular-nums">
                            {req.id} · {formatDateShort(req.requestedDate)}
                          </div>
                        </td>
                        <td className="px-4 py-3.5 text-xs text-slate-600">
                          {changedCount > 0 ? (
                            <span className="font-medium text-amber-700 tabular-nums">
                              {changedCount} {changedCount === 1 ? 'field' : 'fields'} changed
                            </span>
                          ) : (
                            <span className="text-slate-500">No diff detected</span>
                          )}
                        </td>
                        <td className="px-4 py-3.5 text-right font-mono text-xs font-semibold text-slate-900 tabular-nums">
                          {formatCurrency(req.current.amount, currency)}
                        </td>
                        <td className="px-4 py-3.5 text-xs">
                          <span className={getStatusTextClass(req.status)}>{req.status}</span>
                        </td>
                        <td className="px-6 py-3.5 text-right">
                          <button
                            type="button"
                            onClick={() => onOpenPayment(req.id)}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-blue-300 hover:text-blue-700 whitespace-nowrap"
                          >
                            Review
                            <ArrowUpRight className="h-3.5 w-3.5" />
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="flex flex-col rounded-xl border border-slate-200 bg-white xl:col-span-4">
          <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
            <h2 className="text-base font-semibold text-slate-900">Recent vendor emails</h2>
            <button
              type="button"
              onClick={() => onNavigate('emails')}
              className="text-xs font-semibold text-blue-600 hover:text-blue-700 whitespace-nowrap"
            >
              Open viewer
            </button>
          </div>
          <ul className="divide-y divide-slate-100 flex-1">
            {recentEmails.map((eml) => (
              <li key={eml.id}>
                <button
                  type="button"
                  onClick={() => onOpenEmail(eml.id)}
                  className="flex w-full items-start gap-3 px-6 py-4 text-left hover:bg-slate-50"
                >
                  <Mail className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-slate-900">{eml.subject}</p>
                    <p className="mt-0.5 truncate text-xs text-slate-500">
                      {eml.vendorName} · {formatDateShort(eml.lastDate)}
                    </p>
                    <p
                      className={`mt-1 text-xs font-medium ${
                        eml.tag === 'Instruction Change'
                          ? 'text-red-700'
                          : eml.tag === 'Verification Pending'
                            ? 'text-amber-700'
                            : 'text-slate-600'
                      }`}
                    >
                      {eml.tag}
                    </p>
                  </div>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
};
