import { describe, expect, it } from "vitest";
import { readExcuse, train as trainReader } from "../src/core/classify";
import { EXAMPLES } from "../src/core/excuses";
import { readFood } from "../src/core/food";
import { FITS, STEPS, WHENS, sentence, stepOf, type When } from "../src/core/plans";
import { breaks, forecast, train } from "../src/core/predict";
import { ACTS, COLLEGE, answer, arrive, busy, cleanWeek, met, pickAct, propose, shows, slots, span, type Meet } from "../shared/meet";
import { best, inWeek, share, vote } from "../shared/bahana";
import { leave, addDays, addMember, canDhappa, cleanDays, dhappa, hopsOf, howFor, missed, sync, type Days, type Member, type Toli } from "../shared/toli";

const T0 = "2026-11-30", look = { skin: 0, hair: 0, tee: 0, extra: 0 }, walk = { k: "walk", m: 5, how: "a" } as const;
describe("missing and coming back", () => {
  const days: Days = { "2026-11-26": walk };
  it("counts full days missed", () => { expect(missed(days, "2026-11-20", T0)).toBe(3); expect(missed({ "2026-11-29": walk }, "2026-11-20", T0)).toBe(0); expect(missed({}, T0, T0)).toBe(0); });
  it("rewards coming back the most, and never takes hops away", () => { expect(howFor(days, "2026-11-20", T0, true)).toBe("back"); expect(hopsOf({ a: { ...walk, how: "back" } })).toBeGreaterThan(hopsOf({ a: walk })); });
  it("a rest day is not a miss", () => expect(missed({ "2026-11-29": { k: "rest", m: 0, how: "rest" } }, "2026-11-20", T0)).toBe(0));
  it("measures each break", () => expect(breaks({ "2026-11-01": walk, "2026-11-05": walk, "2026-11-06": walk, "2026-11-08": walk }, "2026-11-01")).toEqual([3, 1]));
});
describe("toli rules", () => {
  const m = (id: string, days: Days): Member => ({ id, name: id, look, joined: "2026-11-20", days, best: {}, helped: 0, week: Array(7).fill(0), likes: [] });
  let t: Toli = { code: "ABCDEF", name: "x", members: [], feed: [], meets: [] }; t = addMember(addMember(t, m("a", { [T0]: walk }), "2026-11-20"), m("b", { "2026-11-26": walk }), "2026-11-20");
  it("one dhappa a day, only to someone who has not moved", () => { const x = dhappa(t, "a", "b", 0, T0); expect(canDhappa(x, "a", "b", T0)).toBe(false); expect(canDhappa(t, "b", "a", T0)).toBe(false); });
  it("credits the friend who brought them back", () => { const x = sync(dhappa(t, "a", "b", 0, T0), "b", { today: T0, days: { [T0]: { ...walk, how: "back" } }, name: "b", look, best: {}, joined: "2026-11-20", week: [], likes: [] }); expect(x.feed[0]).toMatchObject({ kind: "back", n: 3, to: "a" }); expect(x.members[0].helped).toBe(1); });
  it("drops junk from outside", () => expect(cleanDays({ "2026-11-29": walk, "2030-01-01": walk, junk: walk, "2026-11-28": { k: "hack", m: 1, how: "a" } }, T0)).toEqual({ "2026-11-29": walk }));
});
describe("chal: finding a common time", () => {
  const now = new Date(2026, 10, 30, 12, 0).getTime(), full = Array<number>(7).fill(0xffff), only = (wd: number, a: number, b: number) => full.map((x, i) => (i === wd ? x & ~span(a, b) : x)); // a Monday, noon
  const m = (id: string, week: number[], likes: Member["likes"] = []): Member => ({ id, name: id, look, joined: "2026-11-01", days: { "2026-11-28": walk, "2026-11-29": walk, "2026-11-27": walk }, best: {}, helped: 0, week, likes }), toli = (...members: Member[]): Toli => ({ code: "ABCDEF", name: "x", members, feed: [], meets: [] });
  const past = (h: number, day: number, here: string[]): Meet => ({ id: `${h}-${day}`, by: "a", at: new Date(2026, 10, day, h, 10).getTime(), day: `2026-11-${day}`, act: "chai", place: "", in: ["a", "b"], out: [], here });
  it("finds the only shared hour", () => { const s = slots(toli(m("a", only(3, 15, 18)), m("b", only(3, 17, 20))), "a", now); expect(s.length).toBe(1); expect([s[0].wd, s[0].h, new Date(s[0].at).getMinutes()]).toEqual([3, 17, 10]); });
  it("never suggests the past, or an hour when I'm busy", () => { const s = slots(toli(m("a", COLLEGE), m("b", Array(7).fill(0))), "a", now); expect(s.every((x) => x.at > now && !busy(COLLEGE, x.wd, x.h))).toBe(true); });
  it("learns the time of day when people really turn up", () => { const t = { ...toli(m("a", Array(7).fill(0)), m("b", Array(7).fill(0))), meets: [past(18, 20, []), past(18, 21, []), past(18, 22, []), past(18, 23, []), past(8, 24, ["a", "b"]), past(8, 25, ["a", "b"]), past(8, 26, ["a", "b"])] }; expect(shows(t, "a", 8, now)).toBeGreaterThan(shows(t, "a", 18, now)); expect(slots(toli(...t.members), "a", now)[0].h).toBeGreaterThan(15); expect(slots(t, "a", now)[0].h).toBeLessThan(11); });
  it("keeps it easy for someone coming back, and changes the activity", () => { const back = { ...m("b", [], ["cricket"]), days: { "2026-11-20": walk } }, t = toli(m("a", [], ["badminton", "chai"]), back); expect(ACTS[pickAct(t, ["a", "b"], 16, "2026-11-30").act].easy).toBe(true); const u = { ...toli(m("a", [], ["chai"]), m("b", [], ["chai"])), meets: [past(17, 28, ["a", "b"])] }; expect(pickAct(u, ["a", "b"], 16, "2026-11-30").act).not.toBe("chai"); });
  it("counts only when two people arrive, at the right time", () => { let t = propose(toli(m("a", []), m("b", [])), "a", { at: now + 36e5, act: "chai", place: "", day: "2026-11-30" }, now); const id = t.meets[0].id; t = answer(t, "b", id, true); expect(t.meets[0].in).toEqual(["a", "b"]); expect(arrive(t, "a", id, now)).toBe(t); t = arrive(t, "a", id, now + 36e5); expect(met(t.meets[0])).toBe(false); t = arrive(t, "b", id, now + 36e5); expect(met(t.meets[0])).toBe(true); expect(t.feed[0].kind).toBe("met"); });
  it("drops junk weeks", () => expect(cleanWeek([1e9, "x", null])).toEqual([1e9 & 0xffff, 0, 0, 0, 0, 0, 0]));
});
describe("bahana of the week", () => {
  const base = (): Toli => ({ code: "ABCDEF", name: "x", feed: [], meets: [], members: ["a", "b", "c"].map((id) => ({ id, name: id, look, joined: "2026-11-01", days: {}, best: {}, helped: 0, week: [], likes: [] })) }), mon = "2026-11-30";
  it("takes one a day and one vote a week", () => { let t = share(share(base(), "a", "kutta le gaya", mon), "a", "again", mon); expect(inWeek(t, mon).length).toBe(1); t = share(t, "b", "baal gele the", mon); const [b, a] = t.bahanas!; t = vote(vote(t, "c", a.id, mon), "c", b.id, mon); expect(t.bahanas!.map((x) => x.votes.length)).toEqual([1, 0]); expect(vote(t, "b", b.id, mon)).toBe(t); expect(best(inWeek(t, mon))!.by).toBe("b"); });
  it("starts fresh on Monday, keeps last week's winner, and forgets who left", () => { let t = share(base(), "a", "kutta le gaya", "2026-11-29"); t = vote(t, "b", t.bahanas![0].id, "2026-11-29"); expect(inWeek(t, mon)).toEqual([]); expect(best(inWeek(t, mon, 1))!.by).toBe("a"); expect(vote(t, "c", t.bahanas![0].id, mon)).toBe(t); expect(leave(t, "a").bahanas).toEqual([]); });
});
describe("plan B", () => { it("every reason has three real steps", () => { for (const w of Object.keys(WHENS) as When[]) { expect(FITS[w].length).toBe(3); expect(FITS[w].every((i) => STEPS.some((s) => s.id === i))).toBe(true); } expect(sentence({ when: "time", step: "call" })).toBe("If class or work runs late, I'll walk 5 minutes while on a call."); expect(stepOf("gone").id).toBe("room"); }); });

