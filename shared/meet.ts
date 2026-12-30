// "Chal?" The part that finds when friends are free together and turns it into a small plan. Used by the app and the server.
import { addDays, dayKey, dayNum, missed, note, text, type Member, type Toli, type What } from "./toli";

export const ACTS = {
  chai: { name: "Chai walk", line: "Walk to the chai stall and back. Chai is allowed.", place: "Main gate", m: 20, min: 2, k: "walk", easy: true, dark: true },
  stairs: { name: "Stairs and gossip", line: "Climb a few floors, talk, come down.", place: "Hostel stairs", m: 15, min: 2, k: "stairs", easy: true, dark: true },
  games: { name: "Chidiya Ud round", line: "Three rounds on one phone. Losers dance.", place: "Common room", m: 15, min: 2, k: "game", easy: true, dark: true },
  dance: { name: "Two song dance", line: "Everyone picks a song. Nobody records.", place: "Someone's room", m: 15, min: 2, k: "dance", easy: true, dark: true },
  badminton: { name: "Badminton", line: "Just keep the shuttle up. No scores.", place: "Court", m: 30, min: 2, k: "sport", easy: false, dark: false },
  cricket: { name: "Gully cricket", line: "Tennis ball, short overs, everyone bats.", place: "Ground", m: 40, min: 4, k: "sport", easy: false, dark: false },
  jog: { name: "Slow jog", line: "Slow enough to talk. Walk whenever you want.", place: "Ground", m: 20, min: 2, k: "walk", easy: false, dark: true },
  gym: { name: "Gym together", line: "One machine each, then swap.", place: "Gym", m: 40, min: 2, k: "gym", easy: false, dark: true },
} as const satisfies Record<string, { name: string; line: string; place: string; m: number; min: number; k: What; easy: boolean; dark: boolean }>;
export type Act = keyof typeof ACTS;
export const ACT_IDS = Object.keys(ACTS) as Act[];
export type Meet = { id: string; by: string; at: number; day: string; act: Act; place: string; in: string[]; out: string[]; here: string[] };

// A week is seven numbers, Sunday first. Each number holds 16 yes/no switches, one per hour from 6 am to 10 pm. On = busy.
export const FIRST = 6, HOURS = 16, PAST = 10; // plans start at ten past, so people can walk over
export const busy = (week: number[], wd: number, h: number) => (week[wd] >> (h - FIRST)) & 1;
export const span = (from: number, to: number) => { let n = 0; for (let h = from; h < to; h++) n |= 1 << (h - FIRST); return n; };
export const COLLEGE = [0, ...Array<number>(5).fill(span(9, 16)), 0];
export const cleanWeek = (v: unknown): number[] => Array.from({ length: 7 }, (_, i) => (Array.isArray(v) ? Number(v[i]) & 0xffff : 0));
export const cleanLikes = (v: unknown): Act[] => (Array.isArray(v) ? ACT_IDS.filter((a) => v.includes(a)) : []);

const MIN = 6e4, EARLY = 15 * MIN, LATE = 90 * MIN;
export const isOver = (m: Meet, now: number) => now > m.at + LATE;
export const canArrive = (m: Meet, now: number) => now >= m.at - EARLY && !isOver(m, now);
export const met = (m: Meet) => m.here.length > 1;

// How likely is this person to turn up at this time of day? Their own record, mixed with a starting guess while the record is short.
const GUESS = { morning: .5, afternoon: .4, evening: .65 }; export type Band = keyof typeof GUESS;
export const band = (h: number): Band => (h < 11 ? "morning" : h < 16 ? "afternoon" : "evening");
export function record(t: Toli, who: string | null, b: Band, now: number) {
  const past = t.meets.filter((m) => isOver(m, now) && band(new Date(m.at).getHours()) === b && (who ? m.in.includes(who) : m.in.length > 1));
  return { asked: past.length, came: past.filter((m) => (who ? met(m) && m.here.includes(who) : met(m))).length };
}
export function shows(t: Toli, who: string, h: number, now: number) { const r = record(t, who, band(h), now); return (r.came + 3 * GUESS[band(h)]) / (r.asked + 3); }

