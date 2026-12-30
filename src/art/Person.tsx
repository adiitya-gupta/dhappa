// The person who does the moves. Drawn from 13 body points, so any pose works.
import { useEffect, useRef, useState } from "react";
import type { MoveId } from "../core/moves";
import type { Look } from "../../shared/toli";

export const SKIN = ["#FFDCC2", "#F2BE94", "#C98A5B", "#96603A", "#633E26"];
export const TEE = ["#FF5D47", "#2F6BFF", "#FFC531", "#14A085", "#FF8FBC", "#F4F4F8"];
export const EXTRA = ["None", "Headband", "Cap", "Shades", "Star band"];
const LINE = "#1B1028", HAIR = "#2A1A1F";
type P3 = [number, number, number];
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

// p: 0 = start, 1 = end of the move. leg: which side leads.
export function pose(move: MoveId, p: number, leg: number): P3[] {
  const b: P3[] = [[0, .07, .02], [-.12, .25, 0], [.12, .25, 0], [-.17, .38, 0], [.17, .38, 0], [-.16, .51, .04], [.16, .51, .04], [-.07, .53, 0], [.07, .53, 0], [-.085, .74, .01], [.085, .74, .01], [-.09, .95, 0], [.09, .95, 0]];
  const L = leg > 0;
  if (move === "squat") {
    for (let i = 0; i <= 8; i++) b[i][1] += .18 * p;
    b[7][2] -= .14 * p; b[8][2] -= .14 * p; for (const i of [0, 1, 2]) b[i][2] += .05 * p;
    b[9] = [-.085 - .05 * p, .75, .01 + .12 * p]; b[10] = [.085 + .05 * p, .75, .01 + .12 * p];
    for (const [e, w, s] of [[3, 5, -1], [4, 6, 1]]) { b[e] = [s * mix(.17, .13, p), mix(.38, .32, p) + .18 * p, .17 * p]; b[w] = [s * mix(.16, .06, p), mix(.51, .29, p) + .18 * p, mix(.04, .33, p)]; }
  }
  if (move === "press") for (const [e, w, s] of [[3, 5, -1], [4, 6, 1]]) { b[e] = [s * mix(.21, .2, p), mix(.36, .1, p), .04]; b[w] = [s * mix(.18, .17, p), mix(.22, -.07, p), .06]; }
  if (move === "knee") {
    const s = L ? 1 : -1, k = L ? 10 : 9, a = L ? 12 : 11;
    b[k] = [s * .085, mix(.74, .53, p), mix(.01, .21, p)]; b[a] = [s * .085, mix(.95, .75, p), mix(0, .17, p)];
    b[L ? 3 : 4] = [-s * .18, .37, .06 * p]; b[L ? 5 : 6] = [-s * mix(.16, .13, p), mix(.51, .28, p), mix(.04, .18, p)];
  }
  if (move === "side") {
    b[3] = [mix(-.18, -.2, p), mix(.37, .12, p), 0]; b[4] = [mix(.18, .2, p), mix(.37, .12, p), 0]; b[5] = [mix(-.17, -.07, p), mix(.5, -.07, p), .02]; b[6] = [mix(.17, .07, p), mix(.5, -.07, p), .02];
    for (let i = 0; i <= 6; i++) { const up = .53 - b[i][1]; b[i][0] += leg * p * up * .4; b[i][1] += p * up * .06; }
  }
  if (move === "punch") {
    const [e, w, s, e2, w2] = L ? [4, 6, 1, 3, 5] : [3, 5, -1, 4, 6];
    b[e] = [s * mix(.18, .13, p), mix(.38, .28, p), mix(.05, .2, p)]; b[w] = [s * mix(.1, .05, p), mix(.26, .25, p), mix(.15, .42, p)];
    b[e2] = [-s * .18, .38, .05]; b[w2] = [-s * .1, .25, .15]; b[9][2] += .07; b[11][2] += .09; b[10][2] -= .05; b[12][2] -= .09;
  }
  if (move === "calf") { for (let i = 0; i <= 10; i++) b[i][1] -= .055 * p; b[11][1] -= .05 * p; b[12][1] -= .05 * p; b[3][0] -= .05 * p; b[4][0] += .05 * p; b[5][0] -= .07 * p; b[6][0] += .07 * p; b[5][1] -= .04 * p; b[6][1] -= .04 * p; }
  if (move === "lunge") {
    for (let i = 0; i <= 8; i++) b[i][1] += .13 * p;
    const [k, a, k2, a2] = L ? [9, 11, 10, 12] : [10, 12, 9, 11], s = L ? -1 : 1;
    b[k] = [s * .085, .76, mix(.01, .17, p)]; b[a] = [s * .09, .95, mix(0, .13, p)]; b[k2] = [-s * .085, mix(.74, .84, p), mix(.01, -.12, p)]; b[a2] = [-s * .09, mix(.95, .93, p), mix(0, -.3, p)];
  }
  if (move === "jack") {
    const s = L ? 1 : -1; b[L ? 10 : 9] = [s * mix(.085, .16, p), .74, .01]; b[L ? 12 : 11] = [s * mix(.09, .24, p), .95, 0];
    for (const [e, w, q] of [[3, 5, -1], [4, 6, 1]]) { b[e] = [q * mix(.17, .24, p), mix(.38, .15, p), .02]; b[w] = [q * mix(.16, .17, p), mix(.51, -.03, p), .03]; }
  }
  if (move === "twist") {
    const a = leg * p * 1.1, c = Math.cos(a), s = Math.sin(a), arm: P3[] = [[-.2, .27, .08], [.2, .27, .08], [-.06, .26, .2], [.06, .26, .2]];
    [1, 2].forEach((i) => { const [x, y, z] = b[i]; b[i] = [x * c + z * s, y, z * c - x * s]; }); arm.forEach(([x, y, z], i) => { b[3 + i] = [x * c + z * s, y, z * c - x * s]; });
  }
  if (move === "hinge") {
    for (const i of [0, 1, 2]) { const up = .53 - b[i][1]; b[i][2] += up * .95 * p; b[i][1] = .53 - up * (1 - .62 * p); }
    b[7][2] -= .12 * p; b[8][2] -= .12 * p; for (const [e, w, s] of [[3, 5, -1], [4, 6, 1]]) { b[e] = [s * .21, mix(.38, .46, p), .1 * p - .02]; b[w] = [s * .1, .5, .03 - .1 * p]; }
  }
  if (move === "wall") {
    for (let i = 0; i <= 10; i++) b[i][2] += (.95 - b[i][1]) * mix(.16, .36, p);
    for (const [e, w, s] of [[3, 5, -1], [4, 6, 1]]) { b[e] = [s * mix(.15, .22, p), mix(.29, .36, p), mix(.27, .29, p)]; b[w] = [s * .14, .25, .44]; }
  }
  if (move === "hold") return pose("squat", .72 + .06 * p, leg);
  return b;
}

