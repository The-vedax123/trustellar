import { ReactNode } from 'react';
import { clsx } from 'clsx';

interface CardProps {
  children: ReactNode;
  className?: string;
  id?: string;
  title?: string;
  description?: string;
  action?: ReactNode;
  glow?: boolean;
}

export function Card({ children, className, id, title, description, action, glow }: CardProps) {
  return (
    <div id={id} className={clsx(glow ? 'card-glow' : 'card', className)}>
      {(title || action) && (
        <div className="mb-5 flex items-start justify-between gap-4">
          <div>
            {title && <h3 className="text-base font-semibold tracking-tight">{title}</h3>}
            {description && <p className="mt-1 text-sm text-[rgb(var(--muted-foreground))]">{description}</p>}
          </div>
          {action}
        </div>
      )}
      {children}
    </div>
  );
}

interface StatCardProps {
  label: string;
  value: string | number;
  icon?: ReactNode;
  trend?: string;
  trendUp?: boolean;
  accent?: 'stellar' | 'emerald' | 'amber' | 'red' | 'violet';
  className?: string;
}

const accentMap = {
  stellar: 'from-stellar-500/15 to-stellar-500/0 text-stellar-500',
  emerald: 'from-emerald-500/15 to-emerald-500/0 text-emerald-500',
  amber: 'from-amber-500/15 to-amber-500/0 text-amber-500',
  red: 'from-red-500/15 to-red-500/0 text-red-500',
  violet: 'from-violet-500/15 to-violet-500/0 text-violet-500',
};

export function StatCard({ label, value, icon, trend, trendUp, accent = 'stellar', className }: StatCardProps) {
  return (
    <div className={clsx('group relative overflow-hidden rounded-2xl border border-[rgb(var(--border))] bg-[rgb(var(--card))] p-5 shadow-card transition-all hover:-translate-y-0.5 hover:shadow-glow', className)}>
      <div className={clsx('pointer-events-none absolute -right-6 -top-6 h-24 w-24 rounded-full bg-gradient-to-br blur-2xl transition-opacity group-hover:opacity-100', accentMap[accent], 'opacity-60')} />
      <div className="relative flex items-start justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-[rgb(var(--muted-foreground))]">{label}</p>
          <p className="mt-2 text-3xl font-bold tracking-tight">{value}</p>
          {trend && (
            <p className={clsx('mt-1.5 text-xs font-medium', trendUp ? 'text-emerald-500' : 'text-[rgb(var(--muted-foreground))]')}>{trend}</p>
          )}
        </div>
        {icon && (
          <div className={clsx('flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br', accentMap[accent])}>
            {icon}
          </div>
        )}
      </div>
    </div>
  );
}

interface BadgeProps {
  children: ReactNode;
  variant?: 'success' | 'warning' | 'danger' | 'info' | 'neutral';
}

export function Badge({ children, variant = 'neutral' }: BadgeProps) {
  const variants = {
    success: 'badge-success',
    warning: 'badge-warning',
    danger: 'badge-danger',
    info: 'badge-info',
    neutral: 'badge-neutral',
  };
  return <span className={variants[variant]}>{children}</span>;
}

interface EmptyStateProps {
  icon?: ReactNode;
  title: string;
  description: string;
  action?: ReactNode;
}

export function EmptyState({ icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-14 text-center">
      {icon && (
        <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[rgb(var(--muted))] text-[rgb(var(--muted-foreground))]">
          {icon}
        </div>
      )}
      <h3 className="text-base font-semibold">{title}</h3>
      <p className="mt-2 max-w-sm text-sm text-[rgb(var(--muted-foreground))]">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg';
}

export function LoadingSpinner({ size = 'md' }: LoadingSpinnerProps) {
  const sizes = { sm: 'h-4 w-4', md: 'h-8 w-8', lg: 'h-12 w-12' };
  return (
    <div className="flex items-center justify-center py-16">
      <div className={`${sizes[size]} animate-spin rounded-full border-2 border-stellar-500/20 border-t-stellar-500`} />
    </div>
  );
}

interface ProgressRingProps {
  value: number;
  size?: number;
  stroke?: number;
  label?: string;
  sublabel?: string;
}

export function ProgressRing({ value, size = 120, stroke = 10, label, sublabel }: ProgressRingProps) {
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (Math.min(Math.max(value, 0), 100) / 100) * circumference;

  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="rgb(var(--muted))"
          strokeWidth={stroke}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="url(#ringGradient)"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="transition-all duration-700 ease-out"
        />
        <defs>
          <linearGradient id="ringGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#36a7f8" />
            <stop offset="100%" stopColor="#006fc7" />
          </linearGradient>
        </defs>
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        {label && <span className="text-2xl font-bold tracking-tight">{label}</span>}
        {sublabel && <span className="text-[10px] font-medium uppercase tracking-wide text-[rgb(var(--muted-foreground))]">{sublabel}</span>}
      </div>
    </div>
  );
}

interface ProgressBarProps {
  value: number;
  className?: string;
}

export function ProgressBar({ value, className }: ProgressBarProps) {
  return (
    <div className={clsx('h-2 w-full overflow-hidden rounded-full bg-[rgb(var(--muted))]', className)}>
      <div
        className="h-full rounded-full bg-gradient-to-r from-stellar-500 to-trust-400 transition-all duration-700"
        style={{ width: `${Math.min(Math.max(value, 0), 100)}%` }}
      />
    </div>
  );
}

interface CodeBlockProps {
  code: string;
  language?: string;
  filename?: string;
}

export function CodeBlock({ code, language, filename }: CodeBlockProps) {
  return (
    <div className="overflow-hidden rounded-xl border border-[rgb(var(--border))] bg-navy-950">
      <div className="flex items-center justify-between border-b border-white/10 px-4 py-2.5">
        <div className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded-full bg-red-400/80" />
          <span className="h-3 w-3 rounded-full bg-amber-400/80" />
          <span className="h-3 w-3 rounded-full bg-emerald-400/80" />
        </div>
        <span className="font-mono text-xs text-slate-400">{filename || language}</span>
      </div>
      <pre className="overflow-x-auto p-4 font-mono text-xs leading-relaxed text-slate-200">
        <code>{code}</code>
      </pre>
    </div>
  );
}
