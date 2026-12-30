// Free time: the editor for your own week, and two pictures of when everyone is free.
import { useRef, useState } from "react";
import { COLLEGE, FIRST, HOURS, busy, span, type Slot } from "../../shared/meet";
import type { Toli } from "../../shared/toli";
import { pop } from "../core/feedback";
import { DAYS } from "../core/predict";
import { useStore } from "../core/store";
import { ACTS, ACT_IDS } from "../../shared/meet";
import { ActPic, Face } from "../art/Ground";
import { Icon, type P } from "./parts";

export const hour = (h: number) => `${h % 12 || 12} ${h < 12 ? "am" : "pm"}`;
const list = Array.from({ length: HOURS }, (_, i) => FIRST + i), ORDER = [1, 2, 3, 4, 5, 6, 0];
const PRESETS: [string, number[]][] = [["College 9-4", COLLEGE], ["Job 10-7", [0, ...Array<number>(5).fill(span(10, 19)), 0]], ["Free", Array<number>(7).fill(0)]];

// Tap or drag over the hours when you're busy.
export function WeekEditor() {
  const { week, set } = useStore(), paint = useRef<number | null>(null);
  const put = (el: Element | null) => { const c = (el as HTMLElement | null)?.closest<HTMLElement>("[data-h]"); if (!c || paint.current === null) return; const d = +c.dataset.d!, h = +c.dataset.h!, now = useStore.getState().week; if (busy(now, d, h) === paint.current) return; pop(3); set({ week: now.map((n, i) => (i === d ? n ^ (1 << (h - FIRST)) : n)) }); };
  return <div className="stack"><div className="chips">{PRESETS.map(([n, w]) => <button key={n} className="chip" aria-pressed={w.join() === week.join()} onClick={() => set({ week: w })}>{n}</button>)}</div>
    <div className="weekgrid" onPointerDown={(e) => { const c = (e.target as HTMLElement).closest<HTMLElement>("[data-h]"); if (!c) return; paint.current = busy(week, +c.dataset.d!, +c.dataset.h!) ? 0 : 1; put(c); }} onPointerMove={(e) => put(document.elementFromPoint(e.clientX, e.clientY))} onPointerUp={() => (paint.current = null)} onPointerCancel={() => (paint.current = null)} onPointerLeave={() => (paint.current = null)}>
      <span />{ORDER.map((d) => <b key={d}>{DAYS[d].slice(0, 1)}</b>)}
      {list.map((h) => [<small key={h}>{h % 2 ? "" : hour(h)}</small>, ...ORDER.map((d) => <button key={d + "-" + h} data-d={d} data-h={h} aria-label={`${DAYS[d]} ${hour(h)}`} aria-pressed={!!busy(week, d, h)} onKeyDown={(e) => { if (e.key === " " || e.key === "Enter") { e.preventDefault(); paint.current = busy(week, d, h) ? 0 : 1; put(e.currentTarget); paint.current = null; } }} />)])}</div>
    <div className="legend"><span><i className="off" />Busy</span><span><i className="a" />Free</span><small className="mut">Friends see free or busy, never why.</small></div></div>;
}

// The quick way: three common weeks, or your exact hours.
export function WeekChoice() {
  const { week, set } = useStore(), [open, setOpen] = useState(false), WORDS = [["I go to college", "Busy 9 am to 4 pm, Monday to Friday"], ["I have a job", "Busy 10 am to 7 pm, Monday to Friday"], ["I'm mostly free", "Any time from 6 am to 10 pm"]];
  return <><div className="choices">{PRESETS.map(([, w], i) => <button key={i} aria-pressed={w.join() === week.join()} onClick={() => { pop(5); set({ week: w }); }}><b>{WORDS[i][0]}</b><small>{WORDS[i][1]}</small></button>)}</div>{open ? <section className="card"><WeekEditor /></section> : <button className="text" onClick={() => setOpen(true)}>Set my exact hours</button>}</>;
}

// Today, one row per friend. The shared hour stands out.
export function DayStrip({ t, me, slot, day }: { t: Toli; me: string; slot?: { at: number }; day: Date }) {
  const wd = day.getDay(), nowH = day.toDateString() === new Date().toDateString() ? new Date().getHours() : 0, pick = slot && new Date(slot.at).toDateString() === day.toDateString() ? new Date(slot.at).getHours() : -1;
  return <div className="strip" role="img" aria-label={`Who is free on ${DAYS[wd]}`}>{t.members.slice(0, 8).map((m) => <div key={m.id}><Face look={m.look} size={30} /><b>{m.id === me ? "You" : m.name}</b><p>{list.map((h) => <i key={h} className={(busy(m.week, wd, h) ? "" : "free") + (h < nowH ? " past" : "") + (h === pick ? " pick" : "")} />)}</p></div>)}
    <div className="scale"><span /><b /><p>{["6 am", "10", "2 pm", "6", "10"].map((x) => <small key={x}>{x}</small>)}</p></div></div>;
}

// The whole week at once: the stronger the colour, the more of you are free.
export function WeekMap({ t, best }: { t: Toli; best?: Slot }) {
  return <div className="map" role="img" aria-label="How many of you are free, hour by hour">{ORDER.map((d) => <div key={d}><b>{DAYS[d].slice(0, 3)}</b><p>{list.map((h) => { const n = t.members.filter((m) => !busy(m.week, d, h)).length, all = t.members.length; return <i key={h} className={n < 2 ? "" : n === all ? "all" : n / all > .6 ? "most" : "some"}>{best && best.wd === d && best.h === h ? <u /> : null}</i>; })}</p></div>)}
    <div className="scale"><b /><p>{["6 am", "10", "2 pm", "6", "10"].map((x) => <small key={x}>{x}</small>)}</p></div>
    <div className="legend"><span><i className="all" />Everyone</span><span><i className="most" />Most</span><span><i className="some" />At least two</span></div></div>;
}

export function Likes({ big }: { big?: boolean }) { const { likes, set } = useStore(); return <div className={"acts" + (big ? " two" : "")}>{ACT_IDS.map((a) => <button key={a} aria-pressed={likes.includes(a)} onClick={() => { pop(5); set({ likes: likes.includes(a) ? likes.filter((x) => x !== a) : [...likes, a] }); }}><ActPic act={a} size={big ? 58 : 40} />{ACTS[a].name}</button>)}</div>; }
export function WeekPage({ go }: P) {
  return <main className="page plain"><div className="row"><button className="round" onClick={() => go({ to: "back" })} aria-label="Back"><Icon n="back" /></button><h1 className="tight">My week</h1></div><section className="card"><h2>Tap the hours when you're busy</h2><p className="mut sm">Red is busy, green is free. Slide your finger to mark many.</p><WeekEditor /></section><section className="card"><h2>What I'd say yes to</h2><Likes /></section><div className="foot"><button className="btn" onClick={() => go({ to: "back" })}>Save</button></div></main>;
}
