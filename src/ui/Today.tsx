import { useMemo, useState } from "react";
import { addDays, canDhappa, dayKey, missed, type Member, type What } from "../../shared/toli";
import { pop, wakeSound } from "../core/feedback";
import { STEPS, stepOf } from "../core/plans";
import { forecast } from "../core/predict";
import { room, useStore } from "../core/store";
import { met, slots } from "../../shared/meet";
import { Ground } from "../art/Ground";
import { Mover, Person } from "../art/Person";
import { MeetCard, current, dayWord, useNow } from "./Meet";
import { FirstSteps, SampleGuide } from "./Help";
import { Dhappa } from "./Toli";
import { DayStrip } from "./Week";
import { Pick, Sheet, type P } from "./parts";

export const WHATS: [What, string][] = [["walk", "Walk"], ["sport", "Cricket or any sport"], ["gym", "Gym"], ["dance", "Dance"], ["stairs", "Stairs"], ["cycle", "Cycling"], ["home", "At home"]];

// Your toli, standing on the ground. Quiet friends fade.
export function Crowd({ members, me, onTap, going = [], jump }: { going?: string[]; jump?: boolean; members: Member[]; me: string; onTap?: (m: Member) => void }) {
  const today = dayKey(), show = [...members].sort((a, b) => Number(b.id === me) - Number(a.id === me)).slice(0, 5), size = show.length > 4 ? 84 : show.length > 3 ? 100 : 120;
  return <div className="crowd">{show.map((m) => {
    const d = m.days[today], gone = missed(m.days, m.joined, today), text = d ? (d.how === "rest" ? "Resting" : d.how === "t" ? "Together" : d.how === "back" ? "Came back" : "Moved") : going.includes(m.id) ? "Coming" : gone > 1 ? `${gone} days quiet` : "Not yet";
    return <button key={m.id} className={jump ? "" : d || going.includes(m.id) ? "on" : gone > 1 ? "quiet" : ""} disabled={!onTap || m.id === me} onClick={() => onTap?.(m)}>
      {jump || (d && d.how !== "rest") ? <Mover move={jump || d?.how === "back" || d?.how === "t" ? "jack" : "punch"} secs={1.5} look={m.look} size={size} /> : <Person move={gone > 1 ? "hold" : "press"} p={0} look={m.look} size={size} />}<b>{m.id === me ? "You" : m.name}</b>{!jump && <small>{text}</small>}</button>; })}</div>;
}