describe("skip predictor", () => {
  // Pretend people: each has hard weekdays and tends to stay away after a miss. Compared with always guessing their average.
  const rand = (seed: number) => () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 2 ** 32), wd = (d: string) => new Date(d + "T00:00:00Z").getUTCDay();
  it("beats guessing the average on days it has not seen", () => {
    let model = 0, average = 0, n = 0, right = 0, top = 0, all = 0;
    for (let p = 0; p < 150; p++) {
      const r = rand(p * 7919 + 1), hard = [Math.floor(r() * 7), Math.floor(r() * 7)], start = "2026-09-01", days: Days = {}, truth: number[] = []; let gone = 0;
      for (let i = 0; i < 70; i++) { const d = addDays(start, i), chance = Math.min(.95, .2 + (hard.includes(wd(d)) ? .45 : 0) + gone * .2), miss = r() < chance ? 1 : 0; truth.push(miss); gone = miss;
        if (i >= 42) { const f = train(days, start, d).chance(d), avg = truth.slice(0, i).reduce((a, b) => a + b, 0) / i; model += (f - miss) ** 2; average += (avg - miss) ** 2; n++; all += miss; if (f >= .45) { top++; right += miss; } }
        if (!miss) days[d] = walk; }
    }
    console.log(`error (lower is better): model ${(model / n).toFixed(3)}, average ${(average / n).toFixed(3)}. Warned on ${Math.round((top / n) * 100)}% of days, right ${Math.round((right / top) * 100)}% of the time. Warning every day would be right ${Math.round((all / n) * 100)}%.`);
    expect(model / n).toBeLessThan(average / n);
  }, 60_000);
  it("uses your own answer before it has data", () => { const f = forecast({}, "2026-11-30", "2026-11-30", 1); expect(f.ready).toBe(true); expect(f.chance).toBeGreaterThan(forecast({}, "2026-11-30", "2026-11-30", 3).chance); });
});
describe("reading words", () => {
  const UNSEEN: [string, string][] = [["aaj bohot thakk gya", "tired"], ["raat bhar jaga tha so sleepy", "tired"], ["i slept so late", "tired"], ["thakaan ho rahi", "tired"], ["exams chal rahe hai", "time"], ["bahut busy hu aaj", "time"], ["assignment pending hai", "time"], ["tym nhi h", "time"], ["barish bahut tez hai", "weather"], ["bahut thandi hai subah", "weather"], ["its too hot outside", "weather"], ["mausam thik nahi", "weather"], ["mood off hai", "mood"], ["bilkul man nahi", "mood"], ["motivation nahi aa raha", "mood"], ["new series aayi hai netflix pe", "mood"], ["kal pakka karunga", "tomorrow"], ["monday se pakka", "tomorrow"], ["starting next week", "tomorrow"], ["naye saal se", "tomorrow"], ["abhi lunch kiya", "food"], ["bahut kha liya", "food"], ["pet bhar gaya", "food"], ["ate too much pizza", "food"], ["gym bahut dur hai", "place"], ["room me space nahi", "place"], ["juta nahi hai", "place"], ["gym is shut", "place"], ["akele nahi jaunga", "alone"], ["mujhe sharam aati", "alone"], ["people stare at me", "alone"], ["mera dost cancel kar gaya", "alone"]];
  it("understands new Hinglish reasons", () => { const read = trainReader(EXAMPLES), ok = UNSEEN.filter(([t, k]) => read(t).kind === k).length; console.log(`reasons understood: ${ok}/${UNSEEN.length}`); expect(ok).toBeGreaterThanOrEqual(26); });
  it("health always means rest", () => { for (const t of ["bukhar hai", "knee pain", "tabiyat kharab hai", "feeling dizzy and tired"]) expect(readExcuse(t).kind).toBe("rest"); });
  it("reads food", () => expect(readFood("2 roti, daal aur bhindi")).toEqual(["roti", "dal", "green"]));
});
