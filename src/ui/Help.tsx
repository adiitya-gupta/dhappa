// Everything that explains the app: first steps, one hint per tab, the sample guide, and "How it works".
import { create } from "zustand";
import { met } from "../../shared/meet";
import type { Toli } from "../../shared/toli";
import { invite, wipe } from "../core/net";
import { sampleJump, useStore } from "../core/store";
import { ActPic } from "../art/Ground";
import { clock, current } from "./Meet";
import { Icon, Sheet, type Go, type P } from "./parts";

export const useHelp = create<{ open: boolean }>(() => ({ open: false }));
const HOW = [["chai", "Mark when you're busy", "Once. The app then knows when you're free."], ["dance", "Add your friends", "Send a link on WhatsApp. No login."], ["badminton", "Tap \"Ask my friends\"", "Dhappa already picked a time when you're all free."], ["games", "Meet, and type the number", "One phone shows a number, the other types it. Then it counts."]] as const;
const WHERE = [["today", "Today", "Your next plan with friends"], ["toli", "Friends", "Your group, who's quiet, and when you're all free"], ["play", "Games", "Three quick games to play in a room"], ["me", "Me", "Your timetable, progress, food and settings"]] as const;
export function Help({ go }: { go: Go }) {
  const open = useHelp((h) => h.open), close = () => useHelp.setState({ open: false }); if (!open) return null;
  return <Sheet title="How Dhappa works" onClose={close}><ol className="howto">{HOW.map(([a, t, d], i) => <li key={t}><ActPic act={a} size={44} /><p><b>{i + 1}. {t}</b><br /><small className="mut">{d}</small></p></li>)}</ol>
    <h3>Where to find things</h3><div className="where">{WHERE.map(([to, n, d]) => <button key={to} className="row" onClick={() => { close(); go({ to }); }}><span className="art"><Icon n={to} /></span><span className="grow"><b>{n}</b><br /><small className="mut">{d}</small></span><Icon n="right" /></button>)}</div>
    <p className="mut sm"><b>Toli</b> is your group of friends. <b>Dhappa</b> is a friendly tap that says "we miss you".</p><button className="btn" onClick={close}>Got it</button></Sheet>;
}

// One hint per tab, until it is closed.
export function Tip({ id, children }: { id: string; children: string }) {
  const tips = useStore((s) => s.tips), set = useStore((s) => s.set); if (tips.includes(id)) return null;
  return <section className="tip row"><p className="grow">{children}</p><button className="pill" onClick={() => set({ tips: [...tips, id] })}>Got it</button></section>;
}

// The first three steps, with the next one as a button.
export function FirstSteps({ t, go, toast }: { t: Toli | null } & P) {
  const s = useStore(); if (s.sample || (t && t.members.length > 1 && t.meets.length)) return null;
  const at = !t ? 1 : t.members.length < 2 ? 2 : 3, list = ["Mark your busy hours", "Name your group", "Add a friend", "Ask them for a plan"];
  return <section className="meet"><div className="row between"><h2>{at === 3 ? "Last step" : "Get started"}</h2><b className="sm">{at} of 4 done</b></div>
    <ol className="checks">{list.map((x, i) => <li key={x} className={i < at ? "ok" : i === at ? "now" : ""}><i>{i < at ? <Icon n="check" /> : i + 1}</i>{x}</li>)}</ol>
    {at === 1 ? <button className="btn" onClick={() => go({ to: "toli" })}>Name your group</button> : at === 2 ? <><button className="btn" onClick={async () => { const m = await invite(t!.code, s.name); if (m) toast(m); }}><Icon n="share" />Send link on WhatsApp</button><p className="sm">When a friend opens the link, they appear here by themselves.</p></> : <p className="sm"><b>Tap "Ask my friends" below.</b> They'll see it on their phones.</p>}</section>;
}

// Walks a visitor through the sample, one step at a time.
export function SampleGuide({ t, me, now }: { t: Toli; me: string; now: number }) {
  const m = current(t, me, now), did = t.meets.some((x) => met(x) && x.id.length === 8), i = did && !m ? 3 : !m ? 0 : m.at > now + 9e5 ? 1 : 2;
  const text = ["Tap \"Ask my friends\" on the yellow card.", "Your friends are answering. When you're ready, skip ahead to the plan.", "Tap \"I'm here\". Your friends arrive in a few seconds.", "That's the whole idea. Now try it with your real friends."][i];
  return <section className="tip"><div className="row between"><b>{i < 3 ? `Try it: step ${i + 1} of 3` : "You did it"}</b><button className="text sm" onClick={() => { wipe(); }}>Exit sample</button></div><p>{text}</p>{i === 1 && <button className="btn" onClick={() => sampleJump(m!.id)}>Skip to {clock(m!.at)}</button>}{i === 3 && <button className="btn" onClick={() => wipe()}>Start with my friends</button>}</section>;
}
