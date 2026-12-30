// Plan B: "If this happens, I will do that." Decided before the bad day, so there is nothing to think about on it.
import type { What } from "../../shared/toli";
import type { MoveId } from "./moves";

export type When = "time" | "tired" | "weather" | "mood" | "alone" | "place" | "food" | "tomorrow" | "other";
export type Step = { id: string; name: string; will: string; m: number; k: What; moves?: MoveId[] };
export type Plan = { when: When; step: string; used: number };

export const WHENS: Record<When, { chip: string; when: string }> = {
  time: { chip: "Class or work runs late", when: "class or work runs late" }, tired: { chip: "Too tired", when: "I feel too tired" }, weather: { chip: "Bad weather", when: "the weather is bad" },
  mood: { chip: "No mood", when: "I'm not in the mood" }, alone: { chip: "Nobody to go with", when: "nobody can come with me" }, place: { chip: "Can't get there", when: "I can't get to the gym or ground" },
  food: { chip: "Just ate", when: "I just ate" }, tomorrow: { chip: '"Kal se pakka"', when: 'I say "kal se pakka"' }, other: { chip: "Something else", when: "something else comes up" },
};
export const STEPS: Step[] = [
  { id: "call", name: "Walk on a call", will: "walk 5 minutes while on a call", m: 5, k: "walk" }, { id: "walk", name: "Walk outside", will: "walk outside for 5 minutes", m: 5, k: "walk" },
  { id: "bed", name: "Stretch by my bed", will: "stretch by my bed for 2 minutes", m: 2, k: "home", moves: ["side", "press", "twist", "hinge"] }, { id: "song", name: "Dance to one song", will: "dance to one song", m: 3, k: "dance", moves: ["jack", "punch", "side", "twist"] },
  { id: "stairs", name: "Take the stairs", will: "climb the stairs for 3 minutes", m: 3, k: "stairs" }, { id: "room", name: "Move in my room", will: "move in my room for 2 minutes", m: 2, k: "home", moves: ["squat", "press", "knee", "punch"] },
  { id: "corridor", name: "Walk the corridor", will: "walk the corridor for 2 minutes", m: 2, k: "walk" }, { id: "one", name: "Stand and stretch", will: "stand up and move for 1 minute", m: 1, k: "home", moves: ["side", "calf"] },
];
export const stepOf = (id: string) => STEPS.find((s) => s.id === id) ?? STEPS[5];
export const FITS: Record<When, string[]> = { time: ["call", "stairs", "room"], tired: ["bed", "one", "corridor"], weather: ["corridor", "song", "room"], mood: ["song", "call", "one"], alone: ["call", "song", "walk"], place: ["room", "walk", "stairs"], food: ["walk", "corridor", "one"], tomorrow: ["one", "room", "walk"], other: ["one", "walk", "bed"] };
export const sentence = (p: { when: When; step: string }) => `If ${WHENS[p.when].when}, I'll ${stepOf(p.step).will}.`;
