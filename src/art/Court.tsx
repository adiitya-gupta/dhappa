// Stapu, the chalk court. Every finished thing is one hop forward, never back.
import { useEffect, useState } from "react";
import type { Look } from "../../shared/toli";
import { Person, reduced } from "./Person";

const W = 44, H = 44, Y = 128;
const SPOTS: [number, number][] = [[0, 0], [1, -.5], [1, .5], [2, 0], [3, -.5], [3, .5], [4, 0], [5, -.5], [5, .5], [6, 0]];
const spot = (i: number) => { const [c, r] = SPOTS[i]; return [16 + c * (W + 2), Y + r * (H + 1)]; };

// gain: how many hops to animate, ending on the current square.
export function Court({ hops, look, gain = 0, label }: { hops: number; look: Look; gain?: number; label?: string }) {
  const [run, setRun] = useState(gain && !reduced() ? 0 : gain);
  useEffect(() => { if (!gain || reduced()) return; let id = 0; const t0 = performance.now() + 500, go = (n: number) => { const v = Math.max(0, Math.min(gain, (n - t0) / 620)); setRun(v); if (v < gain) id = requestAnimationFrame(go); }; id = requestAnimationFrame(go); return () => cancelAnimationFrame(id); }, []); // eslint-disable-line
  const step = Math.min(Math.floor(run), Math.max(0, gain - 1)), t = gain ? run - step : 1, from = gain ? hops - gain + step : hops, at = (gain ? from + (t >= 1 ? 1 : 0) : hops) % 10, air = t > 0 && t < 1;
  const [ax, ay] = spot(from % 10), [bx, by] = spot((from + (gain ? 1 : 0)) % 10), e = t < .5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2, x = ax + (bx - ax) * e, y = ay + (by - ay) * e - Math.sin(t * Math.PI) * 46;
  return <svg className="court" viewBox="0 18 346 184" role="img" aria-label={label ?? `Stapu court. You are on square ${at + 1} of 10.`}>
    <g fill="none" stroke="var(--chalk)" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round">
      {SPOTS.map((_, i) => { const [sx, sy] = spot(i); return <path key={i} d={`M${sx + 1} ${sy + 1.5}l${W - 2} -1.500 1 ${H - 1} -${W - 1} 1.500z`} fill={i <= at ? "var(--chalk)" : "transparent"} fillOpacity=".42" />; })}
      <path d={`M${16 + 7 * (W + 2)} ${Y - 6} q30 ${H / 2 + 6} 0 ${H + 12}`} />
    </g>
    <g fill="var(--chalk)" fontWeight="800" fontSize="19" textAnchor="middle" fontFamily="inherit">{SPOTS.map((_, i) => { const [sx, sy] = spot(i); return i === at ? null : <text key={i} x={sx + W / 2} y={sy + H / 2 + 7}>{i + 1}</text>; })}</g>
    <svg x={x - 30} y={y - 74} width="104" height="106" viewBox="0 0 120 122" overflow="visible"><Person move={air ? "jack" : "press"} p={air ? 1 : gain ? .9 : 0} look={look} size="100%" /></svg>
  </svg>;
}
