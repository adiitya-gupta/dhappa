// One small step, and the moment after it.
import { useEffect, useRef, useState } from "react";
import { MOVES } from "../core/moves";
import { cheer, hush, say, tick } from "../core/feedback";
import { act } from "../core/net";
import type { Step as S } from "../core/plans";
import { hops, laps, room, useStore } from "../core/store";
import { met, slots } from "../../shared/meet";
import { HOPS, dayKey, type Member } from "../../shared/toli";
import { Confetti } from "../art/Confetti";
import { Court } from "../art/Court";
import { Ground } from "../art/Ground";
import { EXTRA, Person, useFrame, wave } from "../art/Person";
import { clock, dayWord } from "./Meet";
import { Crowd } from "./Today";
import { Icon, type P, type Win as W } from "./parts";

export function Step({ step, planB, go }: { step: S; planB: boolean; go: P["go"] }) {
  const s = useStore(), total = step.m * 60, [t, setT] = useState(0), [paused, setPaused] = useState(false), clock = useRef(0), over = useRef(false), left = Math.max(0, Math.ceil(total - t)), part = 30, i = Math.floor(t / part), move = step.moves?.[i % step.moves.length] ?? "knee", M = MOVES[move];
  const end = () => { if (over.current) return; over.current = true; go({ to: "win", color: planB ? "var(--c-orange)" : "var(--c-green)", move: { k: step.k, m: Math.max(1, Math.round(clock.current / 60)), planB } }); };
  useFrame((dt) => { if (paused || over.current) return; clock.current += dt; setT(clock.current); if (clock.current >= total) { cheer(); end(); } });
  useEffect(() => { say(step.moves ? `${M.name}. ${M.how}` : "Go. Put your phone in your pocket if you like."); }, [step.moves ? i : 0]); // eslint-disable-line
  useEffect(() => { if (left <= 3 && left) tick(); }, [left]);
  useEffect(() => { let lock: WakeLockSentinel | undefined; navigator.wakeLock?.request("screen").then((l) => (lock = l)).catch(() => {}); return () => { hush(); void lock?.release(); }; }, []);
  return <main className="play" style={{ background: planB ? "var(--c-orange)" : "var(--c-yellow)" }}><div className="row between"><b>{planB ? "Plan B" : "Small step"}</b><button className="round" aria-label={s.voice ? "Turn voice off" : "Turn voice on"} onClick={() => { s.set({ voice: !s.voice }); hush(); }}><Icon n={s.voice ? "sound" : "mute"} /></button></div>
    <h1>{step.moves ? M.name : step.name}</h1><p>{step.moves ? M.how : "Any pace is fine. I'll keep the time."}</p>
    <div className="arena mid-man"><Person move={move} p={paused ? 0 : wave(t / M.secs)} leg={Math.floor(t / M.secs) % 2 ? 1 : -1} look={s.look} size="100%" /></div>
    <div className="row between end"><div className="count still">{Math.floor(left / 60)}:{String(left % 60).padStart(2, "0")}</div>{step.moves && <p className="easy"><b>Too hard?</b><br />{M.easy}</p>}</div>
    <div className="row"><button className="btn ghost" onClick={() => setPaused(!paused)}>{paused ? "Continue" : "Pause"}</button><button className="btn ghost" onClick={() => (clock.current < 10 ? go({ to: "today" }) : end())}>{t < 10 ? "Cancel" : "That's enough"}</button></div></main>;
}

export function Win({ w, go }: { w: W } & P) {
  const s = useStore(), r = w.result!;
  useEffect(() => { act({ type: "sync" }); cheer(); }, []);
  const h = hops(s), gain = r.how ? HOPS[r.how] : 0, prize = gain && laps(h) > laps(h - gain) ? EXTRA[laps(h)] : "";
  const friends = !!w.move.withFriends, title = !friends && r.how === "back" ? "You came back." : w.title ?? (r.how === "b" ? "Plan B worked." : r.how ? "You showed up." : "Extra! Nice.");
  const line = friends ? w.line : r.how === "back" ? `${r.gone} day${r.gone > 1 ? "s" : ""} missed, and it didn't end there.` : w.line ?? (r.how === "b" ? "A bad day that still counted." : s.toli ? "Your toli can see it." : "Small counts. It always does.");
  const t = room(s), me = s.toli?.id ?? "me", solo: Member = { id: "me", name: s.name, look: s.look, joined: s.joined, days: s.days, best: {}, helped: 0, week: s.week, likes: s.likes }, meet = friends ? t?.meets.find((m) => met(m) && m.here.includes(me) && m.day === dayKey()) : undefined, crew = t?.members.filter((m) => (meet ? meet.here.includes(m.id) : m.id === me)) ?? [solo], next = t && slots(t, me, Date.now(), true)[0];
  return <main className="page plain"><Confetti /><Ground height={w.game ? 330 : 400} title={<><h1 className="huge">{title}</h1><p>{line}</p></>}><Crowd members={crew} me={me} jump /></Ground>
    <section className="poster court-box" style={{ background: "var(--ground)" }}><Court hops={h} look={s.look} gain={gain} /><p className="sm">{prize ? `Court finished! You won: ${prize.toLowerCase()}` : gain ? `${gain} hop${gain > 1 ? "s" : ""} forward${r.how === "back" ? ", the most you can earn" : ""}` : "Today already counted"}</p></section>
    {next && <section className="card row"><span className="art"><Icon n="cal" /></span><p className="grow"><b>Next time you're free together</b><br /><small className="mut">{dayWord(next.at)} {clock(next.at)}, {next.free.length} of {t!.members.length} free</small></p></section>}
    <div className="foot">{w.game && <button className="btn ghost" onClick={() => go({ to: "game", game: w.game! })}>Play again</button>}<button className="btn" onClick={() => go({ to: "today" })}>{s.toli ? "See my toli" : "Done"}</button></div></main>;
}
