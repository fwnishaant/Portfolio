import { site } from "@/content/site";
import type { AntaraPhase } from "@/content/types";
import type { Vec3 } from "./camera";

export type Phase = AntaraPhase;
export type NodeId =
  | "customer"
  | "intent"
  | "recommend"
  | "growth"
  | "razorpay"
  | "recovery"
  | "dashboard"
  | "analyst";

const agentName = (id: string) => site.projects.antara.agents.find((a) => a.id === id)?.short ?? id;

/** Graph layout, local to the ANTARA group (placed at y = -30 in the world). */
export const NODES: { id: NodeId; label: string; position: Vec3; kind: "agent" | "system" }[] = [
  { id: "customer", label: site.antaraNodes.customer, position: [-5.2, 0.4, 0], kind: "system" },
  { id: "intent", label: agentName("intent"), position: [-2.9, 2.6, 0.6], kind: "agent" },
  { id: "recommend", label: agentName("recommend"), position: [0, 3.2, -0.5], kind: "agent" },
  { id: "growth", label: agentName("growth"), position: [2.9, 2.1, 0.5], kind: "agent" },
  { id: "razorpay", label: site.antaraNodes.razorpay, position: [4.8, -0.6, 0], kind: "system" },
  { id: "recovery", label: agentName("recovery"), position: [1.5, -2.8, 0.8], kind: "agent" },
  { id: "dashboard", label: site.antaraNodes.dashboard, position: [-1.5, -2.3, -0.6], kind: "system" },
  { id: "analyst", label: agentName("analyst"), position: [-4.2, -2.8, 0.4], kind: "agent" },
];

const edge = (from: NodeId, to: NodeId) => ({ id: `${from}-${to}`, from, to });

export const EDGES: { id: string; from: NodeId; to: NodeId }[] = [
  edge("customer", "intent"),
  edge("intent", "recommend"),
  edge("recommend", "growth"),
  edge("growth", "razorpay"),
  edge("razorpay", "recovery"),
  edge("recovery", "customer"),
  edge("razorpay", "dashboard"),
  edge("dashboard", "analyst"),
];

const STEPS: { phase: Phase; start: number; end: number; edges: string[] }[] = [
  { phase: "idle", start: 0, end: 0.1, edges: [] },
  { phase: "discover", start: 0.1, end: 0.4, edges: ["customer-intent", "intent-recommend", "recommend-growth"] },
  { phase: "checkout", start: 0.4, end: 0.5, edges: ["growth-razorpay"] },
  { phase: "failed", start: 0.5, end: 0.6, edges: [] },
  { phase: "recovering", start: 0.6, end: 0.8, edges: ["razorpay-recovery", "recovery-customer"] },
  { phase: "recovered", start: 0.8, end: 0.9, edges: ["razorpay-recovery", "recovery-customer"] },
  { phase: "analytics", start: 0.9, end: 1, edges: ["razorpay-dashboard", "dashboard-analyst"] },
];

export const PHASE_LABELS: Record<Phase, string> = site.antaraPhases;

/** Story state for ANTARA scroll progress `p` (clamped to 0–1). `local` is 0–1 within the phase. */
export function storyAt(p: number): { phase: Phase; activeEdges: string[]; local: number } {
  const x = Math.min(1, Math.max(0, p));
  const step = STEPS.find((s) => x >= s.start && x < s.end) ?? STEPS[STEPS.length - 1];
  const local = Math.min(1, (x - step.start) / (step.end - step.start));
  return { phase: step.phase, activeEdges: step.edges, local };
}
