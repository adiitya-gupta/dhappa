// On-device text model: Naive Bayes over 3-letter pieces.
// "thak gaya" and "thakk gya" share many pieces, so messy Hinglish spelling still works.
import { EXAMPLES, needsRest, type Kind } from "./excuses";

type Guess = { kind: Kind | "other" | "rest"; sure: number };
const pieces = (t: string) => {
  const words = t.toLowerCase().replace(/[^a-z0-9 ]/g, " ").replace(/(.)\1+/g, "$1").split(/\s+/).filter(Boolean);
  return words.flatMap((w) => { const s = `_${w}_`; return [s, ...Array.from({ length: Math.max(1, s.length - 2) }, (_, i) => s.slice(i, i + 3))]; });
};

export function train(examples: Record<string, string[]>) {
  const count: Record<string, Map<string, number>> = {}, total: Record<string, number> = {}, vocab = new Set<string>();
  for (const [kind, list] of Object.entries(examples)) {
    count[kind] = new Map(); total[kind] = 0;
    for (const p of list.flatMap(pieces)) { count[kind].set(p, (count[kind].get(p) ?? 0) + 1); total[kind]++; vocab.add(p); }
  }
  return (text: string) => {
    const known = pieces(text).filter((p) => vocab.has(p));
    if (known.length < 2) return { kind: "other", sure: 0 };
    const score = Object.keys(count).map((k) => ({ k, s: known.reduce((a, p) => a + Math.log(((count[k].get(p) ?? 0) + 0.3) / (total[k] + 0.3 * vocab.size)), 0) })).sort((a, b) => b.s - a.s);
    return { kind: score[0].k, sure: 1 / score.reduce((a, x) => a + Math.exp(x.s - score[0].s), 0) };
  };
}

const model = train(EXAMPLES);
export function readExcuse(text: string): Guess {
  if (needsRest(text)) return { kind: "rest", sure: 1 };
  if (/no (excuse|bahana)|koi bahana nahi/i.test(text)) return { kind: "none", sure: 1 };
  const g = model(text) as Guess;
  return g.sure < 0.5 ? { kind: "other", sure: g.sure } : g;
}
