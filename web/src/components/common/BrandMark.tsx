import { cn } from '@/lib/cn';

export interface BrandMarkProps {
  size?: number;
  tone?: 'default' | 'dark';
  className?: string;
}

export function BrandMark({ size = 32, tone = 'default', className }: BrandMarkProps) {
  const dark = tone === 'dark';

  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center justify-center rounded-[7px] border',
        dark ? 'border-white/15 bg-white/[0.07] text-white' : 'border-line bg-surface text-brand',
        className,
      )}
      style={{ width: size, height: size }}
      role="img"
      aria-label="有教无累"
    >
      <svg
        viewBox="0 0 24 24"
        width={Math.round(size * 0.62)}
        height={Math.round(size * 0.62)}
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M7.4 9.1c0-3.2 2.1-5.2 4.9-5.2 2.7 0 4.7 1.8 4.7 4.3 0 2-1.1 3.2-2.7 4.4-1.2.9-1.7 1.5-1.7 2.7v.5"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
        />
        <circle cx="12.5" cy="19" r="1.35" fill="currentColor" />
        <path
          d="M6.5 21h11"
          stroke="currentColor"
          strokeWidth="1.2"
          strokeLinecap="round"
          opacity="0.32"
        />
      </svg>
    </span>
  );
}

export function BrandLockup({
  tone = 'default',
  size = 32,
  subtitle = true,
  className,
}: {
  tone?: 'default' | 'dark';
  size?: number;
  subtitle?: boolean;
  className?: string;
}) {
  const dark = tone === 'dark';

  return (
    <span className={cn('flex min-w-0 items-center gap-2.5', className)}>
      <BrandMark size={size} tone={tone} />
      <span className="min-w-0 leading-tight">
        <span
          className={cn(
            'block truncate font-display text-[17px] font-semibold tracking-[-0.01em]',
            dark ? 'text-white' : 'text-ink',
          )}
        >
          有教无累
        </span>
        {subtitle ? (
          <span
            className={cn(
              'mt-0.5 block truncate text-[10.5px]',
              dark ? 'text-white/55' : 'text-ink-subtle',
            )}
          >
            全学科苏格拉底式 AI 教学
          </span>
        ) : null}
      </span>
    </span>
  );
}