export type Slot = { at: number; h: number; wd: number; day: string; free: string[]; score: number };
// Every hour of the next 7 days when I and at least one friend are free. Best first.
export function slots(t: Toli, me: string, now: number, skipToday = false): Slot[] {
  const out: Slot[] = [], no = new Set(t.meets.filter((m) => m.out.includes(me)).map((m) => m.at));
  for (let d = skipToday ? 1 : 0; d < 7; d++) for (let h = FIRST; h < FIRST + HOURS; h++) {
    const x = new Date(now); x.setDate(x.getDate() + d); x.setHours(h, PAST, 0, 0); const at = x.getTime(), wd = x.getDay(); if (at < now + EARLY || no.has(at)) continue;
    const free = t.members.filter((m) => !busy(m.week, wd, h)).map((m) => m.id); if (free.length < 2 || !free.includes(me)) continue;
    out.push({ at, h, wd, day: dayKey(x), free, score: free.reduce((s, id) => s + shows(t, id, h, now), 0) - d * .45 }); // more people is better, sooner is better
  }
  return out.sort((a, b) => b.score - a.score || a.at - b.at);
}

// What to do: what these people like, not what you did last time, and easy enough for the person who needs it easiest.
export function pickAct(t: Toli, free: string[], h: number, day: string): { act: Act; easyFor?: string; back?: boolean } {
  const who = t.members.filter((m) => free.includes(m.id)), fresh = who.find((m) => missed(m.days, m.joined, day) > 1 || Object.keys(m.days).length < 3), last = [...t.meets].sort((a, b) => b.at - a.at).slice(0, 2).map((m) => m.act), dark = h >= 18 || h < 7;
  const list = ACT_IDS.filter((a) => ACTS[a].min <= who.length && (!fresh || ACTS[a].easy) && (!dark || ACTS[a].dark)), score = (a: Act) => who.filter((m) => m.likes.includes(a)).length - (last.includes(a) ? 2.5 : 0) + ((ACT_IDS.indexOf(a) + dayNum(day)) % ACT_IDS.length) * .01;
  return { act: list.sort((a, b) => score(b) - score(a))[0], easyFor: fresh?.id, back: !!fresh && missed(fresh.days, fresh.joined, day) > 1 };
}

const change = (t: Toli, id: string, f: (m: Meet) => Meet): Toli => ({ ...t, meets: t.meets.map((m) => (m.id === id ? f(m) : m)) });
const add = (l: string[], x: string) => (l.includes(x) ? l : [...l, x]), drop = (l: string[], x: string) => l.filter((y) => y !== x);
export function propose(t: Toli, by: string, p: { at: unknown; act: unknown; place: unknown; day: string }, now: number): Toli {
  const at = Number(p.at), act = ACT_IDS.find((a) => a === p.act), open = t.meets.filter((m) => !isOver(m, now) && !met(m));
  if (!act || !(at > now - 5 * MIN && at < now + 7.1 * 864e5) || open.length > 3 || open.some((m) => Math.abs(m.at - at) < 30 * MIN && m.in.length > 0)) return t;
  const m: Meet = { id: crypto.randomUUID().slice(0, 8), by, at, day: p.day, act, place: text(p.place, 24) || ACTS[act].place, in: [by], out: [], here: [] };
  return note({ ...t, meets: [m, ...t.meets].slice(0, 40) }, { kind: "meet", by, to: m.id, day: dayKey(now) });
}
export const answer = (t: Toli, who: string, id: string, yes: boolean): Toli => change(t, id, (m) => (met(m) || m.here.includes(who) ? m : yes ? { ...m, in: add(m.in, who), out: drop(m.out, who) } : { ...m, in: drop(m.in, who), out: add(m.out, who) }));
export function arrive(t: Toli, who: string, id: string, now: number): Toli {
  const m = t.meets.find((x) => x.id === id); if (!m || !canArrive(m, now) || m.here.includes(who)) return t;
  const next = change(t, id, (x) => ({ ...x, in: add(x.in, who), out: drop(x.out, who), here: [...x.here, who] }));
  return m.here.length === 1 ? note(next, { kind: "met", by: m.here[0], to: id, day: dayKey(now) }) : next;
}
export const together = (t: Toli, from = addDays(dayKey(), -28)) => t.meets.filter((m) => met(m) && m.day >= from);
export const freeNow = (t: Toli, now: number): Member[] => { const d = new Date(now), h = d.getHours(); return h < FIRST || h >= FIRST + HOURS ? [] : t.members.filter((m) => !busy(m.week, d.getDay(), h)); };
