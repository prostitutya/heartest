import { HeartReactorTrigger } from "./HeartReactorTrigger";

/** Minimal host canvas; the developer's experience belongs here, not the integration kit. */
export function HeartStudio() {
  return <div className="relative z-10 mx-auto flex min-h-dvh max-w-5xl flex-col px-6">
    <header className="flex min-h-20 items-center justify-end border-b border-border"><HeartReactorTrigger /></header>
    <main className="flex flex-1 items-center justify-center pb-20 text-center"><h1 className="font-display text-4xl font-semibold sm:text-6xl">Your Mini APP</h1></main>
  </div>;
}
