import React from 'react';

interface PayGuardLogoProps {
  variant?: 'light' | 'dark';
  compact?: boolean;
}

export const PayGuardLogo: React.FC<PayGuardLogoProps> = ({
  variant = 'light',
  compact = false,
}) => {
  const textColor = variant === 'light' ? 'text-white' : 'text-slate-900';
  const subColor = variant === 'light' ? 'text-slate-400' : 'text-slate-500';

  return (
    <div className="flex items-center gap-3 select-none">
      <div className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-blue-600 to-purple-600 shadow-sm">
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
          className="text-white"
        >
          <path
            d="M12 2.75L4.75 5.9V11.3C4.75 16.05 7.82 20.42 12 21.75C16.18 20.42 19.25 16.05 19.25 11.3V5.9L12 2.75Z"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path
            d="M8.9 12.1L11.05 14.25L15.4 9.75"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
      {!compact && (
        <div className="min-w-0 leading-tight">
          <div className={`text-[15px] font-bold tracking-tight whitespace-nowrap ${textColor}`}>
            PayGuard
          </div>
          <div className={`text-[11px] font-medium whitespace-nowrap ${subColor}`}>
            Payment Review Portal
          </div>
        </div>
      )}
    </div>
  );
};
