import { useEffect, useRef, useState } from "react";
import { MOVES, type MoveId } from "../core/moves";
import { cheer, pop, say, tick } from "../core/feedback";
import { useStore } from "../core/store";
import { Bunk } from "../art/Bunk";
import { Person, useFrame, wave } from "../art/Person";

const pool: MoveId[] = ["squat", "knee", "punch", "jack", "press", "twist", "calf"];
const END = 23, COLS = 6;
const cell = (i: number) => { const r = Math.floor(i / COLS), c = i % COLS; return [r % 2 ? COLS - 1 - c : c, r]; };
const PIPS: Record<number, number[]> = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
const Die = ({ n, roll }: { n: number; roll: boolean }) => <svg className={"die" + (roll ? " roll" : "")} viewBox="0 0 60 60" role="img" aria-label={`Dice shows ${n}`}><rect x="3" y="3" width="54" height="54" rx="14" fill="#fff" stroke="#1B1028" strokeWidth="3.500" />{PIPS[n].map((p) => <circle key={p} cx={16 + (p % 3) * 14} cy={16 + Math.floor(p / 3) * 14} r="5" fill="#1B1028" />)}</svg>;

export function Ludo({ color, name, onOver }: { color: string; name: string; onOver: (score: number, reps: number, won: boolean) => void }) {
  const s = useStore();
  const [me, setMe] = useState(0), [bunk, setBunk] = useState(0), [die, setDie] = useState(6), [step, setStep] = useState<"roll" | "rolling" | "reps" | "run" | "bunk" | "over">("roll"), [move, setMove] = useState<MoveId>("knee"), [at, setAt] = useState(0), [msg, setMsg] = useState("Your turn. Roll!");
  const g = useRef({ me: 0, bunk: 0, rolls: 0, reps: 0, at: 0, alive: true }), need = die * 2, timers = useRef<number[]>([]);
  const wait = (f: () => void, ms: number) => { timers.current.push(window.setTimeout(f, ms)); };
  useEffect(() => () => { timers.current.forEach(clearTimeout); }, []);
  const walk = (who: "me" | "bunk", n: number, then: () => void) => { let k = 0; const one = () => { if (k++ >= n || g.current[who] >= END) return then(); g.current[who]++; (who === "me" ? setMe : setBunk)(g.current[who]); tick(); wait(one, 230); }; one(); };
  const end = (won: boolean) => { setStep("over"); setMsg(won ? "You're home first!" : "Bunk got home first."); if (won) cheer(); wait(() => onOver(g.current.rolls, g.current.reps, won), 1700); };
  const roll = () => { if (step !== "roll") return; setStep("rolling"); tick(); const n = 1 + Math.floor(Math.random() * 6), m = pool[Math.floor(Math.random() * pool.length)]; g.current.rolls++; wait(() => { setDie(n); setMove(m); g.current.at = 0; setAt(0); setStep("reps"); setMsg(`${n * 2} ${MOVES[m].name.toLowerCase()}`); say(`${n}! Do ${n * 2} ${MOVES[m].name}`); }, 650); };
  const bunkTurn = () => { setStep("bunk"); setMsg("Bunk is rolling..."); wait(() => { const n = 1 + Math.floor(Math.random() * 5); setDie(n); setMsg(`Bunk got ${n}`); walk("bunk", n, () => { if (g.current.bunk >= END) end(false); else { setStep("roll"); setMsg("Your turn. Roll!"); } }); }, 900); };
  const last = useRef(0);
  useFrame((dt) => { if (step !== "reps") return; g.current.at += dt / MOVES[move].secs; const v = Math.min(need, g.current.at); setAt(v); const r = Math.floor(v + 1e-6); if (r !== last.current) { last.current = r; if (r) { pop(r); say(String(r)); } }
    if (v >= need) { last.current = 0; g.current.reps += need; setStep("run"); setMsg("Run!"); walk("me", die, () => { if (g.current.me >= END) end(true); else if (die === 6) { setStep("roll"); setMsg("A six! Roll again."); } else bunkTurn(); }); } });
  return <main className="play ludo" style={{ background: color }}><div className="row between"><b>{name} vs Bunk</b><b>Roll {g.current.rolls}</b></div>
    <svg className="board" viewBox="0 0 330 222" role="img" aria-label={`You are on ${me} of ${END}. Bunk is on ${bunk}.`}>{Array.from({ length: END + 1 }, (_, i) => { const [c, r] = cell(i); return <g key={i}><rect x={c * 55 + 3} y={r * 55 + 3} width="49" height="49" rx="13" fill={i === END ? "#FFC531" : i <= me ? "#fff" : "rgba(255,255,255,.38)"} stroke="#1B1028" strokeWidth="2.500" /><text x={c * 55 + 27.500} y={r * 55 + 33} textAnchor="middle" fontSize={i === END ? 13 : 15} fontWeight="800" fill="#1B1028" opacity={i === END ? 1 : .5}>{i === END ? "Ghar" : i || "Go"}</text></g>; })}
      {([[bunk, 1], [me, 0]] as const).map(([p, b]) => { const [c, r] = cell(p); return <g key={b} style={{ transform: `translate(${c * 55 + (b ? 22 : 2)}px, ${r * 55 + (b ? 16 : -10)}px)`, transition: "transform .2s" }}>{b ? <Bunk size={32} mood="sly" color="#FF6B57" /> : <Person move="knee" p={step === "run" ? 1 : 0} look={s.look} size={46} />}</g>; })}</svg>
    <div className="row ludo-row"><button className="die-btn" onClick={roll} aria-label="Roll the dice" disabled={step !== "roll"}><Die n={die} roll={step === "rolling" || (step === "bunk" && msg.includes("rolling"))} /></button><p className="grow says-big" aria-live="polite">{msg}</p></div>
    <div className="arena mid-man">{step === "bunk" ? <Bunk mood="happy" size={150} color="var(--bunk)" /> : <Person move={move} p={step === "reps" ? wave(at) : 0} leg={Math.floor(at) % 2 ? 1 : -1} look={s.look} size="100%" />}</div>
    {step === "reps" ? <div className="row between end"><div className="count" key={Math.floor(at)}>{Math.floor(at)}</div><p className="easy">of {need}. {MOVES[move].slip}</p></div> : <button className="btn" onClick={roll} aria-disabled={step !== "roll"}>{step === "roll" ? "Roll the dice" : "..."}</button>}
    <button className="text" onClick={() => onOver(g.current.rolls || 1, g.current.reps, false)} hidden={!g.current.reps || step !== "roll"}>Stop here</button></main>;
}