export function Today({ go, toast }: P) {
  const s = useStore(), today = dayKey(), done = s.days[today], gone = missed(s.days, s.joined, today), t = room(s), me = s.toli?.id ?? "me", [sheet, setSheet] = useState(false), [pick, setPick] = useState<Member | null>(null), now = useNow(60_000);
  const f = useMemo(() => forecast(s.days, s.joined, today, s.hardDay), [s.days, s.joined, s.hardDay, today]), risky = !done && f.ready && f.chance >= .45, plan = [...s.plans].sort((a, b) => b.used - a.used)[0], small = gone > 1 || !Object.keys(s.days).length ? STEPS[7] : STEPS[5];
  const quiet = t?.members.filter((m) => m.id !== me && canDhappa(t, me, m.id, today) && missed(m.days, m.joined, today) > 1).sort((a, b) => missed(b.days, b.joined, today) - missed(a.days, a.joined, today))[0], tag = done ? undefined : t?.feed.find((n) => n.kind === "dhappa" && n.to === me && n.day >= addDays(today, -1));
  const meet = t && current(t, me, now), slot = t && !meet ? slots(t, me, now, t.meets.some((m) => m.day === today && met(m) && m.here.includes(me)))[0] : undefined, target = meet ?? slot, stripDay = target ? new Date(target.at) : new Date(now);
  const title = done?.how === "t" ? "You all showed up." : done ? (done.how === "rest" ? "Rest well today." : done.how === "back" ? "You came back." : "You moved today.") : meet?.in.includes(me) ? "Kal nahi. Aaj." : gone > 1 ? `Good to see you, ${s.name}.` : `Chal, ${s.name}?`;
  const solo: Member = { id: "me", name: s.name, look: s.look, joined: s.joined, days: s.days, best: {}, helped: 0, week: s.week, likes: s.likes };
  return <main className="page">
    <Ground height={282} help title={<><p className="date">{new Date().toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" })}</p><h1>{title}</h1></>}><Crowd members={t?.members ?? [solo]} me={me} going={meet?.in} onTap={(m) => (t && canDhappa(t, me, m.id, today) ? setPick(m) : toast(m.days[today] ? `${m.name} already moved today` : `You already tagged ${m.name} today`))} /></Ground>
    {tag && <p className="card news"><b>{t!.members.find((m) => m.id === tag.by)?.name} gave you a dhappa.</b> Move today and you both get a hop.</p>}
    {t && s.sample && <SampleGuide t={t} me={me} now={now} />}<FirstSteps t={t} go={go} toast={toast} />
    {t && <MeetCard t={t} me={me} toast={toast} />}
    <section className="card"><div className="row between"><h2>{t ? "Who's free" : "Your free hours"} {dayWord(stripDay.getTime(), now).toLowerCase()}</h2><button className="text sm" onClick={() => go({ to: "week" })}>Edit mine</button></div><p className="mut sm">Green is free.{target ? " Red is the plan." : ""}</p><DayStrip t={t ?? { code: "", name: "", members: [solo], feed: [], meets: [] }} me={me} slot={target} day={stripDay} /></section>
    {!done && <section className="card alone"><div className="row"><Mover move={small.moves![0]} secs={2.4} look={s.look} size={86} /><div className="grow"><h2>{gone > 1 ? `${gone} days off. One minute back.` : "No friends free? Move alone"}</h2><p className="mut sm">{gone ? "Coming back earns 3 hops, the most you can get." : `${small.m} minute${small.m > 1 ? "s" : ""} in your room still counts.`}</p></div></div>
      <button className="btn dark" onClick={() => { wakeSound(); go({ to: "step", step: small, planB: false }); }}>{gone ? "Come back" : "Move"} for {small.m} minute{small.m > 1 ? "s" : ""}</button><div className="row links"><button className="text" onClick={() => setSheet(true)}>I already moved</button><button className="text" onClick={() => go({ to: "notToday" })}>Not today</button></div>
      {risky && <div className="row risk"><b className="num">{Math.round(f.chance * 100)}%</b><p className="grow sm"><b>chance you'll skip today.</b><br /><button className="text" onClick={() => { wakeSound(); plan ? go({ to: "step", step: stepOf(plan.step), planB: true }) : go({ to: "plans" }); }}>{plan ? `Plan B: ${stepOf(plan.step).name.toLowerCase()}` : "Make a Plan B"}</button></p></div>}</section>}
    {quiet && <section className="card row quietcard"><Person move="hold" p={0} look={quiet.look} size={74} /><div className="grow"><b>{quiet.name} has been quiet for {missed(quiet.days, quiet.joined, today)} days</b><p className="mut sm">One tap says you noticed.</p></div><button className="pill" onClick={() => setPick(quiet)}>Dhappa</button></section>}
    {sheet && <Moved onClose={() => setSheet(false)} go={go} />}{pick && <Dhappa to={pick} onClose={() => setPick(null)} toast={toast} />}
  </main>;
}

function Moved({ onClose, go }: { onClose: () => void; go: P["go"] }) {
  const [k, setK] = useState<What>("walk"), [m, setM] = useState(10);
  return <Sheet title="What did you do?" onClose={onClose}><div className="chips">{WHATS.map(([id, n]) => <button key={id} className="chip" aria-pressed={k === id} onClick={() => { pop(4); setK(id); }}>{n}</button>)}</div>
    <Pick label="For about" value={m} onPick={setM} options={[[2, "2 min"], [10, "10 min"], [20, "20 min"], [40, "40+"]]} /><button className="btn" onClick={() => { wakeSound(); go({ to: "win", color: "var(--c-green)", move: { k, m } }); }}>Done</button></Sheet>;
}
