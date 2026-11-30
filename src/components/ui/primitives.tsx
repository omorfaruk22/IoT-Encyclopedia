import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";
import { AlertTriangle, CheckCircle2, CircleHelp, Info, Loader2 } from "lucide-react";

/* ------------------------------- button ------------------------------- */

type Variant = "primary" | "secondary" | "ghost" | "outline" | "danger" | "success";
type Size = "sm" | "md" | "lg" | "icon";

const variants: Record<Variant, string> = {
  primary:
    "bg-brand-600 text-white shadow-sm hover:bg-brand-700 focus-visible:ring-brand-500 disabled:bg-brand-600/50",
  secondary:
    "bg-navy-900 text-white hover:bg-navy-800 dark:bg-navy-100 dark:text-navy-950 dark:hover:bg-white",
  ghost: "text-[var(--ink)] hover:bg-[var(--surface-muted)]",
  outline:
    "border border-[var(--border)] bg-[var(--surface)] text-[var(--ink)] hover:border-brand-400 hover:text-brand-600",
  danger: "bg-danger-500 text-white hover:bg-red-600",
  success: "bg-success-500 text-white hover:bg-emerald-600",
};

const sizes: Record<Size, string> = {
  sm: "h-8 px-3 text-xs gap-1.5",
  md: "h-10 px-4 text-sm gap-2",
  lg: "h-12 px-6 text-base gap-2.5",
  icon: "h-9 w-9 justify-center",
};

const base =
  "inline-flex items-center justify-center rounded-lg font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-70";

export function Button({
  variant = "primary",
  size = "md",
  className,
  loading,
  children,
  ...props
}: ComponentProps<"button"> & { variant?: Variant; size?: Size; loading?: boolean }) {
  return (
    <button
      className={cn(base, variants[variant], sizes[size], className)}
      disabled={props.disabled || loading}
      {...props}
    >
      {loading ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : null}
      {children}
    </button>
  );
}

export function ButtonLink({
  variant = "primary",
  size = "md",
  className,
  ...props
}: ComponentProps<typeof Link> & { variant?: Variant; size?: Size }) {
  return <Link className={cn(base, variants[variant], sizes[size], className)} {...props} />;
}

/* -------------------------------- badge -------------------------------- */

type Tone = "neutral" | "brand" | "success" | "warning" | "danger" | "accent" | "outline";

const tones: Record<Tone, string> = {
  neutral: "bg-[var(--surface-muted)] text-[var(--ink-muted)] border-transparent",
  brand: "bg-brand-500/10 text-brand-700 border-brand-500/20 dark:text-brand-300",
  success: "bg-emerald-500/10 text-emerald-700 border-emerald-500/20 dark:text-emerald-300",
  warning: "bg-amber-500/10 text-amber-700 border-amber-500/20 dark:text-amber-300",
  danger: "bg-red-500/10 text-red-700 border-red-500/20 dark:text-red-300",
  accent: "bg-cyan-500/10 text-cyan-700 border-cyan-500/20 dark:text-cyan-300",
  outline: "bg-transparent text-[var(--ink-muted)] border-[var(--border)]",
};

