// "Chal?" The card that suggests a plan, collects answers, and checks that you really met.
import { useEffect, useMemo, useState } from "react";
import { ACTS, ACT_IDS, band, canArrive, freeNow, isOver, met, pickAct, record, slots, type Act, type Meet, type Slot } from "../../shared/meet";
import { dayKey, type Toli } from "../../shared/toli";
import { cheer, pop, wakeSound } from "../core/feedback";
import { act, invite, useNet } from "../core/net";
import { DAYS } from "../core/predict";
import { useStore } from "../core/store";
import { ActPic, Face } from "../art/Ground";
import { Icon, Sheet, type P } from "./parts";

export const clock = (at: number) => new Date(at).toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit", hour12: true });
export const dayWord = (at: number, now = Date.now()) => { const n = Math.round((new Date(at).setHours(0, 0, 0, 0) - new Date(now).setHours(0, 0, 0, 0)) / 864e5); return n === 0 ? "Today" : n === 1 ? "Tomorrow" : DAYS[new Date(at).getDay()]; };
const names = (all: string[], l = [...all].sort((x) => (x === "You" ? -1 : 1))) => (l.length < 2 ? l.join("") : l.slice(0, -1).join(", ") + " and " + l[l.length - 1]);
export function useNow(ms = 15_000) { const [n, set] = useState(Date.now()); useEffect(() => { const i = setInterval(() => set(Date.now()), ms); return () => clearInterval(i); }, [ms]); return n; }

// The plan that matters most right now for me.
export function current(t: Toli, me: string, now: number): Meet | undefined {
  const open = t.meets.filter((m) => !isOver(m, now) && !m.out.includes(me) && !(met(m) && m.here.includes(me)) && m.in.length).sort((a, b) => a.at - b.at);
  return open.find((m) => m.in.includes(me)) ?? open[0];
}

// The phone's own calendar gives the reminder, so no notification permission is needed.
function remind(m: Meet) {
  const f = (n: number) => new Date(n).toISOString().replace(/[-:]|\.\d+/g, ""), A = ACTS[m.act], safe = m.place.replace(/([,;\\])/g, "\\$1");
  const ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Dhappa//EN", "BEGIN:VEVENT", `UID:${m.id}@dhappa`, `DTSTAMP:${f(Date.now())}`, `DTSTART:${f(m.at)}`, `DTEND:${f(m.at + A.m * 6e4)}`, `SUMMARY:${A.name} with my toli`, `LOCATION:${safe}`, "BEGIN:VALARM", "TRIGGER:-PT15M", "ACTION:DISPLAY", "DESCRIPTION:Chal!", "END:VALARM", "END:VEVENT", "END:VCALENDAR"].join("\r\n");
  const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([ics], { type: "text/calendar" })); a.download = "dhappa.ics"; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}

