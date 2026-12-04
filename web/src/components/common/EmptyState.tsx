import type { ReactNode } from 'react';

export interface EmptyStateProps {
  title: string;
  description?: string;
  action?: ReactNode;
}

export function EmptyState({ title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center gap-2 px-6 py-12 text-center">
      <svg
        viewBox="0 0 56 40"
        className="mb-1 h-10 w-14 text-brand-line"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M7 31c6.5-4.2 12.5-4.2 19 0V13c-6.5-4.2-12.5-4.2-19 0v18Z"
          stroke="currentColor"
          strokeWidth="1.3"
          strokeLinejoin="round"
        />
        <path
          d="M30 31c6.5-4.2 12.5-4.2 19 0V13c-6.5-4.2-12.5-4.2-19 0v18Z"
          stroke="currentColor"
          strokeWidth="1.3"
          strokeLinejoin="round"
        />
        <path d="M26 13v18" stroke="currentColor" strokeWidth="1.2" opacity="0.5" />
        <path
          d="M37.5 10.5c0-2.6 1.8-4.4 4.2-4.4 2.3 0 4 1.5 4 3.7 0 1.7-.9 2.7-2.3 3.7-1 .7-1.4 1.2-1.4 2.3v.4"
          stroke="var(--seal-600)"
          strokeWidth="1.3"
          strokeLinecap="round"
          opacity="0.8"
        />
        <circle cx="42" cy="18.5" r="1.2" fill="var(--seal-600)" opacity="0.8" />
      </svg>
      <p className="m-0 text-[13.5px] font-medium text-ink">{title}</p>
      {description ? (
        <p className="m-0 max-w-[420px] text-[12.5px] leading-6 text-ink-muted">{description}</p>
      ) : null}
      {action ? <div className="mt-2">{action}</div> : null}
    </div>
  );
}