const TURN: Record<MoveId, number> = { squat: .75, press: .25, knee: .6, side: .12, punch: .75, calf: .4, lunge: 1.05, jack: .1, twist: .3, hinge: 1.1, wall: 1.15, hold: .85 };

export function Person({ move, p, leg = 1, look, size = 200, title }: { move: MoveId; p: number; leg?: number; look: Look; size?: number | string; title?: string }) {
  const a = TURN[move], c = Math.cos(a), s = Math.sin(a);
  const q = pose(move, p, leg).map(([x, y, z]) => [60 + (x * c + z * s) * 100, 18 + y * 100, z * c - x * s]);
  const at = (i: number) => `${q[i][0].toFixed(1)} ${q[i][1].toFixed(1)}`, mid = (i: number, j: number, t = .5) => [mix(q[i][0], q[j][0], t), mix(q[i][1], q[j][1], t)];
  const skin = SKIN[look.skin], tee = TEE[look.tee], shorts = look.tee === 5 ? "#2F6BFF" : "#2B2144";
  const line = (d: string, col: string, w: number, k: string) => <g key={k} fill="none" strokeLinecap="round" strokeLinejoin="round"><path d={d} stroke={LINE} strokeWidth={w + 3.6} /><path d={d} stroke={col} strokeWidth={w} /></g>;
  const leg_ = (h: number, k: number, f: number) => {
    const m = mid(h, k, .72), up = p * (move === "calf" ? 1 : 0), foot = `M${q[f][0] - 1} ${q[f][1] + 1.5} l${7.5} ${up * 4 + .5}`;
    return [q[k][2], <g key={k}>{line(`M${at(h)} L${at(k)} L${at(f)}`, skin, 8.2, "a")}{line(`M${at(h)} L${m[0]} ${m[1]}`, shorts, 11.5, "b")}{line(foot, "#FFFFFF", 6.4, "c")}</g>] as const;
  };
  const arm = (sh: number, e: number, w: number) => { const m = mid(sh, e, .55); return [q[w][2] + .02 + (q[sh][2] > 0 ? .02 : -.05), <g key={w}>{line(`M${at(sh)} L${at(e)} L${at(w)}`, skin, 6, "a")}{line(`M${at(sh)} L${m[0]} ${m[1]}`, tee, 8.6, "b")}<circle cx={q[w][0]} cy={q[w][1]} r="4.3" fill={skin} stroke={LINE} strokeWidth="1.8" /></g>] as const; };
  const n = mid(1, 2), hx = q[0][0], hy = q[0][1], look3 = s * 3.4;
  const torso = <g key="t" strokeLinejoin="round">
    <path d={`M${at(1)} L${at(2)} L${at(8)} L${at(7)} Z`} fill={LINE} stroke={LINE} strokeWidth="13.6" /><path d={`M${at(1)} L${at(2)} L${at(8)} L${at(7)} Z`} fill={tee} stroke={tee} strokeWidth="10" />
    {line(`M${at(7)} L${at(8)}`, shorts, 9, "s")}
  </g>;
  const head = <g key="h" stroke={LINE} strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round">
    {line(`M${n[0]} ${n[1] - 1} L${hx} ${hy + 6}`, skin, 6, "n")}
    {look.hair === 3 && <circle cx={hx - 2} cy={hy - 14} r="5.4" fill={HAIR} />}
    <circle cx={hx} cy={hy} r="11" fill={skin} />
    <path d={look.hair === 1 ? `M${hx - 11} ${hy} q-3 -14 7 -14 q4 -4 9 -1 q9 0 6 13 q-2 -7 -8 -7 q-9 2 -14 9z` : `M${hx - 11} ${hy - 1} q-1 -11.5 11 -11.5 q12 0 11 10 q-7 1 -11 -4 q-4 5 -11 5.500z`} fill={HAIR} />
    <g stroke="none" fill={LINE}><ellipse cx={hx - 3.2 + look3} cy={hy + 1.4} rx="1.25" ry="1.6" /><ellipse cx={hx + 3.6 + look3} cy={hy + 1.4} rx="1.25" ry="1.6" /></g>
    <path d={`M${hx - 2 + look3} ${hy + 5.2} q2.3 ${1.4 + p * 1.6} 4.6 0`} fill="none" strokeWidth="1.5" />
    {(look.extra === 1 || look.extra === 4) && <><path d={`M${hx - 10.8} ${hy - 3.4} Q${hx} ${hy - 7.500} ${hx + 10.8} ${hy - 3.4}`} fill="none" stroke={LINE} strokeWidth="6" /><path d={`M${hx - 10.8} ${hy - 3.4} Q${hx} ${hy - 7.500} ${hx + 10.8} ${hy - 3.4}`} fill="none" stroke={look.extra === 4 ? "#FFC531" : "#FFFFFF"} strokeWidth="3.2" /></>}
    {look.extra === 2 && <path d={`M${hx - 11.5} ${hy - 3} q0 -11 11.500 -11 q11.500 0 11.500 9 l7 2.500 q-9 2 -17 0 z`} fill="#FFC531" />}
    {look.extra === 3 && <path d={`M${hx - 7 + look3} ${hy - .8} h6 v2.200 q-3 3 -6 0z M${hx + 1 + look3} ${hy - .8} h6 v2.200 q-3 3 -6 0z M${hx - 1 + look3} ${hy} h2`} fill={LINE} />}
  </g>;
  const back = <g key="b">{look.hair === 2 && <path d={`M${hx - 11} ${hy - 2} q-4 16 -1 22 q12 4 24 0 q3 -7 -1 -22z`} fill={HAIR} stroke={LINE} strokeWidth="1.8" strokeLinejoin="round" />}</g>;
  const parts = ([[-9, back], leg_(7, 9, 11), leg_(8, 10, 12), arm(1, 3, 5), arm(2, 4, 6), [0, torso], [.03, head]] as (readonly [number, React.JSX.Element])[]).sort((x, y) => x[0] - y[0]);
  return <svg viewBox="0 0 120 122" width={size} height={size} role={title ? "img" : undefined} aria-label={title} aria-hidden={title ? undefined : true} style={{ display: "block", overflow: "visible" }}>
    <ellipse cx="62" cy="116" rx="30" ry="3.6" fill={LINE} opacity=".16" />{parts.map((x) => x[1])}
  </svg>;
}

export const wave = (t: number) => .5 - .5 * Math.cos(t * 2 * Math.PI);
export const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
export function useFrame(f: (dt: number) => void) {
  const ref = useRef(f); ref.current = f;
  useEffect(() => { let id = 0, last = performance.now(); const go = (t: number) => { ref.current(Math.min(.1, (t - last) / 1000)); last = t; id = requestAnimationFrame(go); }; id = requestAnimationFrame(go); return () => cancelAnimationFrame(id); }, []);
}
// Loops a move forever, for previews.
export function Mover({ move, secs, ...rest }: { move: MoveId; secs: number; look: Look; size?: number | string }) {
  const [t, setT] = useState(.5); useFrame((dt) => { if (!reduced()) setT((x) => x + dt / secs); });
  return <Person move={move} p={wave(t)} leg={Math.floor(t) % 2 ? 1 : -1} {...rest} />;
}
