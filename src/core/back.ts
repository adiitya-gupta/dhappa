// The phone's Back button. Every page and pop-up you open is one step in the browser's history, and Back undoes the last one.
import { useEffect, useRef } from "react";
import type { Route } from "../ui/parts";

let trail: Route[] = [{ to: "today" }], layers: (() => void)[] = [], show: (r: Route) => void = () => {};
const depth = () => trail.length - 1 + layers.length, SHORT = ["step", "game", "win"]; // Back never returns into a finished move or game

export function visit(r: Route) {
  const old = depth(), last = trail.length - 1, at = trail.findIndex((x) => x.to === r.to); layers = [];
  trail = at >= 0 ? [...trail.slice(0, at), r] : SHORT.includes(trail[last].to) ? [...trail.slice(0, last), r] : [...trail, r];
  if (depth() > old) history.pushState(depth(), ""); else if (depth() < old) history.go(depth() - old);
}
export const canGoBack = () => trail.length > 1;
export function startBack(onShow: (r: Route) => void) {
  show = onShow; history.replaceState(0, "");
  const f = (e: PopStateEvent) => { const d = Math.min(Number(e.state) || 0, depth()), page = trail.length;
    while (depth() > d && layers.length) layers.pop()!();
    if (depth() > d) trail = trail.slice(0, d + 1); if (trail.length !== page) show(trail[trail.length - 1]); };
  addEventListener("popstate", f); return () => removeEventListener("popstate", f);
}
// A pop-up or a setup step: Back closes it and stays on the same page.
export function openLayer(close: () => void) {
  layers.push(close); history.pushState(depth(), "");
  return () => { if (layers.includes(close)) { layers = layers.filter((l) => l !== close); history.back(); } };
}
export function useLayer(close: () => void) { const now = useRef(close); now.current = close; useEffect(() => openLayer(() => now.current()), []); }
