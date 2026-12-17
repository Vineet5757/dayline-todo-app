import type { ReactNode } from 'react';
import { Lock, ServerCog, UserRoundCheck } from 'lucide-react';
import { Logo } from './Logo';

const POINTS = [
  { icon: UserRoundCheck, text: 'Every task is tied to the account that created it.' },
  { icon: ServerCog, text: 'The server checks ownership on every read, edit and delete.' },
  { icon: Lock, text: 'No sharing, no admin view, no one else’s tasks in sight.' },
];

export function AuthLayout({ title, subtitle, children }: { title: string; subtitle: string; children: ReactNode }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
      <aside className="relative hidden flex-col justify-between overflow-hidden bg-side p-12 text-side-ink lg:flex">
        <div className="flex items-center gap-3 text-white">
          <Logo className="h-9 w-9" />
          <span className="font-display text-2xl font-semibold tracking-tight">Dayline</span>
        </div>

        <div>
          <h2 className="max-w-md font-display text-5xl font-semibold leading-[1.05] tracking-tight text-white">
            Plan the day. Keep it private.
          </h2>
          <ul className="mt-10 max-w-md space-y-5">
            {POINTS.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-start gap-4">
                <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/10 text-white">
                  <Icon className="h-[18px] w-[18px]" />
                </span>
                <span className="pt-1.5 text-[15px] leading-snug">{text}</span>
              </li>
            ))}
          </ul>
        </div>

        <p className="text-sm opacity-60">Built with React, Express and MongoDB.</p>

        {/* A single faint ring echoes the overview screen */}
        <svg className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 opacity-[0.12]" viewBox="0 0 100 100" aria-hidden="true">
          <circle cx="50" cy="50" r="42" fill="none" stroke="white" strokeWidth="8" />
          <circle cx="50" cy="50" r="42" fill="none" stroke="rgb(var(--accent))" strokeWidth="8" strokeLinecap="round" strokeDasharray="264" strokeDashoffset="90" transform="rotate(-90 50 50)" />
        </svg>
      </aside>

      <main className="relative flex items-center justify-center overflow-hidden px-5 py-12 sm:px-10" style={{ background: 'linear-gradient(145deg, rgb(250 252 251), rgb(var(--canvas)))' }}>
        <div className="pointer-events-none absolute inset-0 opacity-50" style={{ backgroundImage: 'linear-gradient(rgb(var(--line) / 0.42) 1px, transparent 1px), linear-gradient(90deg, rgb(var(--line) / 0.42) 1px, transparent 1px)', backgroundSize: '32px 32px', maskImage: 'linear-gradient(to bottom, black, transparent 85%)' }} />
        <div className="auth-glass relative w-full max-w-sm rounded-lg border border-white/70 p-6 shadow-[0_24px_70px_-32px_rgb(var(--ink)/0.38)] sm:p-8">
          <div className="mb-8 flex items-center gap-2.5 lg:hidden">
            <Logo className="h-8 w-8" />
            <span className="font-display text-xl font-semibold">Dayline</span>
          </div>
          <h1 className="text-3xl font-semibold">{title}</h1>
          <p className="mb-8 mt-2 text-ink-soft">{subtitle}</p>
          {children}
        </div>
      </main>
    </div>
  );
}
