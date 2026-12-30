import { useState } from "react";
import { DHAPPAS, MAX_MEMBERS, addDays, canDhappa, dayKey, missed, type Member, type Note } from "../../shared/toli";
import { cheer, pop, wakeSound } from "../core/feedback";
import { act, createToli, invite, joinToli, leaveToli, useNet } from "../core/net";
import { room, useStore } from "../core/store";
import { Mover, Person } from "../art/Person";
import { ACTS, slots, together } from "../../shared/meet";
import { DAYS } from "../core/predict";
import { Face, Ground } from "../art/Ground";
import { BahanaCard } from "./Bahana";
import { Tip } from "./Help";
import { Album, clock } from "./Meet";
import { Crowd } from "./Today";
import { WeekMap } from "./Week";
import { Icon, Sheet, type P } from "./parts";

export function Toli({ go, toast }: P) {
  const s = useStore(), t = room(s), live = useNet((n) => n.live) || s.sample, today = dayKey(), [pick, setPick] = useState<Member | null>(null); if (!t) return <Start toast={toast} go={go} />;
  const me = s.toli!.id, name = (id?: string) => (id === me ? "You" : t.members.find((m) => m.id === id)?.name ?? "A friend"), backs = t.feed.filter((n) => n.kind === "back"), helped = backs.filter((n) => n.to).length;
  const share = async () => { if (s.sample) return toast("This is a sample toli. Clear it in Me to make yours."); const m = await invite(t.code, s.name); if (m) toast(m); };
  const top = (g: "chidiya" | "statue") => [...t.members].filter((m) => m.best[g]).sort((a, b) => b.best[g]! - a.best[g]!)[0];
  const best = slots(t, me, Date.now())[0], rows = [...t.members].sort((a, b) => missed(b.days, b.joined, today) - missed(a.days, a.joined, today));
  return <main className="page"><Ground height={250} help stall={false} title={<><h1>{t.name}</h1><span className={"live" + (live ? " on" : "")}>{live ? (s.sample ? "Sample" : "Live") : "Offline"}</span></>}><Crowd members={t.members} me={me} /></Ground>
    <Tip id="toli">See who has gone quiet and tap Dhappa to call them back.</Tip>
    <section className="card list"><h2>Your friends</h2>{rows.map((m) => {
      const gone = missed(m.days, m.joined, today), d = m.days[today], can = canDhappa(t, me, m.id, today);
      return <div className="row member" key={m.id}><Face look={m.look} size={46} dim={gone > 1} /><div className="grow"><b>{m.id === me ? `${m.name} (you)` : m.name}</b><div className="dots7" role="img" aria-label={`Last 7 days: moved on ${Array.from({ length: 7 }, (_, i) => m.days[addDays(today, i - 6)]).filter(Boolean).length}`}>{Array.from({ length: 7 }, (_, i) => { const x = addDays(today, i - 6); return <i key={x} className={m.days[x]?.how ?? (x < m.joined ? "none" : "")} />; })}</div></div>
        {m.id === me || !can ? <small className="mut">{d ? (d.how === "rest" ? "Resting" : d.how === "back" ? "Came back" : d.how === "t" ? "Together" : "Moved") : m.id !== me && !can ? "Tagged" : gone ? `${gone} day${gone > 1 ? "s" : ""} quiet` : "Not yet"}</small> : <button className={"pill" + (gone ? "" : " soft")} onClick={() => setPick(m)}>{gone > 1 ? `${gone} days. Dhappa!` : "Dhappa"}</button>}</div>; })}</section>
    {t.members.length < MAX_MEMBERS && <button className="btn" onClick={share}><Icon n="share" />Add a friend</button>}
    <BahanaCard t={t} me={me} toast={toast} />
    <section className="card"><div className="row between"><h2>When you're all free</h2>{best && <b className="sm">Best: {DAYS[best.wd].slice(0, 3)} {clock(best.at)}</b>}</div><WeekMap t={t} best={best} /></section>
    <Album t={t} me={me} />
    <details className="card more"><summary>Scores and what happened</summary>
    <div className="twos"><div className="card c1"><b className="num">{together(t).length}</b><p className="sm">times you met in 4 weeks</p></div><div className="card c2"><b className="num">{backs.length}</b><p className="sm">comebacks{helped ? `, ${helped} after a dhappa` : " lately"}</p></div></div>
    {(top("chidiya") || top("statue")) && <button className="card tap" onClick={() => go({ to: "play" })}><div className="row between"><h2>Toli best</h2><Icon n="right" /></div>{(["chidiya", "statue"] as const).map((g) => top(g) && <p className="row between" key={g}><span className="mut">{g === "chidiya" ? "Chidiya Ud" : "Statue"}</span><b>{name(top(g).id)}, {top(g).best[g]}</b></p>)}</button>}
    <section className="card list"><h2>What happened</h2>{t.feed.slice(0, 12).map((n) => <Line key={n.id} n={n} name={name} me={me} plan={(id) => { const m = t.meets.find((x) => x.id === id); return m ? ACTS[m.act].name.toLowerCase() : ""; }} />)}</section>
    </details>
    {!s.sample && <p className="mut sm center">Code: <b>{t.code}</b>. Friends see your name, look, free hours, days moved and game scores. They never see your food, or a bahana you haven't shared.<br /><button className="text" onClick={() => { if (confirm(`Leave ${t.name}? Your data is removed from the server.`)) { leaveToli(); toast("You left the toli"); } }}>Leave this toli</button></p>}
    {pick && <Dhappa to={pick} onClose={() => setPick(null)} toast={toast} />}</main>;
}

function Line({ n, name, me, plan }: { plan: (id: string) => string; n: Note; name: (id?: string) => string; me: string }) {
  const who = name(n.by), text = n.kind === "back" ? <><b>{who} came back</b> after {n.n} day{n.n === 1 ? "" : "s"}{n.to ? `, thanks to ${n.to === me ? "you" : name(n.to)}` : ""}</> : n.kind === "planb" ? <><b>{who}</b> had a bad day and used a Plan B</> : n.kind === "dhappa" ? <><b>{who}</b> to <b>{n.to === me ? "you" : name(n.to)}</b>: {DHAPPAS[n.n ?? 0]}</> : n.kind === "join" ? <><b>{who}</b> joined</> : n.kind === "meet" ? <><b>{who}</b> said chal{n.to && plan(n.to) ? `: ${plan(n.to)}` : ""}</> : n.kind === "bahana" ? <><b>{who}</b> shared a bahana</> : n.kind === "met" ? <><b>You all met</b>{n.to && plan(n.to) ? ` for ${plan(n.to)}` : ""}</> : <><b>{who}</b> moved</>;
  const mine = n.claps.includes(me);
  return <div className={"row line"}><p className="grow">{text}<br /><small className="mut">{n.day === dayKey() ? new Date(n.at).toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" }) : new Date(n.day).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}</small></p>{n.kind !== "dhappa" && (n.by !== me || n.claps.length > 0) && <button className="clap" aria-pressed={mine} disabled={n.by === me} aria-label={`Clap for ${who}`} onClick={() => { pop(8); act({ type: "clap", note: n.id }); }}><Icon n="clap" />{n.claps.length || ""}</button>}</div>;
}

export function Dhappa({ to, onClose, toast }: { to: Member; onClose: () => void; toast: P["toast"] }) {
  const s = useStore(), gone = missed(to.days, to.joined, dayKey()), [sent, setSent] = useState(-1);
  const send = (i: number) => { wakeSound(); cheer(); act({ type: "dhappa", to: to.id, text: i }); setSent(i); if (s.sample) toast(`Sample: wait a few seconds for ${to.name}`); };
  return <Sheet title={sent < 0 ? `Dhappa for ${to.name}` : `${to.name} got your dhappa`} onClose={onClose}><div className="duo"><Mover move="punch" secs={1.3} look={s.look} size={120} /><Person move={gone > 1 ? "hold" : "press"} p={0} look={to.look} size={120} /></div>
    {sent < 0 ? <><p className="mut">{gone ? `Quiet for ${gone} day${gone > 1 ? "s" : ""}. If they come back, you both hop.` : "A friendly tap. One per day."}</p>{DHAPPAS.map((d, i) => <button key={d} className="btn ghost" onClick={() => send(i)}>{d}</button>)}</>
      : <><p className="mut">They'll see it when they open Dhappa. To reach them now, send it on WhatsApp too.</p><button className="btn" onClick={async () => { if (s.sample) return toast("A real friend would get your message now"); const m = await invite(s.toli!.code, s.name, `Dhappa! ${DHAPPAS[sent]}`); if (m) toast(m); onClose(); }}><Icon n="share" />Send on WhatsApp</button><button className="btn ghost" onClick={onClose}>Done</button></>}</Sheet>;
}

function Start({ toast, go }: P) {
  const s = useStore(), [name, setName] = useState(""), [code, setCode] = useState(""), [busy, setBusy] = useState(false);
  const run = async (f: () => Promise<void>) => { if (busy) return; setBusy(true); wakeSound(); try { await f(); cheer(); go({ to: "today" }); toast("Your group is ready"); } catch (e) { toast((e as Error).message); } setBusy(false); };
  return <main className="page"><Ground height={280} help title={<><h1>Make your group</h1><p>We call it a toli.</p></>}><div className="crowd"><Mover move="jack" secs={1.6} look={s.look} size={120} /><Mover move="punch" secs={1.4} look={{ skin: 1, hair: 2, tee: 1, extra: 0 }} size={120} /><Mover move="knee" secs={1.7} look={{ skin: 3, hair: 1, tee: 2, extra: 0 }} size={120} /></div></Ground>
    <section className="card"><h2>Start a new group</h2><p className="mut sm">Give it any name. Next, you'll add friends.</p><div className="row"><input className="mini" value={name} maxLength={24} placeholder="Hostel Block 4" aria-label="Toli name" onChange={(e) => setName(e.target.value)} /><button className="pill" onClick={() => run(() => createToli(name))}>{busy ? "Wait" : "Create"}</button></div></section>
    <section className="card"><h2>A friend already has one?</h2><p className="mut sm">Open the link they sent, or type their 6-letter code.</p><div className="row"><input className="mini" value={code} maxLength={6} placeholder="6 letters" aria-label="Toli code" autoCapitalize="characters" onChange={(e) => setCode(e.target.value.toUpperCase().replace(/[^A-Z2-9]/g, ""))} /><button className="pill" onClick={() => (code.length === 6 ? run(() => joinToli(code)) : toast("The code has 6 letters"))}>Join</button></div></section></main>;
}