export function Badge({
  tone = "neutral",
  className,
  children,
}: {
  tone?: Tone;
  className?: string;
  children: ReactNode;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold tracking-wide",
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}

export function VerificationBadge({ level }: { level: "verified" | "estimated" | "unverified" | string }) {
  if (level === "verified") {
    return (
      <Badge tone="success">
        <CheckCircle2 className="h-3 w-3" /> Verified
      </Badge>
    );
  }
  if (level === "estimated") {
    return (
      <Badge tone="warning">
        <Info className="h-3 w-3" /> Estimated
      </Badge>
    );
  }
  return (
    <Badge tone="neutral">
      <CircleHelp className="h-3 w-3" /> Unverified
    </Badge>
  );
}

export function StatusBadge({ status }: { status: string }) {
  const tone: Tone =
    status === "published" ? "success" : status === "draft" ? "warning" : status === "archived" ? "neutral" : "brand";
  return <Badge tone={tone}>{status}</Badge>;
}

/* -------------------------------- cards -------------------------------- */

export function Card({ className, children, ...props }: ComponentProps<"div">) {
  return (
    <div className={cn("card", className)} {...props}>
      {children}
    </div>
  );
}

export function CardHeader({ title, description, action }: { title: ReactNode; description?: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-[var(--border)] px-5 py-4">
      <div>
        <h3 className="text-sm font-semibold">{title}</h3>
        {description ? <p className="mt-1 text-xs ink-muted">{description}</p> : null}
      </div>
      {action}
    </div>
  );
}

export function SectionHeading({
  title,
  subtitle,
  action,
}: {
  title: string;
  subtitle?: string;
  action?: ReactNode;
}) {
  return (
    <div className="section-heading mb-5">
      <div>
        <h2 className="section-title">{title}</h2>
        {subtitle ? <p className="mt-1 pl-3.5 text-sm ink-muted">{subtitle}</p> : null}
      </div>
      {action}
    </div>
  );
}

/* -------------------------------- inputs ------------------------------- */

const fieldBase =
  "w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--ink)] placeholder:text-[var(--ink-muted)]/70 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 disabled:opacity-60";

export function Input({ className, ...props }: ComponentProps<"input">) {
  return <input className={cn(fieldBase, "h-10", className)} {...props} />;
}

export function Textarea({ className, ...props }: ComponentProps<"textarea">) {
  return <textarea className={cn(fieldBase, "min-h-24", className)} {...props} />;
}

export function Select({ className, children, ...props }: ComponentProps<"select">) {
  return (
    <select className={cn(fieldBase, "h-10 appearance-none pr-8", className)} {...props}>
      {children}
    </select>
  );
}

export function Label({ className, children, ...props }: ComponentProps<"label">) {
  return (
    <label className={cn("mb-1.5 block text-xs font-semibold uppercase tracking-wide ink-muted", className)} {...props}>
      {children}
    </label>
  );
}

export function Field({
  label,
  hint,
  error,
  required,
  htmlFor,
  children,
  className,
}: {
  label: string;
  hint?: string;
  error?: string;
  required?: boolean;
  htmlFor?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      <Label htmlFor={htmlFor}>
        {label}
        {required ? <span className="ml-1 text-danger-500">*</span> : null}
      </Label>
      {children}
      {hint && !error ? <p className="mt-1 text-[11px] ink-muted">{hint}</p> : null}
      {error ? <p className="mt-1 text-[11px] font-medium text-danger-500">{error}</p> : null}
    </div>
  );
}

export function Checkbox({ className, ...props }: ComponentProps<"input">) {
  return <input type="checkbox" className={cn("h-4 w-4 rounded border-[var(--border)] accent-brand-600", className)} {...props} />;
}

/* ------------------------------ feedback ------------------------------- */

export function Alert({
  tone = "info",
  title,
  children,
  className,
}: {
  tone?: "info" | "warning" | "danger" | "success";
  title?: string;
  children?: ReactNode;
  className?: string;
}) {
  const styles = {
    info: "border-brand-500/25 bg-brand-500/5 text-[var(--ink)]",
    warning: "border-amber-500/30 bg-amber-500/10 text-amber-900 dark:text-amber-200",
    danger: "border-red-500/30 bg-red-500/10 text-red-900 dark:text-red-200",
    success: "border-emerald-500/30 bg-emerald-500/10 text-emerald-900 dark:text-emerald-200",
  }[tone];
  const Icon = tone === "danger" || tone === "warning" ? AlertTriangle : tone === "success" ? CheckCircle2 : Info;
  return (
    <div className={cn("flex gap-3 rounded-xl border px-4 py-3 text-sm", styles, className)} role={tone === "danger" ? "alert" : undefined}>
      <Icon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
      <div className="min-w-0 flex-1">
        {title ? <p className="font-semibold">{title}</p> : null}
        {children ? <div className={cn(title && "mt-1", "ink-muted text-[13px] leading-relaxed")}>{children}</div> : null}
      </div>
    </div>
  );
}

export function EmptyState({
  title,
  description,
  icon,
  action,
  className,
}: {
  title: string;
  description?: string;
  icon?: ReactNode;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--border)] bg-[var(--surface)]/60 px-6 py-14 text-center", className)}>
      <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[var(--surface-muted)] text-[var(--ink-muted)]">
        {icon ?? <CircleHelp className="h-6 w-6" />}
      </div>
      <h3 className="text-base font-semibold">{title}</h3>
      {description ? <p className="mt-1 max-w-md text-sm ink-muted">{description}</p> : null}
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn("animate-pulse rounded-lg bg-[var(--surface-muted)]", className)} />;
}

export function Spinner({ className }: { className?: string }) {
  return <Loader2 className={cn("h-4 w-4 animate-spin", className)} aria-hidden />;
}

export function Stat({ label, value, hint, icon }: { label: string; value: ReactNode; hint?: string; icon?: ReactNode }) {
  return (
    <div className="card p-5">
      <div className="flex items-center justify-between">
        <p className="text-xs font-semibold uppercase tracking-wide ink-muted">{label}</p>
        {icon ? <span className="text-brand-500">{icon}</span> : null}
      </div>
      <p className="mt-2 text-2xl font-bold">{value}</p>
      {hint ? <p className="mt-1 text-xs ink-muted">{hint}</p> : null}
    </div>
  );
}
