import { useEffect, useState } from 'react';

interface Props {
  done: number;
  total: number;
  size?: number;
}

export function ProgressRing({ done, total, size = 176 }: Props) {
  const stroke = 14;
  const r = (size - stroke) / 2;
  const circumference = 2 * Math.PI * r;
  const pct = total === 0 ? 0 : Math.round((done / total) * 100);

  // Start empty, then fill, so the arc animates in once the numbers arrive.
  const [shown, setShown] = useState(0);
  useEffect(() => {
    const id = requestAnimationFrame(() => setShown(pct));
    return () => cancelAnimationFrame(id);
  }, [pct]);

  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="img" aria-label={`${pct} percent of tasks completed`}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgb(var(--line))" strokeWidth={stroke} />
        <circle
          className="ring-arc"
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="rgb(var(--accent))"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - shown / 100)}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-display text-5xl font-semibold leading-none tracking-tight">
          {total === 0 ? '–' : pct}
          {total > 0 && <span className="text-2xl text-ink-soft">%</span>}
        </span>
        <span className="mt-1 text-sm text-ink-soft">{total === 0 ? 'no tasks yet' : 'completed'}</span>
      </div>
    </div>
  );
}
