// Bahana of the Week. Friends share excuses for fun, vote for the best one, and the winner brings the chai.
import { dayKey, dayNum, note, text, type Toli } from "./toli";
export type Bahana = { id: string; by: string; day: string; text: string; votes: string[] };
const KEEP = 60, weekOf = (day: string) => Math.floor((dayNum(day) + 3) / 7); // weeks start on Monday
const all = (t: Toli) => t.bahanas ?? []; // groups made before this feature have no list
export const inWeek = (t: Toli, today: string, ago = 0) => all(t).filter((b) => weekOf(b.day) === weekOf(today) - ago);
export const canShare = (t: Toli, who: string, today: string) => !all(t).some((b) => b.by === who && b.day === today);
export function share(t: Toli, who: string, raw: unknown, today: string): Toli {
  const line = text(raw, 60); if (line.length < 3 || !canShare(t, who, today)) return t;
  const b: Bahana = { id: crypto.randomUUID().slice(0, 8), by: who, day: today, text: line, votes: [] };
  return note({ ...t, bahanas: [b, ...all(t)].slice(0, KEEP) }, { kind: "bahana", by: who, day: dayKey() });
}
// One vote per person per week. Voting again moves it. You can't vote for yourself.
export function vote(t: Toli, who: string, id: string, today: string): Toli {
  const week = inWeek(t, today), pick = week.find((b) => b.id === id); if (!pick || pick.by === who) return t; const had = pick.votes.includes(who);
  return { ...t, bahanas: all(t).map((b) => (!week.includes(b) ? b : { ...b, votes: [...b.votes.filter((v) => v !== who), ...(b.id === id && !had ? [who] : [])] })) };
}
export const best = (list: Bahana[]): Bahana | undefined => [...list].reverse().sort((a, b) => b.votes.length - a.votes.length).find((b) => b.votes.length > 0);
export const forget = (t: Toli, who: string) => all(t).filter((b) => b.by !== who).map((b) => ({ ...b, votes: b.votes.filter((v) => v !== who) }));
