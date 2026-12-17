import type { ReactNode } from "react";

type StagePageProps = {
  kicker: string;
  title: string;
  children: ReactNode;
};

export function StagePage({ kicker, title, children }: StagePageProps) {
  return (
    <main className="h-full overflow-y-auto">
      <div className="mx-auto flex max-w-3xl flex-col gap-4 px-4 py-6 lg:px-8 lg:py-8">
        <header>
          <p className="font-mono text-xs text-faint">{kicker}</p>
          <h1 className="mt-2 text-xl font-medium tracking-tight text-fg">{title}</h1>
        </header>
        <div className="rounded-xl border border-border bg-surface p-4 text-sm leading-6 text-muted">
          {children}
        </div>
      </div>
    </main>
  );
}
