import React from 'react';
import {
  LayoutDashboard,
  Mail,
  ShieldAlert,
  FileSearch,
  FileWarning,
  LifeBuoy,
  FileDown,
  Settings,
  X,
  LogOut,
} from 'lucide-react';
import { NavPage, ReviewerProfile } from '../types';
import { PayGuardLogo } from './PayGuardLogo';

interface SidebarProps {
  activePage: NavPage;
  onSelectPage: (page: NavPage) => void;
  openAlertsCount: number;
  pendingReviewsCount: number;
  reviewer: ReviewerProfile;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onLogout: () => void;
}

const AVATAR_SRC = '/src/assets/images/reviewer_avatar_1798014228897.jpg';

export const Sidebar: React.FC<SidebarProps> = ({
  activePage,
  onSelectPage,
  openAlertsCount,
  pendingReviewsCount,
  reviewer,
  mobileOpen,
  onCloseMobile,
  onLogout,
}) => {
  const navItems: Array<{
    id: NavPage;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    count?: number;
    countTone?: 'red' | 'blue';
  }> = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'emails', label: 'Email Viewer', icon: Mail },
    {
      id: 'review',
      label: 'Payment Review',
      icon: FileSearch,
      count: pendingReviewsCount > 0 ? pendingReviewsCount : undefined,
      countTone: 'blue',
    },
    {
      id: 'alerts',
      label: 'Alert Center',
      icon: ShieldAlert,
      count: openAlertsCount > 0 ? openAlertsCount : undefined,
      countTone: 'red',
    },
    { id: 'complaints', label: 'Complaints', icon: FileWarning },
    { id: 'recovery', label: 'Recovery Assistance', icon: LifeBuoy },
    { id: 'reports', label: 'Reports', icon: FileDown },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const handleNavClick = (page: NavPage) => {
    onSelectPage(page);
    onCloseMobile();
  };

  const sidebarContent = (
    <div className="flex h-full flex-col bg-[#0B1220] text-slate-200">
      <div className="flex items-center justify-between px-5 py-5 border-b border-white/10">
        <PayGuardLogo variant="light" />
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close navigation menu"
          className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white lg:hidden"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav aria-label="Primary navigation" className="flex-1 overflow-y-auto px-3 py-4">
        <ul className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activePage === item.id;
            return (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => handleNavClick(item.id)}
                  className={`flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium transition-colors whitespace-nowrap ${
                    isActive
                      ? 'bg-gradient-to-r from-blue-600/25 to-purple-600/20 text-white ring-1 ring-inset ring-blue-500/35'
                      : 'text-slate-300 hover:bg-white/5 hover:text-white'
                  }`}
                >
                  <span className="flex items-center gap-3 min-w-0">
                    <Icon
                      className={`h-[18px] w-[18px] shrink-0 ${
                        isActive ? 'text-blue-400' : 'text-slate-400'
                      }`}
                    />
                    <span className="truncate">{item.label}</span>
                  </span>
                  {item.count !== undefined && (
                    <span
                      className={`font-mono text-xs font-semibold tabular-nums ${
                        item.countTone === 'red' ? 'text-red-300' : 'text-blue-300'
                      }`}
                    >
                      {item.count}
                    </span>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="border-t border-white/10 p-4">
        <div className="mb-3 rounded-lg bg-white/5 px-3 py-2.5">
          <p className="text-[11px] font-medium text-blue-300">Demo environment</p>
          <p className="mt-0.5 text-[11px] leading-snug text-slate-400">
            Fictional records stored locally in browser. Manual reviews only.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <img
            src={AVATAR_SRC}
            alt={reviewer.name}
            referrerPolicy="no-referrer"
            className="h-9 w-9 shrink-0 rounded-lg object-cover ring-1 ring-white/15"
          />
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-semibold text-white">{reviewer.name}</p>
            <p className="truncate text-[11px] text-slate-400">{reviewer.role}</p>
          </div>
          <button
            type="button"
            onClick={onLogout}
            title="Sign out to login screen"
            aria-label="Sign out"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop persistent sidebar */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:block lg:w-64">
        {sidebarContent}
      </aside>

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-[1px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-64 max-w-[82vw]">{sidebarContent}</aside>
        </div>
      )}
    </>
  );
};
