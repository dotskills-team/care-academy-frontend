import Panel from "./Panel";
import type { TrendPoint } from "@/lib/admin/types";

const MAX_LABELS = 7;

// A round step (1, 2, 5, 10, 20, …) that gives about four grid lines
function niceStep(max: number) {
  const rough = Math.max(1, max / 4);
  const power = 10 ** Math.floor(Math.log10(rough));
  const factor = [1, 2, 5, 10].find((f) => f * power >= rough) ?? 10;
  return factor * power;
}

// Dependency-free SVG area chart. Swap for a chart lib later if needed.
// Colors use Tailwind classes (not hex) so they follow the light/dark theme.
export default function InquiryTrendChart({ points }: { points: TrendPoint[] }) {
  const W = 520, H = 220, padL = 36, padR = 18, padT = 10, padB = 28;
  const highest = Math.max(1, ...points.map((p) => p.value));
  const step = niceStep(highest);
  const max = Math.ceil(highest / step) * step;
  // A single point sits in the middle
  const x = (i: number) =>
    points.length > 1 ? padL + (i * (W - padL - padR)) / (points.length - 1) : (padL + W - padR) / 2;
  const y = (v: number) => padT + (1 - v / max) * (H - padT - padB);
  const line = points.map((p, i) => `${i ? "L" : "M"}${x(i)},${y(p.value)}`).join(" ");
  const area = points.length ? `${line} L${x(points.length - 1)},${H - padB} L${x(0)},${H - padB} Z` : "";
  const ticks = Array.from({ length: max / step + 1 }, (_, i) => i * step);
  // Long ranges would overlap, so only every nth point is named (counting back from the last)
  const every = Math.ceil(points.length / MAX_LABELS) || 1;

  return (
    <Panel title="Inquiry Trend" subtitle="Number of inquiries received over time" icon="ChartColumn">
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="Inquiry trend line chart">
        <defs>
          <linearGradient id="trendFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#8b5cf6" stopOpacity="0.25" />
            <stop offset="100%" stopColor="#8b5cf6" stopOpacity="0" />
          </linearGradient>
        </defs>
        {ticks.map((t) => (
          <g key={t}>
            <line
              x1={padL} x2={W - padR} y1={y(t)} y2={y(t)}
              strokeDasharray="3 3"
              className="stroke-slate-200 dark:stroke-slate-700"
            />
            <text x={padL - 8} y={y(t) + 4} textAnchor="end" fontSize="10" className="fill-slate-500 dark:fill-slate-400">
              {t}
            </text>
          </g>
        ))}
        {area && <path d={area} fill="url(#trendFill)" />}
        {line && <path d={line} fill="none" strokeWidth="2" className="stroke-violet-600 dark:stroke-violet-400" />}
        {points.map((p, i) => (
          <g key={`${i}-${p.label}`}>
            <circle
              cx={x(i)} cy={y(p.value)} r={every > 1 ? 2.5 : 3.5} strokeWidth="2"
              className="fill-white stroke-violet-600 dark:fill-slate-900 dark:stroke-violet-400"
            >
              <title>{`${p.label}: ${p.value}`}</title>
            </circle>
            {(points.length - 1 - i) % every === 0 && (
              <text x={x(i)} y={H - 8} textAnchor="middle" fontSize="10" className="fill-slate-500 dark:fill-slate-400">
                {p.label}
              </text>
            )}
          </g>
        ))}
      </svg>
    </Panel>
  );
}
