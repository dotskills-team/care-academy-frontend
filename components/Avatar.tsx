// Placeholder for a person without a photo. It is decorative: the name is always shown
// next to it. Size and shape come from className.
export default function Avatar({ className = "h-full w-full" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 100 100"
      preserveAspectRatio="xMidYMax slice"
      aria-hidden="true"
      className={`bg-brand-100 dark:bg-slate-800 ${className}`}
    >
      <g className="fill-brand-600/70 dark:fill-brand-400/70">
        <circle cx="50" cy="40" r="18" />
        <path d="M16 100c0-21 15-35 34-35s34 14 34 35z" />
      </g>
    </svg>
  );
}
