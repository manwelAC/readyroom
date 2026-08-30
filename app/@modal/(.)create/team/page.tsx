import { CreateTeamForm } from "@/components/create/create-team-form";
import { TeamModalShell } from "@/components/teams/team-modal-shell";

export default function CreateTeamModal() { return <TeamModalShell><CreateTeamForm modal afterSave="close" /></TeamModalShell>; }
