"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CirclePause, CirclePlay, Eye, Loader2, Pencil, Trash2 } from "lucide-react";

export function TeamActions({ id, name, active, compact = false, iconOnly = false }: { id: string; name: string; active?: boolean; compact?: boolean; iconOnly?: boolean }) {
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [changingStatus, setChangingStatus] = useState(false);
  const [error, setError] = useState("");

  async function remove() {
    setDeleting(true); setError("");
    try {
      const response = await fetch(`/api/teams/${id}`, { method: "DELETE" });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "We couldn't delete this saved team.");
      router.push("/teams"); router.refresh();
    } catch (caught) { setError(caught instanceof Error ? caught.message : "We couldn't delete this saved team."); setDeleting(false); }
  }

  async function toggleStatus() {
    setChangingStatus(true); setError("");
    try {
      if (typeof active !== "boolean") return;
      const response = await fetch(`/api/teams/${id}/status`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ is_active: !active }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "We couldn't update this team's status.");
      router.refresh();
    } catch (caught) { setError(caught instanceof Error ? caught.message : "We couldn't update this team's status."); }
    finally { setChangingStatus(false); }
  }

  const control = "inline-flex h-9 items-center justify-center gap-2 rounded-lg border border-slate-700 px-3 text-xs font-semibold text-slate-300 transition hover:border-slate-500 hover:text-white";
  return <div className={compact ? "flex flex-wrap items-center justify-end gap-2" : "flex flex-wrap items-center gap-2"}>
    {compact && !iconOnly && <Link href={`/teams/${id}`} aria-label={`View ${name}`} className={control}><Eye className="size-3.5" /><span className="hidden xl:inline">View</span></Link>}
    {typeof active === "boolean" && <button type="button" disabled={changingStatus} onClick={toggleStatus} aria-label={`${active ? "Deactivate" : "Activate"} ${name}`} title={iconOnly ? (active ? "Deactivate team" : "Activate team") : undefined} className={control}>{changingStatus ? <Loader2 className="size-3.5 animate-spin" /> : active ? <CirclePause className="size-3.5" /> : <CirclePlay className="size-3.5" />}<span className={compact || iconOnly ? "hidden" : ""}>{active ? "Deactivate" : "Activate"}</span></button>}
    <Link href={`/teams/${id}/edit`} aria-label={`Edit ${name}`} title={iconOnly ? "Edit team" : undefined} className={control}><Pencil className="size-3.5" /><span className={compact || iconOnly ? "hidden" : ""}>Edit</span></Link>
    <button type="button" onClick={() => setConfirming(true)} aria-label={`Delete ${name}`} title={iconOnly ? "Delete team" : undefined} className={`${control} hover:border-red-500/50 hover:text-red-300`}><Trash2 className="size-3.5" /><span className={compact || iconOnly ? "hidden" : ""}>Delete</span></button>
    {error && !confirming && <p role="alert" className="fixed bottom-24 left-1/2 z-50 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 rounded-xl border border-red-500/30 bg-[#1a1018] px-4 py-3 text-sm text-red-300 shadow-2xl lg:bottom-8">{error}</p>}
    {confirming && <div className="fixed inset-0 z-50 grid place-items-center bg-black/75 px-5" role="dialog" aria-modal="true" aria-labelledby={`delete-${id}`}><div className="w-full max-w-md rounded-2xl border border-slate-700 bg-[#0c1422] p-6 shadow-2xl"><h2 id={`delete-${id}`} className="font-interface text-xl font-semibold text-white">Delete {name}?</h2><p className="mt-2 text-sm leading-6 text-slate-400">This removes the saved preset. Existing Scrim posts will not be changed.</p>{error && <p role="alert" className="mt-4 text-sm text-red-300">{error}</p>}<div className="mt-6 flex justify-end gap-3"><button disabled={deleting} onClick={() => setConfirming(false)} className="h-10 rounded-lg px-4 text-sm font-semibold text-slate-400 hover:text-white">Cancel</button><button disabled={deleting} onClick={remove} className="inline-flex h-10 items-center gap-2 rounded-lg bg-red-600 px-4 text-sm font-semibold text-white hover:bg-red-500 disabled:opacity-60">{deleting && <Loader2 className="size-4 animate-spin" />}Delete team</button></div></div></div>}
  </div>;
}
