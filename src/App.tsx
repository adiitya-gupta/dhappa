import { useCallback, useEffect, useRef, useState } from "react";
import { act, joinToli, peek, useNet, watch, type Peek } from "./core/net";
import { useStore } from "./core/store";
import { ACTS, met } from "../shared/meet";
import { dayKey, missed } from "../shared/toli";
import { Eat } from "./ui/Eat";
import { Step, Win } from "./ui/Flow";
import { Game, Moves, PlayTab } from "./ui/Games";
import { Help } from "./ui/Help";
import { Me } from "./ui/Me";
import { Onboard } from "./ui/Onboard";
import { NotToday, Plans } from "./ui/Plans";
import { Today } from "./ui/Today";
import { Toli } from "./ui/Toli";
import { WeekPage } from "./ui/Week";
import { Icon, type Route } from "./ui/parts";

const TABS = [["today", "Today"], ["toli", "Friends"], ["play", "Games"], ["me", "Me"]] as const;
const inviteCode = () => { const c = location.hash.match(/#t=([A-Z2-9]{6})/)?.[1]; if (c) history.replaceState(null, "", location.pathname + location.search); return c ?? ""; };

export function App() {
  const name = useStore((s) => s.name), theme = useStore((s) => s.theme), look = useStore((s) => s.look), week = useStore((s) => s.week), likes = useStore((s) => s.likes), copy = useStore((s) => s.copy), error = useNet((s) => s.error), [code, setCode] = useState(inviteCode), [guest, setGuest] = useState<Peek | null>(null), [route, setRoute] = useState<Route>({ to: "today" }), [msg, setMsg] = useState(""), [ready, setReady] = useState(!!name), timer = useRef(0), box = useRef<HTMLDivElement>(null), home = useRef<Route>({ to: "today" });
  const toast = useCallback((t: string) => { setMsg(t); clearTimeout(timer.current); timer.current = window.setTimeout(() => setMsg(""), 3000); }, []);
  const go = useCallback((r: Route) => {
    if (r.to === "back") r = home.current; if (TABS.some(([t]) => t === r.to)) home.current = r; else history.pushState(1, ""); // the phone's back button returns to the last tab
    if (r.to === "win") { const s = useStore.getState(), gone = missed(s.days, s.joined, dayKey()); r = { ...r, result: { gone, how: s.moved(r.move.k, r.move.m, r.move.planB, r.move.withFriends) } }; } // counted here, once
    setRoute(r); box.current?.scrollTo(0, 0); }, []);
  useEffect(() => { document.documentElement.dataset.theme = new URLSearchParams(location.search).get("theme") === "night" ? "night" : theme; }, [theme]);
  useEffect(() => { const f = () => { setRoute(home.current); box.current?.scrollTo(0, 0); }; addEventListener("popstate", f); return () => removeEventListener("popstate", f); }, []);
  useEffect(() => { if (!name) setReady(false); }, [name]);
  useEffect(() => { watch(); const f = () => { const c = inviteCode(); if (c) setCode(c); }; addEventListener("hashchange", f); return () => removeEventListener("hashchange", f); }, []);
  useEffect(() => { if (code) peek(code).then(setGuest).catch((e: Error) => { toast(e.message); setCode(""); }); }, [code, toast]);
  useEffect(() => { // an invite link: join once we know who you are
    if (!ready || !code || !guest) return; const s = useStore.getState(); setCode(""); if (s.toli?.code === code) return go({ to: "toli" });
    if (s.toli && !s.sample && !confirm(`Leave your toli and join ${guest.name}?`)) return; if (s.toli && !s.sample) act({ type: "leave" }); if (s.sample) return toast("Clear the sample in Me first, then open the link again");
    joinToli(code).then(() => { go({ to: "today" }); toast(`You're in ${guest.name}`); }).catch((e: Error) => toast(e.message));
  }, [ready, code, guest, go, toast]);
  useEffect(() => { if (!ready) return; const i = setTimeout(() => act({ type: "sync" }), 400); return () => clearTimeout(i); }, [look, week, likes, ready]);
  useEffect(() => { if (error) { toast(error); useNet.setState({ error: "" }); } }, [error, toast]);
  useEffect(() => { // friends really met: count it once on this phone, and celebrate
    const s = useStore.getState(), m = s.toli && copy?.meets.find((x) => met(x) && x.here.includes(s.toli!.id) && !s.met.includes(x.id)); if (!m) return;
    s.set({ met: [m.id, ...s.met].slice(0, 60) }); const A = ACTS[m.act], names = copy!.members.filter((x) => m.here.includes(x.id) && x.id !== s.toli!.id).map((x) => x.name);
    if (m.day === dayKey()) go({ to: "win", title: "You all showed up.", line: `${names.join(" and ")} came too. That's how "kal se pakka" ends.`, color: "var(--c-green)", move: { k: A.k, m: A.m, withFriends: true } });
  }, [copy, go, toast]);

  const r = route, p = { go, toast }, tab = TABS.some(([t]) => t === r.to);
  const screen = r.to === "today" ? <Today {...p} /> : r.to === "toli" ? <Toli {...p} /> : r.to === "play" ? <PlayTab go={go} /> : r.to === "me" ? <Me {...p} /> : r.to === "notToday" ? <NotToday {...p} /> : r.to === "plans" ? <Plans {...p} /> : r.to === "week" ? <WeekPage {...p} /> : r.to === "eat" ? <Eat {...p} /> : r.to === "moves" ? <Moves go={go} /> : r.to === "step" ? <Step step={r.step} planB={r.planB} go={go} /> : r.to === "game" ? <Game game={r.game} go={go} /> : r.to === "win" ? <Win w={r} {...p} /> : null;
  return <div className="phone"><div className="scroll" ref={box} key={r.to}>{ready ? screen : <Onboard guest={guest} onDone={() => { setReady(true); go({ to: "today" }); }} />}</div>
    {ready && tab && <nav className="dock" aria-label="Main">{TABS.map(([t, n]) => <button key={t} aria-current={r.to === t ? "page" : undefined} onClick={() => go({ to: t })}><Icon n={t} /><span>{n}</span></button>)}</nav>}
    {ready && <Help go={go} />}<div className={"toast" + (msg ? " on" : "")} role="status">{msg}</div></div>;
}
