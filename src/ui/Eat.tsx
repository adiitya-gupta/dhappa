import { useState } from "react";
import { FOODS, readFood, thaliScore, thaliTip } from "../core/food";
import { pop, wakeSound } from "../core/feedback";
import { dayKey } from "../../shared/toli";
import { useStore } from "../core/store";
import { Thali } from "../art/Thali";
import { Icon, type Go } from "./parts";

export function Eat({ go, toast }: { go: Go; toast: (t: string) => void }) {
  const s = useStore(), key = dayKey(), items = s.plates[key] ?? [], [text, setText] = useState("");
  const put = (next: string[]) => { wakeSound(); pop(next.length * 3); s.set({ plates: { ...s.plates, [key]: next } }); };
  const read = () => { const f = readFood(text).filter((x) => !items.includes(x)); if (!f.length) return toast(text.trim() ? "I didn't catch a food there. Try tapping." : "Type what you ate"); put([...items, ...f]); setText(""); };
  const week = Array.from({ length: 7 }, (_, i) => { const d = Date.now() - (6 - i) * 864e5; return { d, n: thaliScore(s.plates[dayKey(d)] ?? []) }; });
  return <main className="page plain"><div className="row"><button className="round" onClick={() => go({ to: "back" })} aria-label="Back"><Icon n="back" /></button><h1 className="tight">Today's thali</h1></div>
    <section className="poster thali-box" style={{ background: "var(--c-green)" }}><Thali items={items} /></section>
    <p className="says-big" aria-live="polite">{thaliTip(items)}</p>
    <div className="row"><input className="mini grow" value={text} maxLength={90} placeholder="2 roti, dal, bhindi" aria-label="Type what you ate" onChange={(e) => setText(e.target.value)} onKeyDown={(e) => e.key === "Enter" && read()} /><button className="pill" onClick={read}>Add</button></div>
    <div className="chips">{FOODS.map((f) => <button key={f.id} className="chip" aria-pressed={items.includes(f.id)} onClick={() => put(items.includes(f.id) ? items.filter((x) => x !== f.id) : [...items, f.id])}>{f.name}</button>)}</div>
    <section className="card"><h2>This week</h2><div className="week-bars">{week.map((w) => <span key={w.d}><i style={{ height: `${w.n * 20}%` }} /><small>{new Date(w.d).toLocaleDateString("en", { weekday: "narrow" })}</small></span>)}</div><p className="mut sm">How many of the 5 groups you ate: grain, protein, sabzi, fresh, water. No calories here.</p></section></main>;
}
