// The place where your toli meets. The sky follows the real time of day.
import type { ReactNode } from "react";
import { useHelp } from "../ui/Help";
import { Person } from "./Person";
import type { Look } from "../../shared/toli";
import type { Act } from "../../shared/meet";

export const skyOf = (h = new Date().getHours()) => (h < 5 || h >= 19 ? "night" : h < 10 ? "dawn" : h < 16 ? "day" : "dusk");
const Block = ({ x, y, w, h, lit }: { x: number; y: number; w: number; h: number; lit: number }) => <g><rect x={x} y={y} width={w} height={h} rx="5" fill="var(--s2)" />{Array.from({ length: Math.floor((w - 10) / 17) * Math.floor((h - 14) / 21) }, (_, i) => { const n = Math.floor((w - 10) / 17); return <rect key={i} x={x + 9 + (i % n) * 17} y={y + 12 + Math.floor(i / n) * 21} width="9" height="12" rx="2" fill={(i * 7 + lit) % 5 < 2 ? "var(--s5)" : "var(--s3)"} />; })}</g>;
const Tree = ({ x, y, r }: { x: number; y: number; r: number }) => <g><path d={`M${x} ${y} V${y - r * 1.6}`} stroke="var(--s6)" strokeWidth="6" strokeLinecap="round" /><circle cx={x} cy={y - r * 2} r={r} fill="var(--s7)" /><circle cx={x + r * .7} cy={y - r * 1.6} r={r * .7} fill="var(--s7)" /></g>;
export function Ground({ sky = skyOf(), stall = true, children, height = 250, title, note, help }: { help?: boolean; sky?: string; stall?: boolean; children?: ReactNode; height?: number; title?: ReactNode; note?: ReactNode }) {
  return <header className={"top sky-" + sky} style={{ minHeight: height }}>
    <svg className="view" viewBox="0 0 402 230" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      {sky === "night" ? <><circle cx="262" cy="34" r="17" fill="var(--s5)" /><circle cx="270" cy="29" r="15" fill="var(--s1)" />{[[40, 30], [96, 62], [180, 26], [250, 58], [288, 20], [140, 90]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="1.8" fill="#fff" opacity=".8" />)}</> : <circle cx={sky === "dawn" ? 330 : 316} cy={sky === "day" ? 44 : 104} r="30" fill="var(--s5)" />}
      <Block x={-10} y={66} w={96} h={130} lit={1} /><Block x={92} y={100} w={78} h={96} lit={3} /><Block x={246} y={84} w={112} h={112} lit={2} /><Tree x={206} y={196} r={20} /><Tree x={388} y={196} r={25} />
      <rect y="176" width="402" height="60" fill="var(--s4)" /><path d="M0 206 H402" stroke="var(--s8)" strokeWidth="3" strokeDasharray="22 16" />
      {stall && <g transform="translate(262 110)"><rect x="8" y="26" width="86" height="48" rx="4" fill="var(--s9)" /><rect x="8" y="50" width="86" height="25" rx="4" fill="var(--s6)" /><path d="M0 26 L10 4 H92 L102 26z" fill="#FFF7E8" /><path d="M0 26 L10 4 H26 L20 26z M41 26 L43 4 H59 L61 26z M82 26 L76 4 H92 L102 26z" fill="var(--c-coral)" /><path d="M22 50 v-9 h10 v9z M38 50 v-9 h10 v9z" fill="#D98A4B" /><path d="M66 50 v-13 h15 v13z" fill="#C9CCD6" /><path d="M81 41 l7 -5" stroke="#C9CCD6" strokeWidth="3" /></g>}
    </svg>
    <div className="top-text">{title}{note}</div>{help && <button className="help" aria-label="How Dhappa works" onClick={() => useHelp.setState({ open: true })}>?</button>}{children}
  </header>;
}
export const Face = ({ look, size = 34, dim }: { look: Look; size?: number; dim?: boolean }) => <span className={"face" + (dim ? " dim" : "")} style={{ width: size, height: size }}><Person move="press" p={0} look={look} size={size * 3.1} /></span>;

const K = "var(--pic)", s = { stroke: K, strokeWidth: 2.4, strokeLinejoin: "round", strokeLinecap: "round" } as const;
const PIC: Record<Act, ReactNode> = {
  chai: <><path d="M13 17h22l-3 24H16z" fill="#fff" {...s} /><path d="M14.200 24h19.600l-2.200 16.500H16.400z" fill="#D9813F" {...s} /><path d="M20 11q-3-3 0-6M28 11q-3-3 0-6" fill="none" {...s} /></>,
  stairs: <><path d="M6 41v-8h10v-8h10v-8h10V9h6v32z" fill="#7CC6FF" {...s} /></>,
  games: <><path d="M8 28q10-16 22-10l10-5-5 9q1 14-13 15L10 40z" fill="#FFC531" {...s} /><circle cx="29" cy="23" r="1.800" fill={K} /><path d="M15 29q6-6 12 1" fill="none" {...s} /></>,
  dance: <><path d="M17 35V11l20-4v24" fill="none" {...s} strokeWidth={3} /><circle cx="12.500" cy="35" r="5.500" fill="#FF9FC6" {...s} /><circle cx="32.500" cy="31" r="5.500" fill="#FF9FC6" {...s} /></>,
  badminton: <><path d="M17 29L9 9h30L31 29z" fill="#fff" {...s} /><path d="M19 9l2 20M29 9l-2 20M12 17h24" fill="none" {...s} strokeWidth={1.800} /><path d="M16 29h16a8 9 0 0 1-16 0z" fill="#FF6B57" {...s} /></>,
  cricket: <><path d="M30 6l6 5-16 24q-5 6-10 2t0-9z" fill="#E9B872" {...s} /><path d="M33 8l6-5" fill="none" {...s} strokeWidth={4} /><circle cx="35" cy="35" r="6.500" fill="#C8E05A" {...s} /></>,
  jog: <><path d="M7 21q6 3 11-6l14 13q9 1 10 8H8q-4-7-1-15z" fill="#3CC9A3" {...s} /><path d="M7 36h35v4H9z" fill="#fff" {...s} /><path d="M21 19l-4 4M25 23l-4 4" fill="none" {...s} /></>,
  gym: <><path d="M14 24h20" fill="none" {...s} strokeWidth={5} /><rect x="8" y="12" width="8" height="24" rx="3" fill="#FF9A3D" {...s} /><rect x="32" y="12" width="8" height="24" rx="3" fill="#FF9A3D" {...s} /><path d="M4 19v10M44 19v10" fill="none" {...s} strokeWidth={4} /></>,
};
export const ActPic = ({ act, size = 64 }: { act: Act; size?: number }) => <svg viewBox="0 0 48 48" width={size} height={size} aria-hidden="true" style={{ flex: "none", display: "block" }}>{PIC[act]}</svg>;
