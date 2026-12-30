// Talks to the server: one live connection while a toli is open, with quiet reconnects.
import { create } from "zustand";
import type { Act as MeetAct } from "../../shared/meet";
import { dayKey, type Look, type Toli } from "../../shared/toli";
import { FRESH, sampleAct, scores, useStore } from "./store";

export const useNet = create<{ live: boolean; pin: { meet: string; n: number } | null; error: string }>(() => ({ live: false, pin: null, error: "" }));
type Act = { type: "sync" } | { type: "dhappa"; to: string; text: number } | { type: "clap"; note: string } | { type: "leave" } | { type: "meet"; at: number; act: MeetAct; place: string; day: string } | { type: "answer"; meet: string; yes: boolean } | { type: "here"; meet: string; pin?: number } | { type: "bahana"; text: string } | { type: "vote"; bahana: string };
export type Peek = { code: string; name: string; members: { name: string; look: Look }[] };
let ws: WebSocket | null = null, tries = 0, timer = 0, beat = 0; const waiting: Act[] = [];

const profile = () => { const s = useStore.getState(); return { today: dayKey(), name: s.name, look: s.look, joined: s.joined, days: s.days, best: scores(s.best), week: s.week, likes: s.likes }; };
async function call<T>(path: string, body?: unknown): Promise<T> {
  let r: Response; try { r = await fetch(path, body ? { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) } : undefined); } catch { throw new Error("No internet right now. Try again."); }
  const o = await r.json().catch(() => null); if (!r.ok || !o) throw new Error(o?.error ?? "The server is not reachable right now."); return o as T;
}
type Joined = { code: string; id: string; key: string; toli: Toli };
const enter = (r: Joined) => { useStore.getState().set({ toli: { code: r.code, id: r.id, key: r.key }, copy: r.toli }); connect(); };
export const createToli = async (name: string) => enter(await call<Joined>("/api/toli", { ...profile(), toli: name }));
export const joinToli = async (code: string) => enter(await call<Joined>(`/api/toli/${code}/join`, profile()));
export const peek = (code: string) => call<Peek>(`/api/toli/${code}`);

const out = (a: Act) => { const t = useStore.getState().toli!; ws!.send(JSON.stringify({ today: dayKey(), ...a, id: t.id, key: t.key, ...(a.type === "sync" ? profile() : {}) })); };
export function act(a: Act) {
  const s = useStore.getState(); if (s.sample) return sampleAct(a, (pin) => useNet.setState({ pin })); if (!s.toli) return;
  if (ws?.readyState === 1) out(a); else { if (a.type === "here") return useNet.setState({ error: "No connection. Try again in a moment." }); if (a.type !== "sync") waiting.push(a); connect(); } // a sync is sent on every connect anyway
}
export function connect() {
  const s = useStore.getState(); if (!s.toli || s.sample || (ws && ws.readyState < 2)) return; clearTimeout(timer);
  const w = (ws = new WebSocket(`${location.protocol === "https:" ? "wss" : "ws"}://${location.host}/api/toli/${s.toli.code}/live`));
  w.onopen = () => { tries = 0; useNet.setState({ live: true }); out({ type: "sync" }); waiting.splice(0).forEach(out); clearInterval(beat); beat = window.setInterval(() => w.readyState === 1 && w.send("ping"), 40_000); };
  w.onmessage = (e) => { if (e.data === "pong") return; const m = JSON.parse(e.data); if (m.toli) useStore.getState().receive(m.toli); if (m.pin) useNet.setState({ pin: m.pin }); if (m.error) useNet.setState({ error: m.error }); if (m.gone) useStore.getState().set({ toli: null, copy: null }); };
  w.onclose = () => { if (ws !== w) return; ws = null; clearInterval(beat); useNet.setState({ live: false }); if (useStore.getState().toli) timer = window.setTimeout(connect, Math.min(30_000, 800 * 2 ** tries++)); };
}
export function leaveToli() { act({ type: "leave" }); useStore.getState().set({ toli: null, copy: null }); }
export function wipe() { leaveToli(); useStore.getState().set(FRESH); }
export function watch() { connect(); const f = () => { if (!document.hidden) { tries = 0; connect(); } }; document.addEventListener("visibilitychange", f); addEventListener("online", f); }

export async function invite(code: string, name: string, text?: string): Promise<string> {
  const url = `${location.origin}/#t=${code}`, msg = text ?? `${name}: join my toli on Dhappa. It finds when we are all free and gets us moving.`;
  try { if (navigator.share) { await navigator.share({ text: msg, url }); return ""; } await navigator.clipboard.writeText(`${msg} ${url}`); return "Copied. Paste it in WhatsApp."; }
  catch (e) { if ((e as Error).name !== "AbortError") window.prompt("Copy this link", url); return ""; }
}
