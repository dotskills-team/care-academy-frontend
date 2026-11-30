// Small pieces shared by the resource lists.
export function MainCell({
  lead,
  title,
  subtitle,
}: {
  lead: React.ReactNode;
  title: string;
  subtitle: string;
}) {
  return (
    <span className="flex items-center gap-3">
      {lead}
      <span className="min-w-0">
        <span className="block break-words font-semibold text-slate-900 dark:text-slate-100">{title}</span>
        <span className="block max-w-xs truncate text-xs text-slate-500 dark:text-slate-400" title={subtitle}>
          {subtitle}
        </span>
      </span>
    </span>
  );
}

export function LeadIcon({ children }: { children: React.ReactNode }) {
  return (
    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-300">
      {children}
    </span>
  );
}

export const formatDate = (value: string) =>
  new Date(value).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
