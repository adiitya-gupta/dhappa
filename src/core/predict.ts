// The skip predictor. Logistic regression, trained on this phone from your own days.
// It answers one question: how likely is it that you miss this day?
import { addDays, dayNum, type Days } from "../../shared/toli";

const weekday = (d: string) => (dayNum(d) + 4) % 7; // 0 = Sunday
export const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
// Inputs: always 1, then the weekday as seven 0/1 switches, then "missed yesterday", then share of the last 7 days missed.
function inputs(d: string, gone: (d: string) => number) {
  const x = Array<number>(10).fill(0); x[0] = 1; x[1 + weekday(d)] = 1; x[8] = gone(addDays(d, -1));
  let n = 0; for (let i = 1; i <= 7; i++) n += gone(addDays(d, -i)); x[9] = n / 7 - .4; return x;
}
const sigmoid = (z: number) => 1 / (1 + Math.exp(-z)), dot = (a: number[], b: number[]) => a.reduce((s, v, i) => s + v * b[i], 0);

export type Forecast = { chance: number; days: number; why: string; ready: boolean };
export function train(days: Days, joined: string, today: string, hardDay = -1) {
  const start = dayNum(today) - dayNum(joined) > 56 ? addDays(today, -56) : joined, gone = (d: string) => (d < joined || d >= today || days[d] ? 0 : 1);
  const rows: { x: number[]; y: number }[] = []; for (let d = start; d < today; d = addDays(d, 1)) if (days[d]?.how !== "rest") rows.push({ x: inputs(d, gone), y: gone(d) });
  // Starting guess before there is data: 35% skip, more on the day you called hardest, more after a miss.
  const guess = Array<number>(10).fill(0); guess[0] = -.6; if (hardDay >= 0) guess[1 + hardDay] = 1; guess[8] = .4; guess[9] = .6;
  const w = [...guess], pull = 1.2, rate = .5 / Math.max(8, rows.length);
  for (let step = 0; step < 500; step++) { // gradient descent: nudge the weights to shrink the error
    const g = w.map((v, i) => pull * (v - guess[i])); // and stay near the guess while data is small
    for (const { x, y } of rows) { const err = sigmoid(dot(w, x)) - y; for (let i = 0; i < 10; i++) g[i] += err * x[i]; }
    for (let i = 0; i < 10; i++) w[i] -= rate * g[i];
  }
  return { w, rows: rows.length, chance: (d: string) => sigmoid(dot(w, inputs(d, gone))) };
}
export function forecast(days: Days, joined: string, today: string, hardDay: number): Forecast {
  const m = train(days, joined, today, hardDay), wd = weekday(today); let seen = 0, skipped = 0;
  for (let i = 7; i <= 28; i += 7) { const d = addDays(today, -i); if (d >= joined) { seen++; if (!days[d]) skipped++; } }
  const why = seen >= 2 && skipped ? `You missed ${skipped} of your last ${seen} ${DAYS[wd]}s.` : wd === hardDay ? `You told me ${DAYS[wd]}s are hard.` : !days[addDays(today, -1)] && addDays(today, -1) >= joined ? "You missed yesterday, so today matters more." : "Going by your last few weeks.";
  return { chance: m.chance(today), days: m.rows, why, ready: m.rows >= 10 || wd === hardDay };
}
// Average chance per weekday, for the chart.
export function week(days: Days, joined: string, today: string, hardDay: number) { const { w } = train(days, joined, today, hardDay); return DAYS.map((_, i) => sigmoid(w[0] + w[1 + i])); }

// Every break you came back from, oldest first, in full days missed.
export function breaks(days: Days, joined: string) {
  const list = Object.keys(days).filter((d) => d >= joined).sort(), out: number[] = []; for (let i = 1; i < list.length; i++) { const g = dayNum(list[i]) - dayNum(list[i - 1]) - 1; if (g > 0) out.push(g); } return out;
}
