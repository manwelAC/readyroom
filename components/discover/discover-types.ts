export type ScrimSlot = { time: string; category: string; ruleset: string; details: string };
export type ScrimPostData = { team: string; clan: string; server: string; location: string; accent: string; caption: string; slots: ScrimSlot[] };
export const scrimPosts: ScrimPostData[] = [
  { team: "NightRaid PH", clan: "NightRaid Esports", server: "Garena", location: "Philippines", accent: "#2f80ed", caption: "LFS tonight. Clean comms, competitive mindset.", slots: [{ time: "9:00 PM", category: "Mixed", ruleset: "SNBT", details: "311" }, { time: "10:00 PM", category: "Boys", ruleset: "BT", details: "T1/T2 411/422" }] },
  { team: "Orbit Academy", clan: "Orbit", server: "Global", location: "North America", accent: "#7c5cff", caption: "Two slots open for a focused practice block.", slots: [{ time: "8:30 PM", category: "Mixed", ruleset: "Hardpoint", details: "Can host" }, { time: "9:30 PM", category: "Mixed", ruleset: "S&D", details: "No SG" }] },
  { team: "Kinetic Five", clan: "Kinetic", server: "Garena", location: "Southeast Asia", accent: "#16a085", caption: "Looking for disciplined teams to run a full set.", slots: [{ time: "11:00 PM", category: "Boys", ruleset: "T1/T2", details: "411/422" }] },
];
