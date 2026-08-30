import { CreateTeamForm } from "@/components/create/create-team-form";

export default function CreateTeamPage() {
  return <section className="create-team-screen relative grid min-h-dvh items-start justify-items-center px-5 py-6 sm:px-8 lg:items-center lg:px-9 lg:py-8">
    <CreateTeamForm />
  </section>;
}
