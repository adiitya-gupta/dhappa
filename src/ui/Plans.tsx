import { useState } from "react";
import { readExcuse } from "../core/classify";
import { cheer, pop, wakeSound } from "../core/feedback";
import { FITS, STEPS, WHENS, sentence, stepOf, type Plan, type When } from "../core/plans";
import { room, useStore } from "../core/store";
import { canShare } from "../../shared/bahana";
import { shareBahana } from "./Bahana";
import { dayKey } from "../../shared/toli";
import { Ground } from "../art/Ground";
import { Bunk } from "../art/Bunk";
import { Mover } from "../art/Person";
import { Icon, type P } from "./parts";

const ids = Object.keys(WHENS) as When[];
export function PlanMaker({ onSave, label = "Save my Plan B" }: { onSave: (p: Plan) => void; label?: string }) {
  const [when, setWhen] = useState<When>("time"), [step, setStep] = useState(FITS.time[0]), list = [...FITS[when], ...STEPS.map((s) => s.id).filter((i) => !FITS[when].includes(i))];
  return <><p className="say">{sentence({ when, step })}</p><h2>If this happens</h2><div className="chips">{ids.filter((w) => w !== "other").map((w) => <button key={w} className="chip" aria-pressed={w === when} onClick={() => { pop(2); setWhen(w); setStep(FITS[w][0]); }}>{WHENS[w].chip}</button>)}</div>
    <h2>I'll do this</h2><div className="chips">{list.map((i) => <button key={i} className="chip" aria-pressed={i === step} onClick={() => { pop(5); setStep(i); }}>{stepOf(i).name}</button>)}</div><button className="btn" onClick={() => { wakeSound(); cheer(); onSave({ when, step, used: 0 }); }}>{label}</button></>;
}
export const addPlan = (list: Plan[], p: Plan) => [p, ...list.filter((x) => x.when !== p.when)].slice(0, 6);

export function Plans({ go, toast }: P) {
  const s = useStore();
  return <main className="page plain"><div className="row"><button className="round" onClick={() => go({ to: "today" })} aria-label="Back"><Icon n="back" /></button><h1 className="tight">Your Plan B</h1></div><p className="mut">Bad days will come. Decide now, while it's easy, and there's nothing to think about later.</p>
    {s.plans.map((p) => <section className="card row" key={p.when}><p className="grow"><b>{sentence(p)}</b><br /><small className="mut">{p.used ? `Saved you ${p.used} time${p.used > 1 ? "s" : ""}` : "Not needed yet"}</small></p><button className="round" aria-label={`Remove the plan for ${WHENS[p.when].chip}`} onClick={() => s.set({ plans: s.plans.filter((x) => x !== p) })}><Icon n="x" /></button></section>)}
    <section className="card stack"><PlanMaker onSave={(p) => { s.set({ plans: addPlan(s.plans, p) }); toast("Saved. I'll remind you on that day."); }} label={s.plans.length ? "Add this one" : "Save my Plan B"} /></section></main>;
}

// "Not today": find the reason, offer the plan you already made.
export function NotToday({ go, toast }: P) {
  const s = useStore(), [text, setText] = useState(""), [when, setWhen] = useState<When | "rest" | null>(null), plan = s.plans.find((p) => p.when === when), t = room(s), me = s.toli?.id ?? "me";
  const read = () => { if (!text.trim()) return toast("Write or pick a reason"); const g = readExcuse(text); setWhen(g.kind === "rest" ? "rest" : g.kind === "none" ? "other" : g.kind); };
  const back = <button className="round" onClick={() => (when ? setWhen(null) : go({ to: "today" }))} aria-label="Back"><Icon n="back" /></button>;
  if (when === "rest") return <main className="page plain field-bg" style={{ background: "var(--c-sky)" }}>{back}<div className="mid"><Bunk mood="sleepy" size={150} color="var(--bunk)" /><h1>That's a reason, not an excuse.</h1><p>Rest today. It won't count as a miss, and your toli will see that you're resting. If you don't feel better, please see a doctor.</p></div><div className="foot"><button className="btn" onClick={() => { s.moved("rest", 0); go({ to: "today" }); }}>Rest today</button></div></main>;
  if (when) {
    const list = [...new Set([...(plan ? [plan.step] : []), ...FITS[when], "one"])].slice(0, 3).map(stepOf), start = (i: number) => { wakeSound(); if (plan && !i) s.set({ plans: s.plans.map((p) => (p === plan ? { ...p, used: p.used + 1 } : p)) }); go({ to: "step", step: list[i], planB: true }); };
    return <main className="page plain field-bg" style={{ background: "var(--c-orange)" }}>{back}<h1>{plan ? "You planned for this." : "Then only a tiny one?"}</h1><p>{plan ? sentence(plan) : `When ${WHENS[when].when}, small still counts. A Plan B day earns 2 hops.`}</p>
      <div className="duo big"><Mover move={list[0].moves?.[0] ?? "knee"} secs={1.8} look={s.look} size={190} /><Bunk mood={plan ? "shock" : "sly"} size={100} color="var(--bunk)" /></div>
      <div className="foot"><button className="btn" onClick={() => start(0)}>{list[0].name}, {list[0].m} min</button><div className="row">{list.slice(1).map((x, i) => <button key={x.id} className="btn ghost" onClick={() => start(i + 1)}>{x.name}, {x.m} min</button>)}</div>
        {!plan && when !== "other" && <button className="text" onClick={() => { s.set({ plans: addPlan(s.plans, { when, step: list[0].id, used: 0 }) }); toast("Saved as your Plan B"); }}>Save this as my Plan B</button>}
        {t && text.trim().length > 2 && canShare(t, me, dayKey()) && <button className="btn ghost" onClick={() => shareBahana(text, toast)}><Icon n="laugh" />Share for Bahana of the Week</button>}
        <button className="text" onClick={() => { s.set({ skips: { ...s.skips, [dayKey()]: when } }); toast("Okay. Come back tomorrow, one minute is enough."); go({ to: "today" }); }}>Really can't today</button></div></main>;
  }
  return <main className="page plain"><Ground height={290} stall={false} title={<>{back}<h1 style={{ marginTop: 10 }}>What's in the way?</h1><p>Only you see this, unless you share it.</p></>}><div className="crowd"><Mover move="hinge" secs={4} look={s.look} size={112} /><Bunk mood="sly" size={92} color="#fff" /></div></Ground><textarea className="write" rows={2} maxLength={80} value={text} placeholder="Yaar aaj... (Hinglish works)" aria-label="What is in the way today" onChange={(e) => setText(e.target.value)} /><button className="btn" onClick={read}>Find me a way</button>
    <div className="chips">{ids.map((w) => <button key={w} className="chip" onClick={() => setWhen(w)}>{WHENS[w].chip}</button>)}<button className="chip" onClick={() => setWhen("rest")}>Sick or in pain</button></div></main>;
}
