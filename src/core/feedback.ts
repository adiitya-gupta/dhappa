// Voice, sounds, music and vibration.
import { useStore } from "./store";
let ctx: AudioContext | undefined;
export function wakeSound() { try { ctx ??= new AudioContext(); void ctx.resume(); } catch { /* no audio here */ } }
function tone(freq: number, at: number, len: number, type: OscillatorType = "triangle", vol = .16, to = freq * 1.5) {
  if (!ctx || !useStore.getState().sound) return; const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + at;
  o.type = type; o.frequency.setValueAtTime(freq, t); o.frequency.exponentialRampToValueAtTime(to, t + len);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + len); o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + len);
}
export const buzz = (p: number | number[]) => { navigator.vibrate?.(p); };
export function pop(step = 0) { buzz(18); tone(300 + Math.min(step, 40) * 14, 0, .12); }
export function cheer() { buzz([30, 40, 60]); [523, 659, 784, 1047].forEach((f, i) => tone(f, i * .09, .22)); }
export function oops() { buzz([80, 40, 80]); tone(220, 0, .3, "sawtooth", .1, 90); }
export function tick() { tone(880, 0, .05, "square", .05, 880); }
// A small dhol-like loop. One call plays one bar and returns its length in seconds.
export function bar(n: number) {
  const beat = .24, low = [0, 3, 4, 7], high = [2, 3, 6, 7], tune = [[392, 440, 523, 440], [523, 587, 659, 523]][n % 2];
  low.forEach((i) => tone(110, i * beat, .2, "sine", .4, 55)); high.forEach((i) => tone(420, i * beat, .06, "triangle", .14, 300)); tune.forEach((f, i) => tone(f, i * beat * 2, .2, "square", .035, f));
  return beat * 8;
}
export function say(t: string, rate = 1.1) {
  if (!useStore.getState().voice || !("speechSynthesis" in window)) return;
  speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.lang = "en-IN"; u.rate = rate; speechSynthesis.speak(u);
}
export const hush = () => { if ("speechSynthesis" in window) speechSynthesis.cancel(); };