export function MeetCard({ t, me, toast }: { t: Toli; me: string; toast: P["toast"] }) {
  const s = useStore(), now = useNow(), m = current(t, me, now), today = dayKey(), done = t.meets.find((x) => x.day === today && met(x) && x.here.includes(me)), [sheet, setSheet] = useState<Slot | "now" | null>(null), pin = useNet((n) => n.pin), [typed, setTyped] = useState("");
  const list = useMemo(() => slots(t, me, now, !!done), [t, me, now, done]), best = list[0], plan = best && pickAct(t, best.free, best.h, best.day), who = (id: string) => (id === me ? "You" : t.members.find((x) => x.id === id)?.name ?? "A friend"), face = (id: string, dim = false) => { const x = t.members.find((y) => y.id === id); return x && <Face key={id} look={x.look} size={38} dim={dim} />; };
  const share = async (x: Meet) => { if (s.sample) return toast("In your own toli this opens WhatsApp"); const r = await invite(t.code, s.name, `Chal? ${ACTS[x.act].name}, ${dayWord(x.at).toLowerCase()} ${clock(x.at)}, ${x.place}.`); if (r) toast(r); };

  if (m) {
    const A = ACTS[m.act], mine = m.in.includes(me), time = canArrive(m, now), here = m.here.includes(me), wait = t.members.filter((x) => !m.in.includes(x.id) && !m.out.includes(x.id)), mins = Math.max(0, Math.round((m.at - now) / 6e4));
    return <section className={"meet" + (mine ? " set" : "")}><div className="row between"><span className="tag">{mine ? (time ? "It's time" : "It's on") : `${who(m.by)} says chal`}</span>{mine && !time && <b className="sm">{mins < 60 ? `in ${mins} min` : mins < 1440 ? `in ${Math.floor(mins / 60)} h ${mins % 60} min` : dayWord(m.at, now)}</b>}</div>
      <div className="row plan"><div className="grow"><p className="big">{clock(m.at)}</p><h2>{A.name}</h2><p className="sm">{dayWord(m.at, now)}, {A.m} min. {m.place}</p></div><ActPic act={m.act} size={92} /></div>
      <div className="row faces">{m.in.map((id) => face(id))}{wait.map((x) => face(x.id, true))}<p className="sm grow"><b>{names(m.in.map(who))}</b> {m.in.length === 1 && mine ? "so far" : "in"}{wait.length ? `. Waiting for ${wait.length}` : ""}</p></div>
      {!mine ? <div className="row"><button className="btn" onClick={() => { wakeSound(); cheer(); act({ type: "answer", meet: m.id, yes: true }); }}>Chal, I'm in</button><button className="btn ghost slim" onClick={() => { act({ type: "answer", meet: m.id, yes: false }); toast("Okay. Here's the next time that works."); }}>Can't</button></div>
        : !time ? <><div className="row"><button className="btn ghost" onClick={() => share(m)}><Icon n="share" />WhatsApp</button><button className="btn ghost" onClick={() => remind(m)}><Icon n="bell" />Remind me</button></div><p className="sm"><b>Next:</b> when you reach, open Dhappa and tap "I'm here".</p><div className="row between"><span /><button className="text" onClick={() => act({ type: "answer", meet: m.id, yes: false })}>I can't make it</button></div></>
          : here ? <div className="pinbox"><p>Show this number to your friends</p><b className="pin">{pin?.meet === m.id ? pin.n : "···"}</b><p className="sm">{pin?.meet === m.id ? "When one of them types it, it counts for both of you." : ""}{pin?.meet !== m.id && <button className="text" onClick={() => act({ type: "here", meet: m.id })}>Show it again</button>}</p></div>
            : m.here.length ? <form className="pinbox" onSubmit={(e) => { e.preventDefault(); wakeSound(); act({ type: "here", meet: m.id, pin: +typed }); setTyped(""); }}><p><b>{names(m.here.map(who))}</b> {m.here.length > 1 ? "are" : "is"} there. Type the number on their phone.</p><div className="row"><input className="mini pin" inputMode="numeric" maxLength={3} value={typed} aria-label="Number on your friend's phone" placeholder="000" onChange={(e) => setTyped(e.target.value.replace(/\D/g, ""))} /><button className="btn slim" disabled={typed.length < 3}>We met</button></div></form>
              : <button className="btn" onClick={() => { wakeSound(); act({ type: "here", meet: m.id }); }}><Icon n="check" />I'm here</button>}
    </section>;
  }
  if (t.members.length < 2) return null; // FirstSteps shows the invite
  if (!best || !plan) return <section className="meet"><h2>No common free hour this week</h2><p className="sm">{"Someone's week is too full. Check your free time in Me, or go right now."}</p><button className="btn" onClick={() => setSheet("now")}>Chal, right now</button>{sheet && <Ask t={t} me={me} list={list} first={sheet} onClose={() => setSheet(null)} toast={toast} />}</section>;
  const A = ACTS[plan.act], friends = best.free.filter((x) => x !== me), r = record(t, null, band(best.h), now);
  return <section className="meet"><div className="row between"><span className="tag">{done ? "Next one" : best.free.length === t.members.length ? (t.members.length === 2 ? "Both free" : `All ${best.free.length} free`) : `${best.free.length} of ${t.members.length} free`}</span><b className="sm">{dayWord(best.at, now)}</b></div>
    <div className="row plan"><div className="grow"><p className="big">{clock(best.at)}</p><h2>{A.name}</h2><p className="sm">{A.line}</p></div><ActPic act={plan.act} size={92} /></div>
    <div className="row faces">{best.free.map((id) => face(id))}<p className="sm grow"><b>{names(friends.map(who))}</b> {friends.length > 1 ? "are" : "is"} free too</p></div>
    <button className="btn" onClick={() => { wakeSound(); cheer(); act({ type: "meet", at: best.at, act: plan.act, place: A.place, day: best.day }); }}><Icon n="toli" />Ask my friends</button>
    <div className="row"><button className="btn ghost" onClick={() => setSheet(best)}>Change it</button><button className="btn ghost" onClick={() => setSheet("now")}>Go right now</button></div>
    <details className="why sm"><summary>Why this time?</summary>{r.asked > 1 ? `Your ${band(best.h)} plans happened ${r.came} of ${r.asked} times. ` : "It's the soonest time that suits most of you. "}{plan.easyFor ? `Kept easy because ${plan.easyFor === me ? "you're" : who(plan.easyFor) + " is"} ${plan.back ? "coming back after a break" : "just starting"}.` : ""}</details>
    {sheet && <Ask t={t} me={me} list={list} first={sheet} onClose={() => setSheet(null)} toast={toast} />}</section>;
}

function Ask({ t, me, list, first, onClose, toast }: { t: Toli; me: string; list: Slot[]; first: Slot | "now"; onClose: () => void; toast: P["toast"] }) {
  const now = Date.now(), d = new Date(), nowSlot: Slot = { at: now, h: d.getHours(), wd: d.getDay(), day: dayKey(), free: [me, ...freeNow(t, now).filter((x) => x.id !== me).map((x) => x.id)], score: 0 };
  const [pick, setPick] = useState<Slot>(first === "now" ? nowSlot : first), [a, setA] = useState<Act>(() => pickAct(t, pick.free.length > 1 ? pick.free : t.members.map((m) => m.id), pick.h, pick.day).act), [place, setPlace] = useState(""), isNow = Math.abs(pick.at - now) < 6e4;
  const times = [...list.slice(0, 5)].sort((x, y) => x.at - y.at);
  return <Sheet title="Change the plan" onClose={onClose}><h3>When</h3><div className="chips"><button className="chip" aria-pressed={isNow} onClick={() => setPick(nowSlot)}>Right now</button>{times.map((x) => <button key={x.at} className="chip" aria-pressed={x.at === pick.at} onClick={() => { pop(4); setPick(x); }}>{dayWord(x.at)} {clock(x.at)}</button>)}</div><p className="mut sm">{pick.free.length > 1 ? `${pick.free.length} of ${t.members.length} are free then.` : "The others are marked busy, but you can still ask."}</p>
    <h3>What</h3><div className="acts">{ACT_IDS.map((x) => <button key={x} aria-pressed={x === a} onClick={() => { pop(6); setA(x); }}><ActPic act={x} size={40} />{ACTS[x].name}</button>)}</div><p className="mut sm">{ACTS[a].line} About {ACTS[a].m} minutes.</p>
    <h3>Where</h3><input className="mini" value={place} maxLength={24} placeholder={ACTS[a].place} aria-label="Meeting place" onChange={(e) => setPlace(e.target.value)} />
    <button className="btn" onClick={() => { wakeSound(); cheer(); act({ type: "meet", at: isNow ? Date.now() : pick.at, act: a, place: place.trim() || ACTS[a].place, day: pick.day }); toast(isNow ? "Asked. Tell them on WhatsApp too." : "Asked your toli"); onClose(); }}>Ask my friends</button></Sheet>;
}

// Every time you really met. This is what grows over the months.
export function Album({ t, me }: { t: Toli; me: string }) {
  const list = t.meets.filter(met).sort((a, b) => b.at - a.at); if (!list.length) return null;
  return <section className="card"><div className="row between"><h2>You really met</h2><b>{list.length} time{list.length > 1 ? "s" : ""}</b></div><div className="album">{list.slice(0, 9).map((m) => <figure key={m.id}><ActPic act={m.act} size={46} /><figcaption><b>{new Date(m.at).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}</b><span className="mini-faces">{[...m.here].sort((x) => (x === me ? -1 : 1)).slice(0, 4).map((id) => { const p = t.members.find((x) => x.id === id); return p && <Face key={id} look={p.look} size={22} />; })}</span></figcaption></figure>)}</div></section>;
}
