// What this phone remembers. The toli lives on the server; this keeps a copy so the app also works offline.
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { addDays, clap, dayKey, dayNum, dhappa, hopsOf, howFor, sync, type Days, type How, type Look, type Scores, type Toli, type What } from "../../shared/toli";
import { share, vote, type Bahana } from "../../shared/bahana";
import { ACTS, COLLEGE, answer, arrive, propose, span, type Act, type Meet } from "../../shared/meet";
import type { GameId } from "./games";
import type { Plan, When } from "./plans";

export type Theme = "bright" | "night";
type Data = {
  name: string; look: Look; joined: string; hardDay: number; week: number[]; likes: Act[]; met: string[]; tips: string[]; days: Days; plans: Plan[]; skips: Record<string, When>; best: Partial<Record<GameId, number>>;
  toli: { code: string; id: string; key: string } | null; copy: Toli | null; helped: number; plates: Record<string, string[]>; voice: boolean; sound: boolean; theme: Theme; sample: boolean;
};
export const FRESH: Data = { name: "", look: { skin: 2, hair: 0, tee: 0, extra: 0 }, joined: "", hardDay: -1, week: COLLEGE, likes: [], met: [], tips: [], days: {}, plans: [], skips: {}, best: {}, toli: null, copy: null, helped: 0, plates: {}, voice: true, sound: true, theme: "bright", sample: false };
type Actions = { set: (d: Partial<Data>) => void; moved: (k: What, m: number, planB?: boolean, withFriends?: boolean) => How | null; setBest: (g: GameId, n: number) => void; receive: (t: Toli) => void };

export const useStore = create<Data & Actions>()(persist((set, get) => ({
  ...FRESH, set,
  // Marks today as done. Returns how it counted, or null if today was already marked.
  moved: (k, m, planB = false, withFriends = false) => {
    const { days, joined } = get(), today = dayKey(), old = days[today]; if (old && old.how !== "rest") { set({ days: { ...days, [today]: { ...old, m: old.m + m, how: withFriends && old.how === "a" ? "t" : old.how } } }); return null; }
    const how = k === "rest" ? "rest" : howFor(Object.fromEntries(Object.entries(days).filter(([d]) => d < today)), joined, today, planB, withFriends);
    set({ days: { ...days, [today]: { k, m, how } } }); return how;
  },
  setBest: (g, n) => set({ best: { ...get().best, [g]: n } }),
  receive: (t) => { const me = t.members.find((x) => x.id === get().toli?.id); set({ copy: t, helped: Math.max(get().helped, me?.helped ?? 0) }); },
}), { name: "dhappa-4" }));

export const laps = (h: number) => Math.floor(h / 10);
export const hops = (s: Data) => hopsOf(s.days, s.helped);
export const scores = (b: Data["best"]): Scores => ({ chidiya: b.chidiya, statue: b.statue });
// The toli as it looks right now, with my latest day filled in even before the server answers.
export const room = (s: Data): Toli | null => s.copy && s.toli ? { ...s.copy, members: s.copy.members.map((m) => (m.id === s.toli!.id ? { ...m, name: s.name, look: s.look, week: s.week, likes: s.likes, days: { ...m.days, ...s.days } } : m)) } : null;

