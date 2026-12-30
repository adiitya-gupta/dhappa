import { useEffect, type ReactNode } from "react";
import { useLayer } from "../core/back";
import type { GameId } from "../core/games";
import type { Step } from "../core/plans";
import { hops as hopsNow, laps, useStore } from "../core/store";
import type { How, What } from "../../shared/toli";
import { EXTRA, SKIN, TEE } from "../art/Person";

export type Win = { to: "win"; title?: string; line?: string; color: string; move: { k: What; m: number; planB?: boolean; withFriends?: boolean }; game?: GameId; result?: { how: How | null; gone: number } };
export type Route = { to: "today" | "toli" | "play" | "me" | "notToday" | "plans" | "week" | "eat" | "moves" | "back" } | { to: "step"; step: Step; planB: boolean } | { to: "game"; game: GameId } | Win;
export type Go = (r: Route) => void;
export type P = { go: Go; toast: (t: string) => void };

const PATHS: Record<string, ReactNode> = {
  today: <path d="M4 11l8-7 8 7v8a1.500 1.500 0 0 1-1.500 1.500H15v-6H9v6H5.500A1.500 1.500 0 0 1 4 19z" />, play: <><path d="M12 3.500l7.500 4.200v8.600L12 20.500l-7.500-4.200V7.700z" /><path d="M4.500 7.700L12 12l7.500-4.300M12 12v8.500" /></>,
  toli: <><circle cx="9" cy="8" r="3.500" /><path d="M2.500 20c.5-4 3-6 6.500-6s6 2 6.500 6M16 4.800a3.500 3.500 0 0 1 0 6.400M18 14.500c2 .8 3.200 2.600 3.500 5.500" /></>, me: <><circle cx="12" cy="8" r="4" /><path d="M4.500 20.500c.8-4.500 3.500-6.500 7.500-6.500s6.700 2 7.500 6.500" /></>,
  laugh: <><circle cx="12" cy="12" r="8.500" /><path d="M7.500 13.500a4.500 4.500 0 0 0 9 0zM8 9.500l1.500-1 1.500 1M13 9.500l1.500-1 1.500 1" /></>, bowl: <path d="M3.500 11h17a8.500 8.500 0 0 1-17 0zM8 20.500h8M9 7.500q-1.500-2 0-4M13.500 7.500q-1.500-2 0-4" />, bell: <path d="M6 16.500V11a6 6 0 0 1 12 0v5.500l1.500 2h-15zM10 21h4" />, cal: <path d="M4 6.500h16V20H4zM4 11h16M8.500 4v4M15.500 4v4" />,
  swap: <path d="M5 9h13l-3.500-3.500M19 15H6l3.500 3.500" />, right: <path d="M9.500 5l7 7-7 7" />, plus: <path d="M12 5v14M5 12h14" />,
  down: <path d="M12 4v11M7.500 11l4.500 4.500 4.500-4.500M5 20h14" />,
  x: <path d="M6 6l12 12M18 6L6 18" />, check: <path d="M4.500 12.500l5 5 10-11" />, pen: <path d="M4 20l1-4.500L16.500 4l3.500 3.500L8.500 19z" />, back: <path d="M14.500 5l-7 7 7 7" />, sound: <path d="M4 9.500v5h3.500L12 19V5L7.500 9.500zM15.500 9a4 4 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11" />, mute: <path d="M4 9.500v5h3.500L12 19V5L7.500 9.500zM16 9.500l5 5M21 9.500l-5 5" />, mic: <><path d="M12 3.500a2.700 2.700 0 0 1 2.700 2.700v5a2.700 2.700 0 0 1-5.400 0v-5A2.700 2.700 0 0 1 12 3.500zM6 11.500a6 6 0 0 0 12 0M12 17.500V21" /></>, copy: <path d="M9 9h11v11H9zM5 15H4V4h11v1" />, clap: <path d="M7 12.500V7a1.500 1.500 0 0 1 3 0v4M10 11V5.500a1.500 1.500 0 0 1 3 0V11M13 11V7a1.500 1.500 0 0 1 3 0v7.500c0 3.500-2 6-5.500 6-2.500 0-4-1-5.300-3.500L4 14.300a1.400 1.400 0 0 1 2.400-1.400L7 14M18.500 5l1.500-1.500M19.500 8.500H22" />, share: <path d="M12 15V4M8 7.500L12 3.500l4 4M5 12.500V20h14v-7.500" />,
};
export const Icon = ({ n }: { n: keyof typeof PATHS | string }) => <svg className="ico" viewBox="0 0 24 24" aria-hidden="true">{PATHS[n]}</svg>;

export function Sheet({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  useLayer(onClose);
  useEffect(() => { const k = (e: KeyboardEvent) => e.key === "Escape" && onClose(); addEventListener("keydown", k); return () => removeEventListener("keydown", k); }, [onClose]);
  return <div className="scrim" onClick={(e) => e.target === e.currentTarget && onClose()}><section className="sheet" role="dialog" aria-modal="true" aria-label={title}><div className="row between"><h2>{title}</h2><button className="round" onClick={onClose} aria-label="Close"><Icon n="x" /></button></div>{children}</section></div>;
}
export function Pick<T extends string | number>({ label, value, options, onPick }: { label: string; value: T; options: [T, string, string?][]; onPick: (v: T) => void }) {
  return <fieldset className="pick"><legend>{label}</legend>{options.map(([v, name, sub]) => <button type="button" key={v} aria-pressed={v === value} onClick={() => onPick(v)}><b>{name}</b>{sub && <small>{sub}</small>}</button>)}</fieldset>;
}
// Extras unlock with finished courts, so there is always a next thing.
export function LookEditor() {
  const s = useStore(), { look, set } = s, hops = hopsNow(s), dots = (key: "skin" | "tee", list: string[], name: string) => <div className="dots" role="group" aria-label={name}>{list.map((c, i) => <button type="button" key={c} style={{ background: c }} aria-label={`${name} ${i + 1}`} aria-pressed={look[key] === i} onClick={() => set({ look: { ...look, [key]: i } })} />)}</div>;
  return <div className="stack">{dots("skin", SKIN, "Skin")}{dots("tee", TEE, "T-shirt")}
    <div className="chips" role="group" aria-label="Hair">{["Short", "Messy", "Long", "Bun"].map((h, i) => <button type="button" className="chip" key={h} aria-pressed={look.hair === i} onClick={() => set({ look: { ...look, hair: i } })}>{h}</button>)}</div>
    <div className="chips" role="group" aria-label="Extras">{EXTRA.map((h, i) => { const open = laps(hops) >= i; return <button type="button" className={"chip" + (open ? "" : " shut")} key={h} aria-pressed={look.extra === i} aria-disabled={!open} onClick={() => open && set({ look: { ...look, extra: i } })}>{h}{!open && ` · court ${i}`}</button>; })}</div></div>;
}
