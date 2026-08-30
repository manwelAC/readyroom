"use client";

export function TeamModalShell({ children }: { children: React.ReactNode }) {
  return <div className="fixed inset-0 z-[80] overflow-y-auto bg-[#04070d]/88 backdrop-blur-md" role="dialog" aria-modal="true" aria-label="Create a saved team">
    <div className="relative flex min-h-full items-start justify-center p-0 sm:p-6 lg:items-center lg:p-8">
      <div className="pointer-events-none fixed inset-0 opacity-40 [background:radial-gradient(circle_at_72%_20%,rgba(37,99,235,.22),transparent_28%),linear-gradient(90deg,transparent_49.9%,rgba(96,165,250,.06)_50%,transparent_50.1%)]" />
      <section className="relative w-full max-w-[1380px]">{children}</section>
    </div>
  </div>;
}
