const styles: Record<string, string> = {
  New: "bg-brand-100 text-brand-700 dark:bg-brand-500/20 dark:text-brand-300",
  Contacted: "bg-accent-100 text-accent-700 dark:bg-accent-500/20 dark:text-accent-300",
  Closed: "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300",
};

export default function StatusBadge({ status }: { status: string }) {
  return (
    <span
      className={`rounded-md px-2.5 py-0.5 text-xs font-semibold ${
        styles[status] ?? "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300"
      }`}
    >
      {status}
    </span>
  );
}
