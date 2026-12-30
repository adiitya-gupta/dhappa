import { useMemo, useState } from "react";
import { addDays, dayKey } from "../../shared/toli";
import { wipe } from "../core/net";
import { WHENS, type When } from "../core/plans";
import { DAYS, breaks, week } from "../core/predict";
import { hops, laps, useStore } from "../core/store";
import { Court } from "../art/Court";
import { Mover } from "../art/Person";
import { HOURS } from "../../shared/meet";
import { Ground } from "../art/Ground";
import { InstallButton } from "./Install";
import { Icon, LookEditor, Pick, Sheet, type P } from "./parts";

export function Me({ go, toast }: P) {
  const s = useStore(), [edit, setEdit] = useState(false), today = dayKey(), h = hops(s), b = breaks(s.days, s.joined), half = Math.floor(b.length / 2), avg = (l: number[]) => l.reduce((x, y) => x + y, 0) / l.length, old = avg(b.slice(0, half)), now = avg(b.slice(half)), quick = b.filter((n) => n <= 2).length, r1 = (n: number) => Math.round(n * 10) / 10;
  const risk = useMemo(() => week(s.days, s.joined, today, s.hardDay), [s.days, s.joined, s.hardDay, today]), worst = risk.indexOf(Math.max(...risk)), n = Object.keys(s.days).length, why = Object.values(s.skips).reduce<Partial<Record<When, number>>>((a, k) => ({ ...a, [k]: (a[k] ?? 0) + 1 }), {}), topWhy = (Object.keys(why) as When[]).sort((x, y) => why[y]! - why[x]!)[0];
  const friends = Object.values(s.days).filter((d) => d.how === "t").length, free = s.week.reduce((x, w) => { for (let i = 0; i < HOURS; i++) x += (w >> i) & 1 ? 0 : 1; return x; }, 0);
  return <main className="page">
    <Ground height={268} help title={<><h1>{s.name}</h1><p>{n} day{n === 1 ? "" : "s"} you showed up{friends ? `, ${friends} with friends` : ""}</p></>}><div className="crowd mine"><button className="pill" onClick={() => setEdit(true)}>Edit my look</button><Mover move="side" secs={3.6} look={s.look} size={140} /></div></Ground>
    <button className="card tap row" onClick={() => go({ to: "week" })}><span className="art"><Icon n="cal" /></span><span className="grow"><b>My free time</b><br /><small className="mut">{free} free hours a week. Tap to change</small></span><Icon n="right" /></button>
    <button className="card tap row" onClick={() => go({ to: "plans" })}><span className="art"><Icon n="swap" /></span><span className="grow"><b>My Plan B</b><br /><small className="mut">A tiny option for bad days</small></span><Icon n="right" /></button>
    <button className="card tap row" onClick={() => go({ to: "eat" })}><span className="art"><Icon n="bowl" /></span><span className="grow"><b>Food tips</b><br /><small className="mut">Tap your thali, get one easy tip</small></span><Icon n="right" /></button>
    <button className="card tap row" onClick={() => go({ to: "moves" })}><span className="art"><Icon n="me" /></span><span className="grow"><b>Learn 12 simple moves</b><br /><small className="mut">Each one has an easier version</small></span><Icon n="right" /></button>
    <InstallButton card />
    <h2 className="sec">My progress</h2>
    <section className="card"><h2>How fast you come back</h2>{b.length >= 4 ? <><div className="backs" role="img" aria-label={`Days missed in each break: ${b.join(", ")}`}>{b.slice(-10).map((x, i) => <span key={i}><b>{x}</b><i style={{ height: 8 + (x / Math.max(...b)) * 64 }} /></span>)}</div><p><b>{now < old ? `From ${r1(old)} days to ${r1(now)}.` : `About ${r1(now)} days.`}</b> <span className="mut">{quick} of your {b.length} breaks ended within 2 days.</span></p></> : <p className="mut sm">{b.length ? `You've come back ${b.length} time${b.length > 1 ? "s" : ""}. After 4, I'll show if you're getting faster.` : "Everyone misses days. What changes your fitness is how soon you return, so that's what I measure."}</p>}</section>
    <section className="card"><h2>Last 4 weeks</h2><div className="days">{Array.from({ length: 28 }, (_, i) => addDays(today, i - 27)).map((d) => <span key={d} className={s.days[d]?.how ?? ""}>{+d.slice(8)}</span>)}</div><div className="legend"><span><i className="a" />Moved</span><span><i className="t" />Together</span><span><i className="b" />Plan B</span><span><i className="back" />Came back</span><span><i className="rest" />Rest</span></div></section>
    <details className="card more"><summary>Hops and risky days</summary>
    <section className="poster court-box" style={{ background: "var(--ground)" }}><Court hops={h} look={s.look} /><p className="sm">{h} hops, {laps(h)} court{laps(h) === 1 ? "" : "s"} finished. Moved 1, together 2, Plan B 2, came back 3.</p></section>
    <section className="card"><h2>Days you're likely to skip</h2><div className="risks">{risk.map((p, i) => <span key={i} className={i === worst ? "peak" : ""}><small>{Math.round(p * 100)}</small><i style={{ height: p * 76 }} /><b>{DAYS[i][0]}</b></span>)}</div><p className="mut sm">Chance in %, learned on this phone from your own days. {n < 10 ? "It gets better after about 10 days." : `${DAYS[worst]} is your tricky one.`}{topWhy ? ` Your usual reason: ${WHENS[topWhy].chip.toLowerCase()}.` : ""}</p></section>
    </details>
    <section className="card stack"><h2>Settings</h2><Pick label="Colours" value={s.theme} onPick={(theme) => s.set({ theme })} options={[["bright", "Bright"], ["night", "Night lime"]]} /><Pick label="Sound and voice" value={s.sound ? 1 : 0} onPick={(v) => s.set({ sound: !!v, voice: !!v })} options={[[1, "On"], [0, "Off"]]} />
      <p className="mut sm">General fitness tips, not medical advice. Food and predictions never leave this phone. Friends see a bahana only if you share it.</p><button className="text" onClick={() => { if (confirm(s.sample ? "Clear the sample and start as yourself?" : "Delete everything, and leave your toli?")) wipe(); }}>{s.sample ? "Clear sample and start fresh" : "Delete my data"}</button></section>
    {edit && <Sheet title="Your look" onClose={() => { setEdit(false); toast("Looking good"); }}><div className="poster you" style={{ background: "var(--c-sky)" }}><Mover move="jack" secs={1.8} look={s.look} size={160} /></div><LookEditor /></Sheet>}</main>;
}
