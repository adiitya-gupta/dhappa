// "Install app": Android and Chrome give us a real prompt. iPhone has none, so we show the steps.
import { create } from "zustand";
type Ask = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };
const inApp = matchMedia("(display-mode: standalone)").matches || (navigator as { standalone?: boolean }).standalone === true;
export const isApple = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Mac/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
export const useInstall = create<{ ask: Ask | null; done: boolean }>(() => ({ ask: null, done: inApp }));
addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); useInstall.setState({ ask: e as Ask }); });
addEventListener("appinstalled", () => useInstall.setState({ ask: null, done: true }));
export async function install(): Promise<boolean> { // false: no prompt here, so show the steps
  const { ask } = useInstall.getState(); if (!ask) return false;
  useInstall.setState({ ask: null }); await ask.prompt(); await ask.userChoice; return true;
}
