import { forget, type Bahana } from "./bahana";
import type { Act, Meet } from "./meet";

// The rules of a toli (a small group of friends). Used by both the app and the server.
export type Look = { skin: number; hair: number; tee: number; extra: number };
export const WHAT = ["walk", "sport", "gym", "dance", "stairs", "cycle", "home", "game", "rest"] as const;
export type What = (typeof WHAT)[number];
// how: a = normal day, t = moved together with friends, b = used a Plan B, back = came back after missing, rest = unwell, so it does not count as a miss
export type How = "a" | "t" | "b" | "back" | "rest";
export type Day = { k: What; m: number; how: How };
export type Days = Record<string, Day>;
export type Scores = { chidiya?: number; statue?: number };
export type Member = { id: string; name: string; look: Look; joined: string; days: Days; best: Scores; helped: number; week: number[]; likes: Act[] };
export type Note = { id: string; at: number; day: string; kind: "join" | "move" | "planb" | "back" | "dhappa" | "meet" | "met" | "bahana"; by: string; to?: string; n?: number; claps: string[] };
export type Toli = { code: string; name: string; members: Member[]; feed: Note[]; meets: Meet[]; bahanas?: Bahana[] };

export const MAX_MEMBERS = 8;
export const HOPS: Record<How, number> = { a: 1, t: 2, b: 2, back: 3, rest: 0 }; // coming back earns the most
export const DHAPPAS = ["2 minute walk with me?", "Your spot is empty. Aaja!", "No pressure. Just saying hi.", "Beat my score today?"];

export const dayKey = (d: Date | number = Date.now()) => new Date(d).toLocaleDateString("en-CA");
export const dayNum = (key: string) => Math.round(Date.parse(key + "T00:00:00Z") / 864e5);
export const addDays = (key: string, n: number) => new Date((dayNum(key) + n) * 864e5).toISOString().slice(0, 10);
export const lastDay = (days: Days, before?: string) => Object.keys(days).filter((d) => !before || d < before).sort().pop();
// Full days missed before today. Moved yesterday = 0.
export function missed(days: Days, joined: string, today: string) {
  if (days[today]) return 0;
  const last = lastDay(days, today) ?? addDays(joined, -1); return Math.max(0, dayNum(today) - dayNum(last) - 1);
}
export function howFor(days: Days, joined: string, today: string, planB: boolean, withFriends = false): How {
  return Object.keys(days).length && missed(days, joined, today) > 0 ? "back" : withFriends ? "t" : planB ? "b" : "a";
}
export const hopsOf = (days: Days, helped = 0) => Object.values(days).reduce((s, d) => s + HOPS[d.how], 0) + helped;

const id = () => crypto.randomUUID().slice(0, 8);
export const note = (t: Toli, n: Omit<Note, "id" | "claps" | "at">): Toli => ({ ...t, feed: [{ ...n, id: id(), at: Date.now(), claps: [] }, ...t.feed].slice(0, 40) });
const patch = (t: Toli, who: string, f: (m: Member) => Member): Toli => ({ ...t, members: t.members.map((m) => (m.id === who ? f(m) : m)) });

export function addMember(t: Toli, m: Member, today: string): Toli { return note({ ...t, members: [...t.members, m] }, { kind: "join", by: m.id, day: today }); }