// ----- Sample toli, for looking around alone. Everything stays on this phone. -----
const L = (skin: number, hair: number, tee: number, extra = 0): Look => ({ skin, hair, tee, extra });
export function sampleData(): Partial<Data> {
  const today = dayKey(), d = (n: number) => addDays(today, -n), make = (list: [number, What, How?][]): Days => Object.fromEntries(list.map(([n, k, how = "a"]) => [d(n), { k, m: 15, how }])), wk = (...x: [number, number][][]) => x.map((l) => l.reduce((n, [a, b]) => n | span(a, b), 0));
  const mine = make([[27, "walk"], [26, "home"], [20, "walk", "back"], [19, "sport", "t"], [18, "walk"], [16, "stairs", "back"], [15, "dance", "t"], [13, "walk", "back"], [12, "home", "b"], [11, "sport", "t"], [10, "walk"], [8, "walk", "back"], [6, "game", "back"], [5, "walk", "b"], [4, "sport", "t"], [3, "walk"], [2, "dance", "b"]]);
  const members = [{ id: "me", name: "Guest", look: L(2, 0, 0, 1), joined: d(27), days: mine, best: { chidiya: 9 }, helped: 1, week: wk([], [[9, 13], [14, 16]], [[9, 12], [15, 17]], [[10, 13], [14, 16]], [[9, 16]], [[9, 13]], [[10, 12]]), likes: ["chai", "cricket"] as Act[] },
    { id: "riya", name: "Riya", look: L(1, 2, 2), joined: d(24), days: make([[19, "sport", "t"], [15, "dance", "t"], [11, "sport", "t"], [9, "walk"], [6, "game", "t"], [4, "sport", "t"], [3, "gym"], [1, "walk"]]), best: { chidiya: 14, statue: 6 }, helped: 2, week: wk([[8, 11]], [[9, 15]], [[11, 16]], [[9, 12], [13, 16]], [[9, 13]], [[10, 16]], []), likes: ["chai", "badminton", "dance"] as Act[] },
    { id: "kabir", name: "Kabir", look: L(3, 1, 3), joined: d(24), days: make([[19, "sport", "t"], [11, "sport", "t"], [9, "sport"], [6, "walk", "back"], [5, "sport"]]), best: { statue: 4 }, helped: 0, week: wk([], [[9, 17]], [[9, 13], [14, 17]], [[9, 16]], [[10, 17]], [[9, 12]], [[8, 13]]), likes: ["cricket", "chai", "games"] as Act[] },
    { id: "zoya", name: "Zoya", look: L(0, 3, 4), joined: d(20), days: make([[15, "dance", "t"], [7, "dance"], [6, "walk", "t"], [4, "sport", "back"], [3, "walk", "b"], [2, "dance"], [1, "walk", "b"]]), best: { chidiya: 11 }, helped: 1, week: wk([[11, 14]], [[10, 16]], [[9, 14]], [[11, 17]], [[9, 12], [13, 15]], [[9, 17]], []), likes: ["dance", "chai", "badminton"] as Act[] }];
  const past = (n: number, h: number, act: Act, going: string[], here = going): Meet => ({ id: "p" + n, by: going[0], at: new Date(d(n) + `T${String(h).padStart(2, "0")}:10:00`).getTime(), day: d(n), act, place: ACTS[act].place, in: going, out: [], here });
  const meets = [past(4, 17, "badminton", ["me", "riya", "zoya"]), past(6, 18, "games", ["riya", "me", "kabir", "zoya"]), past(8, 8, "jog", ["me", "kabir"], []), past(11, 17, "cricket", ["kabir", "me", "riya", "zoya"], ["kabir", "me", "riya"]), past(15, 18, "dance", ["zoya", "riya", "me"]), past(19, 17, "badminton", ["me", "riya", "kabir"])];
  const wd = (dayNum(today) + 3) % 7, say = (n: number, by: string, text: string, votes: string[]): Bahana => ({ id: "b" + n + by, by, day: d(n), text, votes }); // wd: days since Monday
  const bahanas = [say(0, "kabir", "Kutta chappal le gaya", ["zoya"]), say(Math.min(1, wd), "riya", "Mummy ne dhaniya lene bhej diya", ["kabir"]), say(wd + 2, "kabir", "Mercury retrograde chal raha tha", ["riya", "zoya", "me"]), say(wd + 3, "zoya", "Netflix ne pucha, are you still watching", ["kabir"]), say(wd + 4, "me", "Alarm ne snooze khud daba diya", []), say(wd + 5, "riya", "Baal gele the", [])];
  const at = Date.now(), feed: Toli["feed"] = [{ id: "f1", at: at - 9e7, day: d(1), kind: "move", by: "riya", claps: [] }, { id: "f2", at: at - 91e6, day: d(1), kind: "planb", by: "zoya", claps: ["riya"] }, { id: "f3", at: at - 34e7, day: d(4), kind: "met", by: "me", to: "p4", claps: [] }, { id: "f4", at: at - 34e7, day: d(4), kind: "back", by: "zoya", to: "me", n: 1, claps: ["riya", "me"] }];
  return { ...FRESH, name: "Guest", look: members[0].look, joined: d(27), hardDay: new Date().getDay(), week: members[0].week, likes: members[0].likes, days: mine, helped: 1, best: { chidiya: 9 }, sample: true, met: meets.map((m) => m.id), toli: { code: "SAMPLE", id: "me", key: "" }, copy: { code: "SAMPLE", name: "Hostel Block 4", members, feed, meets, bahanas }, plans: [{ when: "time", step: "call", used: 2 }, { when: "tired", step: "bed", used: 1 }], skips: { [d(1)]: "tired", [d(7)]: "time", [d(9)]: "time" }, plates: { [d(1)]: ["roti", "dal", "green", "water"], [d(2)]: ["rice", "rajma", "water"] } };
}
type SampleAct = { type: string; to?: string; text?: number | string; note?: string; at?: number; act?: Act; place?: string; day?: string; meet?: string; yes?: boolean; bahana?: string };
// Plays the friends' side in the sample, so one person can see the whole loop.
export function sampleAct(p: SampleAct, showPin: (p: { meet: string; n: number }) => void) {
  const s = useStore.getState(), today = dayKey(); if (!s.copy) return; let t = s.copy;
  const later = (ms: number, f: (t: Toli) => Toli) => setTimeout(() => { const c = useStore.getState(); if (c.sample && c.copy) c.receive(f(c.copy)); }, ms);
  if (p.type === "sync") t = sync(t, "me", { today, days: s.days, name: s.name, look: s.look, best: scores(s.best), joined: s.joined, week: s.week, likes: s.likes });
  if (p.type === "meet") { t = propose(t, "me", { at: p.at, act: p.act, place: p.place, day: p.day! }, Date.now()); const m = t.meets[0]; if (t !== s.copy) t.members.slice(1).forEach((x, i) => later(1800 + i * 1500, (c) => answer(c, x.id, m.id, x.id !== "zoya"))); }
  if (p.type === "answer") t = answer(t, "me", p.meet!, !!p.yes);
  if (p.type === "here") { t = arrive(t, "me", p.meet!, Date.now()); showPin({ meet: p.meet!, n: 427 }); const come = (c: Toli, id: string) => { const m = c.members.find((x) => x.id === id)!, n = arrive(c, id, p.meet!, Date.now()); return m.days[today] ? n : sync(n, id, { ...m, today, days: { ...m.days, [today]: { k: "walk", m: 20, how: "t" } } }); }; later(5000, (c) => come(c, "riya")); later(5400, (c) => come(c, "kabir")); }
  if (p.type === "dhappa") { t = dhappa(t, "me", p.to!, Number(p.text), today); later(6000, (c) => { const m = c.members.find((x) => x.id === p.to); if (!m || m.days[today]) return c; return sync(c, m.id, { ...m, today, days: { ...m.days, [today]: { k: "walk", m: 2, how: howFor(m.days, m.joined, today, false) } } }); }); }
  if (p.type === "bahana") { t = share(t, "me", p.text, today); const b = t.bahanas![0]; later(2500, (c) => vote(c, "zoya", b.id, today)); later(4000, (c) => vote(c, "riya", b.id, today)); }
  if (p.type === "vote") t = vote(t, "me", p.bahana!, today);
  if (p.type === "clap") t = clap(t, "me", p.note!);
  s.receive(t);
}
// Sample only: pretend the time has come.
export function sampleJump(meet: string) { const s = useStore.getState(); if (s.sample && s.copy) s.receive({ ...s.copy, meets: s.copy.meets.map((m) => (m.id === meet ? { ...m, at: Date.now(), day: dayKey() } : m)) }); }
