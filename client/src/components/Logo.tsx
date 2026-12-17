export function Logo({ className = 'h-8 w-8' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 40 40" fill="none" aria-label="Dayline">
      <rect width="40" height="40" rx="10" fill="rgb(var(--accent))" />
      <path d="M10.5 12.5h19M10.5 20h19M10.5 27.5h12" stroke="white" strokeWidth="3" strokeLinecap="round" />
      <circle cx="30" cy="27.5" r="3" fill="white" />
    </svg>
  );
}