// A phone sends its whole recent history, so nothing is lost if it was offline.
export function sync(t: Toli, who: string, p: { today: string; days: Days; name: string; look: Look; best: Scores; joined: string; week: number[]; likes: Act[] }): Toli {
  const old = t.members.find((m) => m.id === who); if (!old) return t;
  const isNew = !!p.days[p.today] && !old.days[p.today], days = { ...old.days, ...p.days };
  let next = patch(t, who, (m) => ({ ...m, name: p.name, look: p.look, week: p.week, likes: p.likes, joined: p.joined < m.joined ? p.joined : m.joined, days: Object.fromEntries(Object.entries(days).sort().slice(-60)), best: { chidiya: Math.max(p.best.chidiya ?? 0, m.best.chidiya ?? 0) || undefined, statue: Math.max(p.best.statue ?? 0, m.best.statue ?? 0) || undefined } }));
  if (!isNew) return next;
  const how = p.days[p.today].how; if (how === "rest" || how === "t") return next;
  if (how !== "back") return note(next, { kind: how === "b" ? "planb" : "move", by: who, day: p.today });
  // If a friend's dhappa brought them back, that friend gets a hop too.
  const past = Object.fromEntries(Object.entries(days).filter(([d]) => d < p.today)), gap = missed(past, old.joined, p.today), from = lastDay(past) ?? "", tag = t.feed.find((n) => n.kind === "dhappa" && n.to === who && n.day > from);
  if (tag) next = patch(next, tag.by, (m) => ({ ...m, helped: m.helped + 1 }));
  return note(next, { kind: "back", by: who, to: tag?.by, n: gap, day: p.today });
}
export const canDhappa = (t: Toli, by: string, to: string, today: string) => by !== to && t.members.some((m) => m.id === to && !m.days[today]) && !t.feed.some((n) => n.kind === "dhappa" && n.by === by && n.to === to && n.day === today);
export function dhappa(t: Toli, by: string, to: string, text: number, today: string): Toli { return canDhappa(t, by, to, today) ? note(t, { kind: "dhappa", by, to, n: text, day: today }) : t; }
export function clap(t: Toli, by: string, noteId: string): Toli { return { ...t, feed: t.feed.map((n) => (n.id === noteId && n.by !== by && !n.claps.includes(by) ? { ...n, claps: [...n.claps, by] } : n)) }; }
export function leave(t: Toli, who: string): Toli { return { ...t, bahanas: forget(t, who), members: t.members.filter((m) => m.id !== who), feed: t.feed.filter((n) => n.by !== who && n.to !== who), meets: t.meets.filter((m) => m.by !== who).map((m) => ({ ...m, in: m.in.filter((x) => x !== who), out: m.out.filter((x) => x !== who), here: m.here.filter((x) => x !== who) })) }; }

// ----- Never trust what comes from outside -----
const num = (v: unknown, a: number, b: number) => Math.max(a, Math.min(b, Math.round(Number(v) || 0)));
export const text = (v: unknown, n: number) => String(v ?? "").replace(/[\u0000-\u001f\u200b-\u200f\u202a-\u202e]/g, "").trim().slice(0, n);
export const isDay = (v: unknown): v is string => typeof v === "string" && /^\d{4}-\d\d-\d\d$/.test(v) && !Number.isNaN(Date.parse(v));
export const nearToday = (d: unknown): d is string => isDay(d) && Math.abs(dayNum(d) - Math.floor(Date.now() / 864e5)) <= 1; // time zones differ by a day at most
export const nearDay = (d: unknown, n: number): d is string => isDay(d) && Math.abs(dayNum(d) - Math.floor(Date.now() / 864e5)) <= n;
export const cleanLook = (l: unknown): Look => { const o = (l ?? {}) as Look; return { skin: num(o.skin, 0, 4), hair: num(o.hair, 0, 3), tee: num(o.tee, 0, 5), extra: num(o.extra, 0, 4) }; };
export function cleanDays(v: unknown, today: string): Days {
  return Object.fromEntries(Object.entries((v ?? {}) as Days).filter(([d, x]) => isDay(d) && d <= today && dayNum(today) - dayNum(d) < 60 && x && WHAT.includes(x.k) && Object.hasOwn(HOPS, x.how)).slice(-60).map(([d, x]) => [d, { k: x.k, m: num(x.m, 0, 300), how: x.how }]));
}
export const cleanBest = (v: unknown): Scores => { const o = (v ?? {}) as Scores; return { chidiya: num(o.chidiya, 0, 40) || undefined, statue: num(o.statue, 0, 15) || undefined }; };
