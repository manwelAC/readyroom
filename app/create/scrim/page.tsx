import { ScrimCreateForm } from "@/components/create/scrim-create-form";

export default function CreateScrimPage() {
  return <section className="create-scrim-screen relative flex min-h-[calc(100dvh-4rem)] items-start justify-center overflow-hidden px-4 py-8 sm:px-8 sm:py-12 lg:items-center lg:py-16"><div className="pointer-events-none absolute left-1/2 top-1/2 size-[680px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-blue-500/[.08] blur-[110px]" /><ScrimCreateForm /></section>;
}
