import React, { useEffect, useState } from 'react';
import { Save, RotateCcw, LogOut, ShieldCheck, Database } from 'lucide-react';
import { AppSettings, CurrencyCode } from '../types';

interface SettingsViewProps {
  settings: AppSettings;
  counts: {
    payments: number;
    emails: number;
    complaints: number;
  };
  onSaveSettings: (next: AppSettings) => void;
  onRequestResetDemo: () => void;
  onLogout: () => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  settings,
  counts,
  onSaveSettings,
  onRequestResetDemo,
  onLogout,
}) => {
  const [name, setName] = useState(settings.reviewer.name);
  const [email, setEmail] = useState(settings.reviewer.email);
  const [role, setRole] = useState(settings.reviewer.role);
  const [department, setDepartment] = useState(settings.reviewer.department);
  const [currency, setCurrency] = useState<CurrencyCode>(settings.currency);
  const [error, setError] = useState('');

  useEffect(() => {
    setName(settings.reviewer.name);
    setEmail(settings.reviewer.email);
    setRole(settings.reviewer.role);
    setDepartment(settings.reviewer.department);
    setCurrency(settings.currency);
  }, [settings]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Reviewer display name is required.');
      return;
    }
    if (!email.trim() || !email.includes('@')) {
      setError('Enter a valid demo email address.');
      return;
    }
    setError('');
    onSaveSettings({
      currency,
      reviewer: {
        name: name.trim(),
        email: email.trim(),
        role: role.trim() || 'Reviewer',
        department: department.trim() || 'Finance Operations (Demo)',
      },
    });
  };

  return (
    <div className="max-w-4xl space-y-6">
      {/* Reviewer Profile & Display */}
      <section className="rounded-xl border border-slate-200 bg-white">
        <div className="border-b border-slate-200 px-6 py-4">
          <h2 className="text-base font-bold text-slate-900">Reviewer profile & display</h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Used to attribute manual review decisions and generated PDF reports locally.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 p-6" noValidate>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="set-name"
                className="mb-1.5 block text-xs font-semibold text-slate-700"
              >
                Reviewer name
              </label>
              <input
                id="set-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
              />
            </div>

            <div>
              <label
                htmlFor="set-email"
                className="mb-1.5 block text-xs font-semibold text-slate-700"
              >
                Demo email address
              </label>
              <input
                id="set-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
              />
            </div>

            <div>
              <label
                htmlFor="set-role"
                className="mb-1.5 block text-xs font-semibold text-slate-700"
              >
                Role title
              </label>
              <input
                id="set-role"
                type="text"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
              />
            </div>

            <div>
              <label
                htmlFor="set-dept"
                className="mb-1.5 block text-xs font-semibold text-slate-700"
              >
                Department
              </label>
              <input
                id="set-dept"
                type="text"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
              />
            </div>
          </div>

          <div className="border-t border-slate-100 pt-5">
            <label className="mb-2 block text-xs font-semibold text-slate-700">
              Display currency format
            </label>
            <div className="inline-flex rounded-lg bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => setCurrency('INR')}
                className={`rounded-md px-4 py-1.5 text-xs font-semibold transition-colors ${
                  currency === 'INR'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                INR (₹) · Default
              </button>
              <button
                type="button"
                onClick={() => setCurrency('USD')}
                className={`rounded-md px-4 py-1.5 text-xs font-semibold transition-colors ${
                  currency === 'USD'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                USD ($) · Approximate
              </button>
            </div>
            <p className="mt-1.5 text-xs text-slate-500">
              USD conversion uses a fixed illustrative demo rate (1 USD = 84 INR) for display only.
            </p>
          </div>

          {error && (
            <p role="alert" className="text-xs font-semibold text-red-600">
              {error}
            </p>
          )}

          <div className="flex justify-end border-t border-slate-100 pt-4">
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
            >
              <Save className="h-4 w-4" />
              Save Preferences
            </button>
          </div>
        </form>
      </section>

      {/* Local Demo Data Controls */}
      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex items-start gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-700">
            <Database className="h-5 w-5" />
          </div>
          <div className="flex-1">
            <h2 className="text-base font-bold text-slate-900">Local demo data management</h2>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              All records are stored strictly in browser <code className="font-mono">localStorage</code>. Currently tracking{' '}
              <strong className="tabular-nums">{counts.payments}</strong> payment requests,{' '}
              <strong className="tabular-nums">{counts.emails}</strong> email conversations, and{' '}
              <strong className="tabular-nums">{counts.complaints}</strong> complaints.
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onRequestResetDemo}
                className="inline-flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-2 text-xs font-semibold text-red-700 hover:bg-red-100 whitespace-nowrap"
              >
                <RotateCcw className="h-4 w-4" />
                Reset Demo Data
              </button>
              <button
                type="button"
                onClick={onLogout}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap"
              >
                <LogOut className="h-4 w-4" />
                Sign Out to Login
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Prototype Scope & Privacy */}
      <section className="rounded-xl border border-blue-200 bg-blue-50/60 p-6">
        <div className="flex items-start gap-3">
          <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-blue-700" />
          <div className="space-y-1.5 text-xs leading-relaxed text-blue-950">
            <h2 className="text-sm font-bold">Prototype scope & safety notice</h2>
            <p>
              PayGuard is a student hackathon prototype built exclusively for manual business
              payment review demonstration. All sample companies, emails, bank accounts, and IFSC
              codes are fictional.
            </p>
            <p>
              This application does not connect to live bank accounts or email inboxes, does not
              collect real financial credentials, cannot reverse bank transfers, and cannot
              guarantee recovery of funds.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};
