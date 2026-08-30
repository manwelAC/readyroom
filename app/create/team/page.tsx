import { CreateTeamForm } from "@/components/create/create-team-form";

export default function CreateTeamPage() {
  return <section className="create-team-screen relative grid min-h-[calc(100dvh-4rem)] place-items-center overflow-hidden px-4 py-8 sm:px-8 sm:py-14">
    <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_20%,rgba(37,99,235,.14),transparent_42%)]" />
    <CreateTeamForm />
  </section>;
}
