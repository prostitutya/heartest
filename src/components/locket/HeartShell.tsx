import type { ReactNode } from 'react';
import { HeartReactorTrigger } from './HeartReactorTrigger';
/** Opt-in host theme: never wraps an existing app by default. */
export function HeartShell({ children, title = 'Your Mini APP' }: { children: ReactNode; title?: string }) {
  return <div className="heart-shell relative z-10 min-h-dvh">
    <header className="mx-auto flex min-h-20 max-w-5xl items-center justify-between gap-4 border-b border-border px-5"><span className="min-w-0 break-words font-display text-xl font-semibold">{title}</span><HeartReactorTrigger /></header>
    <main className="mx-auto max-w-5xl px-5 py-8">{children}</main>
  </div>;
}
