import { useEffect, useState } from "react";
import { openLayer } from "../core/back";
import type { Peek } from "../core/net";
import { sampleData, useStore } from "../core/store";
import { dayKey } from "../../shared/toli";
import { Ground } from "../art/Ground";
import { Mover } from "../art/Person";
import { WeekChoice } from "./Week";
import { InstallButton } from "./Install";
import { LookEditor } from "./parts";

const CAST = [{ skin: 1, hair: 2, tee: 1, extra: 0 }, { skin: 2, hair: 0, tee: 2, extra: 1 }, { skin: 3, hair: 1, tee: 3, extra: 0 }];
export function Onboard({ guest, onDone }: { guest: Peek | null; onDone: () => void }) {
  const s = useStore(), [step, setStep] = useState(0), [name, setName] = useState(""), bar = <div className="steps" aria-label={`Step ${step} of 2`}>{[1, 2].map((i) => <i key={i} className={i <= step ? "on" : ""} />)}</div>, next = () => { openLayer(() => setStep(step)); setStep(step + 1); };
  useEffect(() => { if (guest) s.set({ look: { ...s.look, tee: guest.members.length % 5 } }); }, [guest]); // eslint-disable-line
  if (step === 0) return <main className="page plain" key="0"><Ground sky="dusk" height={400} title={<p className="logo">Dhappa</p>}><div className="crowd">{(guest ? guest.members.slice(0, 3).map((m) => m.look) : CAST).map((l, i) => <Mover key={i} move={(["punch", "jack", "knee"] as const)[i]} secs={1.4 + i * .2} look={l} size={132} />)}</div></Ground>
    <h1 className="huge">{guest ? `${guest.members[0]?.name ?? "Your friend"} says chal.` : "\"Kal se pakka\" ends today."}</h1><p className="mut">{guest ? `Join ${guest.name}. Mark when you're busy, and it finds when you're all free. No login needed.` : "Dhappa finds the hour when all your friends are free, picks something small, and gets you there together."}</p>
    <div className="foot"><button className="btn" onClick={next}>{guest ? "Take my spot" : "Start"}</button>{!guest && <InstallButton />}{!guest && <button className="btn ghost" onClick={() => { s.set(sampleData()); onDone(); }}>See how it works first</button>}</div></main>;
  const finish = () => { s.set({ name: name.trim(), joined: dayKey() }); onDone(); };
  return <main className="page plain" key={step}>{bar}
    {step === 1 && <><h1>What's your name?</h1><div className="poster you" style={{ background: "var(--c-sky)" }}><Mover move="jack" secs={1.9} look={s.look} size={190} /></div><form className="stack" onSubmit={(e) => { e.preventDefault(); if (name.trim()) next(); }}><input className="mini big-in" value={name} maxLength={16} placeholder="Your first name" aria-label="Your first name" autoComplete="off" onChange={(e) => setName(e.target.value)} /></form><details className="card more"><summary>Change how I look</summary><LookEditor /></details><div className="foot"><button className="btn" disabled={!name.trim()} onClick={next}>Next</button></div></>}
    {step === 2 && <><h1>When are you usually busy?</h1><p className="mut">Pick the closest one. You can change it any time.</p><WeekChoice /><div className="foot"><button className="btn" onClick={finish}>{guest ? `Join ${guest.name}` : "Done"}</button></div></>}
  </main>;
}
