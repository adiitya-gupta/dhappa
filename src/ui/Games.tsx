import { useEffect, useRef, useState } from "react";
import { MOVES, type MoveId } from "../core/moves";
import { bar, cheer, hush, oops, pop, say, wakeSound } from "../core/feedback";
import { GAMES, gameOfDay, nextThing, speed, type GameId } from "../core/games";
import { askMotion, useMotion } from "../core/motion";
import { room, useStore } from "../core/store";
import { Bunk } from "../art/Bunk";
import { Mover, Person, useFrame, wave } from "../art/Person";
import { Ground } from "../art/Ground";
import { Tip } from "./Help";
import { Ludo } from "./Ludo";
import { Icon, type Go } from "./parts";

const ART: Record<GameId, MoveId> = { chidiya: "press", statue: "side", ludo: "knee" };
export function PlayTab({ go }: { go: Go }) {
  const s = useStore(), today = gameOfDay(), ids = [today, ...(Object.keys(GAMES) as GameId[]).filter((g) => g !== today)];
  return <main className="page"><Ground height={250} help stall={false} title={<><h1>Games</h1><p>One round counts as moving today.</p></>}><div className="crowd"><Bunk mood="sly" size={92} color="#fff" /><Mover move="jack" secs={1.5} look={s.look} size={112} /></div></Ground>
    <Tip id="play">Tap a game to start. Play alone, or pass one phone around.</Tip>
    {ids.map((g, i) => <button key={g} className="poster game" style={{ background: GAMES[g].color }} onClick={() => go({ to: "game", game: g })}><div><span className="tag">{i ? (GAMES[g].party ? "1 to 6 players" : "You vs Bunk") : "Today's game"}</span><h2 className="huge">{GAMES[g].name}</h2><p>{GAMES[g].line}</p><p className="sm"><b>{s.best[g] ? `Your best: ${s.best[g]} ${GAMES[g].unit}` : "Not played yet"}</b></p></div><Mover move={ART[g]} secs={2} look={s.look} size={132} /></button>)}</main>;
}

