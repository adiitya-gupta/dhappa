// The Bahana of the Week card in the Friends tab.
import { useState } from "react";
import { best, canShare, inWeek } from "../../shared/bahana";
import { dayKey, dayNum, type Toli } from "../../shared/toli";
import { needsRest } from "../core/excuses";
import { cheer, pop, wakeSound } from "../core/feedback";
import { act } from "../core/net";
import { Bunk } from "../art/Bunk";
import { Face } from "../art/Ground";
import { Icon, type P } from "./parts";

// Being ill or in pain is a reason, not a bahana, so it is never shared.
export function shareBahana(text: string, toast: P["toast"]) {
  if (needsRest(text)) { toast("That's a real reason, not a bahana. Rest, and keep it private."); return false; }
  wakeSound(); cheer(); act({ type: "bahana", text }); toast("Shared with your friends"); return true;
}
export function BahanaCard({ t, me, toast }: { t: Toli; me: string; toast: P["toast"] }) {
  const today = dayKey(), [text, setText] = useState(""), list = inWeek(t, today), last = inWeek(t, today, 1), top = best(list), won = best(last), left = 6 - ((dayNum(today) + 3) % 7), less = last.length - list.length;
  const who = (id: string) => (id === me ? "You" : t.members.find((m) => m.id === id)?.name ?? "A friend"), rows = [...list].sort((a, b) => b.votes.length - a.votes.length);
  return <section className="card bahana"><div className="row"><Bunk mood={top ? "shock" : "sly"} size={74} color="#fff" /><div className="grow"><h2>Bahana of the week</h2><p className="sm">Vote for the best excuse. <b>The winner brings the chai.</b></p></div></div>
    {won && <p className="won"><b>Last week's winner: {who(won.by)}</b><br />"{won.text}"</p>}
    {rows.map((b) => { const p = t.members.find((m) => m.id === b.by); return <div className={"row said" + (b === top ? " lead" : "")} key={b.id}>{p && <Face look={p.look} size={38} />}<p className="grow"><b>{who(b.by)}</b><br />{b.text}</p><button className="clap" aria-pressed={b.votes.includes(me)} disabled={b.by === me} aria-label={`Vote for ${who(b.by)}'s bahana`} onClick={() => { pop(8); act({ type: "vote", bahana: b.id }); }}><Icon n="laugh" />{b.votes.length || ""}</button></div>; })}
    {canShare(t, me, today) ? <form className="row" onSubmit={(e) => { e.preventDefault(); if (text.trim().length > 2 && shareBahana(text, toast)) setText(""); }}><input className="mini" value={text} maxLength={60} placeholder="Kutta chappal le gaya..." aria-label="Your bahana" onChange={(e) => setText(e.target.value)} /><button className="pill" disabled={text.trim().length < 3}>Share</button></form> : <p className="sm">You've shared today's bahana. One a day is enough!</p>}
    <p className="sm">{left ? `${left} day${left > 1 ? "s" : ""} left to vote. ` : "Last day to vote. "}{last.length > 0 && <b>{less > 0 ? `${list.length} so far, ${last.length} last week. Keep it lower!` : less < 0 ? `${list.length} already, only ${last.length} last week. Too many bahane!` : `${list.length}, same as last week.`}</b>}</p></section>;
}
