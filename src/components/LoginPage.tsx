import React, { useState } from 'react';
import { ArrowRight, Eye, EyeOff, Lock, Mail, ShieldCheck } from 'lucide-react';
import { PayGuardLogo } from './PayGuardLogo';

interface LoginPageProps {
  onLogin: (email: string) => void;
}

const LOGIN_BG = '/src/assets/images/login_fintech_bg_1798014229457.jpg';

export const LoginPage: React.FC<LoginPageProps> = ({ onLogin }) => {
  const [email, setEmail] = useState('ananya.nair@payguard-demo.example');
  const [password, setPassword] = useState('demo-reviewer-2026');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedEmail = email.trim();
    if (!trimmedEmail || !trimmedEmail.includes('@')) {
      setError('Enter a valid demo email address to continue.');
      return;
    }
    if (password.trim().length < 4) {
      setError('Enter any demo passphrase of at least 4 characters.');
      return;
    }
    setError('');
    onLogin(trimmedEmail);
  };

  const handleEnterDemo = () => {
    setError('');
    onLogin('ananya.nair@payguard-demo.example');
  };

  return (
    <div className="min-h-screen bg-slate-50 lg:grid lg:grid-cols-12">
      {/* Left Brand Showcase */}
      <div className="relative hidden flex-col justify-between overflow-hidden bg-[#0B1220] p-12 text-white lg:col-span-6 lg:flex xl:col-span-7">
        <img
          src={LOGIN_BG}
          alt=""
          referrerPolicy="no-referrer"
          className="absolute inset-0 h-full w-full object-cover opacity-55"
        />
        <div
          className="absolute inset-0 bg-gradient-to-t from-[#0B1220] via-[#0B1220]/70 to-[#0B1220]/50"
          aria-hidden="true"
        />

        <div className="relative z-10">
          <PayGuardLogo variant="light" />
        </div>

        <div className="relative z-10 max-w-xl">
          <p className="text-xs font-medium tracking-wide text-blue-300">
            Student Hackathon Prototype · Fictional Demonstration Data
          </p>
          <h1 className="mt-3 text-balance text-4xl font-bold leading-tight tracking-tight text-white xl:text-[42px]">
            Verify business payment changes before funds leave the account.
          </h1>
          <p className="mt-4 text-[15px] leading-relaxed text-slate-300">
            PayGuard helps finance reviewers compare previous and current vendor payment details
            side by side, review suspicious email threads, document fraud complaints, and export
            audit-ready PDF dossiers.
          </p>

          <div className="mt-10 grid grid-cols-3 gap-6 border-t border-white/15 pt-6">
            <div>
              <p className="font-mono text-2xl font-semibold text-white tabular-nums">12</p>
              <p className="mt-1 text-xs text-slate-300">Fictional payment records</p>
            </div>
            <div>
              <p className="font-mono text-2xl font-semibold text-white tabular-nums">6</p>
              <p className="mt-1 text-xs text-slate-300">Sample email threads</p>
            </div>
            <div>
              <p className="font-mono text-2xl font-semibold text-white tabular-nums">100%</p>
              <p className="mt-1 text-xs text-slate-300">Manual human review</p>
            </div>
          </div>
        </div>

        <div className="relative z-10 flex items-center gap-2 text-xs text-slate-400">
          <ShieldCheck className="h-4 w-4 text-blue-400" />
          <span>
            No real bank accounts, email inboxes, or financial credentials are connected.
          </span>
        </div>
      </div>

      {/* Right Login Form */}
      <div className="flex min-h-screen flex-col justify-center px-6 py-12 sm:px-10 lg:col-span-6 lg:px-16 xl:col-span-5">
        <div className="mx-auto w-full max-w-md">
          <div className="mb-8 lg:hidden">
            <PayGuardLogo variant="dark" />
          </div>

          <h2 className="text-2xl font-bold tracking-tight text-slate-900">
            Sign in to demo portal
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            Use the pre-filled fictional reviewer credentials or jump straight in with Enter Demo.
          </p>

          <div className="mt-6 rounded-xl border border-blue-200 bg-blue-50/70 p-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-blue-900">Quick judge walkthrough</p>
                <p className="mt-1 text-xs leading-relaxed text-blue-800/90">
                  Loads local browser state with 12 fictional requests, 6 email conversations, and
                  4 sample complaint dossiers.
                </p>
              </div>
              <button
                type="button"
                onClick={handleEnterDemo}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-gradient-to-r from-blue-600 to-purple-600 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:from-blue-700 hover:to-purple-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 whitespace-nowrap"
              >
                Enter Demo
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <div className="my-6 flex items-center gap-3">
            <div className="h-px flex-1 bg-slate-200" />
            <span className="text-xs font-medium text-slate-500">or sign in with demo fields</span>
            <div className="h-px flex-1 bg-slate-200" />
          </div>

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div>
              <label
                htmlFor="demo-email"
                className="mb-1.5 block text-xs font-semibold text-slate-700"
              >
                Demo email address
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="demo-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="off"
                  placeholder="reviewer@payguard-demo.example"
                  className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-10 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="demo-password"
                className="mb-1.5 block text-xs font-semibold text-slate-700"
              >
                Demo passphrase
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="demo-password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="off"
                  placeholder="Enter demo passphrase"
                  className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-10 pr-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide passphrase' : 'Show passphrase'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 hover:text-slate-600"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {error && (
              <p role="alert" className="text-xs font-medium text-red-600">
                {error}
              </p>
            )}

            <button
              type="submit"
              className="w-full rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
            >
              Sign in to Workspace
            </button>
          </form>

          <p className="mt-6 text-center text-xs leading-relaxed text-slate-500">
            Fictional demonstration only. Do not enter real banking passwords or personal
            financial credentials. Data is stored locally in your browser.
          </p>
        </div>
      </div>
    </div>
  );
};