// Shared by all games: rules, players, scores and the result.
export function Game({ game, go }: { game: GameId; go: Go }) {
  const s = useStore(), G = GAMES[game], [names, setNames] = useState([s.name]), [turn, setTurn] = useState(-1), [scores, setScores] = useState<number[]>([]), [name, setName] = useState(""), reps = useRef(0);
  const top = G.party ? room(s)?.members.filter((m) => m.id !== s.toli?.id).map((m) => ({ by: m.name, score: m.best[game as "chidiya"] ?? 0 })).sort((a, b) => b.score - a.score)[0] : undefined, beat = top?.score ? top : undefined;
  const party = names.length > 1, all = scores.length === names.length;
  const over = (score: number, r: number, home = true) => {
    if (!turn && home) { const old = s.best[game]; if (game === "ludo" ? !old || score < old : score > (old ?? 0)) s.setBest(game, score); }
    if (!turn) reps.current = r;
    if (party) { setScores([...scores, score]); setTurn(-1); return; }
    const won = beat && score > beat.score;
    go({ to: "win", title: game === "ludo" ? (home ? `Home in ${score} rolls!` : "Bunk wins this one.") : won ? `You beat ${beat.by}!` : `${score} ${G.unit}!`, line: won ? `${beat.by} had ${beat.score}. Your toli can see it.` : `${r} moves, and it never felt like a workout.`, color: G.color, move: { k: "game", m: 3 }, game });
  };
  if (turn >= 0) { const P = game === "chidiya" ? Chidiya : game === "statue" ? Statue : Ludo; return <P key={turn} color={G.color} name={names[turn]} onOver={over} />; }
  if (party && all) {
    const rank = names.map((n, i) => ({ n, v: scores[i] })).sort((a, b) => b.v - a.v), last = rank.at(-1)!;
    return <main className="page plain field-bg" style={{ background: G.color }}><h1>{rank[0].v === rank[1].v ? "It's a tie at the top!" : `${rank[0].n} wins!`}</h1><section className="card">{rank.map((x, i) => <p className="row between" key={x.n + i}><span><b>{i + 1}.</b> {x.n}</span><b>{x.v}</b></p>)}</section><div className="talk"><Bunk mood="sly" size={80} color="var(--bunk)" /><p>{last.n}, you got the dhappa. Five squats, everyone counts!</p></div>
      <div className="foot"><button className="btn" onClick={() => { setScores([]); setTurn(0); }}>Play again</button><button className="btn ghost" onClick={() => go({ to: "win", title: "Good game!", line: `${names.length} people moved together.`, color: G.color, move: { k: "game", m: 5 }, game })}>Done</button></div></main>;
  }
  const up = names[scores.length], add = () => { const n = name.trim().slice(0, 14); if (n && names.length < 6) { setNames([...names, n]); setName(""); } };
  return <main className="page plain field-bg" style={{ background: G.color }}><button className="round" onClick={() => go({ to: "play" })} aria-label="Back"><Icon n="back" /></button>
    {scores.length ? <><h1>Pass the phone to {up}</h1><p>{names[scores.length - 1]} got {scores.at(-1)}.</p></> : <><h1 className="huge">{G.name}</h1><p>{G.line}</p></>}
    <div className="duo big"><Mover move={ART[game]} secs={1.8} look={s.look} size={200} />{game === "ludo" && <Bunk mood="sly" size={110} color="var(--bunk)" />}</div>
    {beat && !scores.length && <p className="card news"><b>{beat.by} leads your toli with {beat.score}</b></p>}
    {!scores.length && <section className="card"><p><b>On a phone:</b> {G.how[0]}</p>{game !== "ludo" && <p className="mut sm"><b>On a laptop:</b> {G.how[1]}</p>}</section>}
    {G.party && !scores.length && <section className="card"><h2>Who's playing?</h2><div className="chips">{names.map((n, i) => <button key={n + i} className="chip" aria-pressed="true" disabled={!i} onClick={() => setNames(names.filter((_, k) => k !== i))}>{n}{i ? " ×" : ""}</button>)}</div>{names.length < 6 && <div className="row"><input className="mini" value={name} maxLength={14} placeholder="Add a friend" aria-label="Add a friend's name" onChange={(e) => setName(e.target.value)} onKeyDown={(e) => e.key === "Enter" && add()} /><button className="round" onClick={add} aria-label="Add"><Icon n="plus" /></button></div>}</section>}
    <div className="foot"><button className="btn" onClick={async () => { wakeSound(); if (game !== "ludo") await askMotion(); setTurn(scores.length); }}>{scores.length ? `${up} is ready` : "Play"}</button></div></main>;
}

const Lives = ({ n }: { n: number }) => <span className="lives" role="img" aria-label={`${n} lives left`}>{[0, 1, 2].map((i) => <i key={i} className={i < n ? "on" : ""} />)}</span>;
type P = { color: string; name: string; onOver: (score: number, reps: number) => void };
const useSpace = (f: () => void) => { const r = useRef(f); r.current = f; useEffect(() => { const k = (e: KeyboardEvent) => { if (e.code === "Space" && !e.repeat) { e.preventDefault(); r.current(); } }; addEventListener("keydown", k); return () => { removeEventListener("keydown", k); hush(); }; }, []); };

function Chidiya({ color, name, onOver }: P) {
  const s = useStore(), seen = useRef<{ flies: boolean; name: string }[]>([]), [n, setN] = useState(0), [lives, setLives] = useState(3), [score, setScore] = useState(0), [thing, setThing] = useState<{ flies: boolean; name: string } | null>(null), [up, setUp] = useState(0), [note, setNote] = useState("Ready?"), [frac, setFrac] = useState(1);
  const g = useRef({ t: -2.4, acted: false, judged: true, lives: 3, score: 0, round: 0, end: false });
  const ask = () => { const x = nextThing(seen.current); seen.current.push(x); setThing(x); setNote(""); const k = g.current; k.t = 0; k.acted = false; k.judged = false; k.round++; setN(k.round); say(`${x.name}, ud!`, 1.25); };
  const judge = (raised: boolean) => {
    const k = g.current, x = seen.current.at(-1)!; k.judged = true; k.t = 0; const right = raised === x.flies;
    if (right) { if (x.flies) { k.score++; setScore(k.score); pop(k.score); setNote("Ud gayi!"); } else setNote("Good, you froze."); } else { k.lives--; setLives(k.lives); oops(); setNote(x.flies ? `${x.name} does fly!` : `${x.name} can't fly!`); }
    if (!k.lives || k.round >= 40) { k.end = true; say("Game over"); setTimeout(() => onOver(k.score, k.score), 1300); }
  };
  const act = () => { const k = g.current; if (k.end) return; setUp(1); if (!k.judged && !k.acted && k.t > .25) { k.acted = true; judge(true); } };
  const { sensor, tap } = useMotion((v) => { if (v > 1.3) act(); }); useSpace(() => tap());
  useFrame((dt) => { const k = g.current; if (k.end) return; setUp((u) => Math.max(0, u - dt * 1.8)); k.t += dt; if (k.judged) { if (k.round ? k.t > .95 : k.t > 0) ask(); return; } const long = speed(k.round); setFrac(1 - k.t / long); if (k.t >= long) judge(false); });
  return <main className="play game-on" style={{ background: color }} onPointerDown={tap}><div className="row between"><b>{name}: {score}</b><Lives n={lives} /></div>
    <div className="timer"><i style={{ width: `${thing && !g.current.judged ? frac * 100 : 0}%` }} /></div>
    <h1 className="shout" key={n}>{thing ? <>{thing.name}<br />ud!</> : "Haath neeche..."}</h1><p className="note" aria-live="polite">{note}</p>
    <div className="arena mid-man"><Person move="press" p={up > .5 ? 1 : up * 2} look={s.look} size="100%" /></div>
    <p className="center"><b>{sensor ? "Flies? Arms up! Doesn't? Freeze!" : "Flies? Tap! Doesn't? Hands off!"}</b></p></main>;
}

const POSES: MoveId[] = ["lunge", "press", "side", "hold", "punch", "knee", "twist"];
function Statue({ color, name, onOver }: P) {
  const s = useStore(), [phase, setPhase] = useState<"ready" | "dance" | "statue">("ready"), [score, setScore] = useState(0), [lives, setLives] = useState(3), [fill, setFill] = useState(0), [pose, setPose] = useState<MoveId>("press"), [note, setNote] = useState("Music starts soon"), [t, setT] = useState(0), [leftT, setLeft] = useState(1);
  const g = useRef({ t: 0, long: 1.8, phase: "ready", fill: 0, steps: 0, score: 0, lives: 3, end: false, bar: 0, next: 0, hot: 0 });
  const set = (p: typeof phase, long: number) => { const k = g.current; k.phase = p; k.long = long; k.t = 0; setPhase(p); };
  const dance = () => { const k = g.current; k.fill = 0; k.next = 0; setFill(0); setNote(""); set("dance", 3.8 + Math.random() * 3.2); };
  const lose = (why: string) => { const k = g.current; k.lives--; setLives(k.lives); oops(); setNote(why); if (!k.lives) { k.end = true; say("Game over"); setTimeout(() => onOver(k.score, k.steps), 1300); } else set("ready", 1.5); };
  const { sensor, tap } = useMotion((v) => {
    const k = g.current; if (k.end) return;
    if (k.phase === "dance" && v > .5) { const now = performance.now(); if (now - k.hot > 230) { k.hot = now; k.steps++; k.fill = Math.min(1, k.fill + .13); setFill(k.fill); } }
    if (k.phase === "statue" && k.t > .75 && v > .55) lose("I saw you move!");
  }); useSpace(() => tap());
  useFrame((dt) => {
    const k = g.current; if (k.end) return; k.t += dt; setT((x) => x + dt); setLeft(1 - k.t / k.long);
    if (k.phase === "dance") { k.next -= dt; if (k.next <= 0 && k.long - k.t > .2) k.next = bar(k.bar++) - .02; }
    if (k.t < k.long) return;
    if (k.phase === "ready") dance();
    else if (k.phase === "dance") { if (k.fill < .55) return lose("You barely danced!"); setPose(POSES[Math.floor(Math.random() * POSES.length)]); say("Statue!", 1.3); setNote("Copy this. Don't move."); set("statue", Math.min(5, 2.6 + k.score * .15)); }
    else { k.score++; setScore(k.score); pop(k.score * 2); setNote("Perfect statue!"); set("ready", 1); if (k.score >= 15) { k.end = true; cheer(); setTimeout(() => onOver(k.score, k.steps), 900); } }
  });
  const still = phase === "statue";
  return <main className="play game-on" style={{ background: still ? "var(--c-sky)" : color }} onPointerDown={tap}><div className="row between"><b>{name}: {score}</b><Lives n={lives} /></div>
    <div className="timer"><i style={{ width: `${(phase === "dance" ? fill : still ? leftT : 0) * 100}%` }} /></div>
    <h1 className="shout" key={phase}>{still ? "Statue!" : phase === "dance" ? "Nacho!" : "Get set..."}</h1><p className="note" aria-live="polite">{phase === "dance" ? (sensor ? "Move until the bar is full" : "Tap, tap, tap to the beat") : note}</p>
    <div className="arena mid-man"><Person move={still ? pose : (["jack", "punch", "side"] as MoveId[])[Math.floor(t / 1.6) % 3]} p={still ? .95 : phase === "dance" ? wave(t * 1.6) : 0} leg={Math.floor(t * 1.6) % 2 ? 1 : -1} look={s.look} size="100%" /></div>
    <p className="center"><b>{still ? (sensor ? "Freeze!" : "Hands off the screen!") : "\u00a0"}</b></p></main>;
}

export function Moves({ go }: { go: Go }) {
  const s = useStore(), ids = Object.keys(MOVES) as MoveId[], [open, setOpen] = useState<MoveId>(ids[0]), m = MOVES[open];
  return <main className="page plain"><div className="row"><button className="round" onClick={() => go({ to: "back" })} aria-label="Back"><Icon n="back" /></button><h1 className="tight">12 moves</h1></div>
    <section className="poster learn" style={{ background: "var(--c-yellow)" }}><Mover key={open} move={open} secs={m.secs * 1.3} look={s.look} size={190} /><h2>{m.name}</h2><p>{m.how}</p></section>
    <section className="card"><p><b>Watch out:</b> {m.slip}</p><p><b>Easier:</b> {m.easy}</p><p><b>You'll feel it in:</b> {m.feel.toLowerCase()}</p></section>
    <div className="grid12">{ids.map((id) => <button key={id} aria-pressed={id === open} onClick={(e) => { setOpen(id); e.currentTarget.closest(".scroll")?.scrollTo({ top: 0, behavior: "smooth" }); }}><Person move={id} p={.95} look={s.look} size={66} /><small>{MOVES[id].name}</small></button>)}</div></main>;
}
