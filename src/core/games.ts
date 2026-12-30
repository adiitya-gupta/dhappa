export type GameId = "chidiya" | "statue" | "ludo";
export const GAMES: Record<GameId, { name: string; line: string; color: string; unit: string; how: [string, string]; party: boolean }> = {
  chidiya: { name: "Chidiya Ud", line: "If it flies, throw your arms up. If it doesn't, freeze.", color: "var(--c-sky)", unit: "caught", how: ["Hold your phone. When the thing can fly, throw both arms up.", "Tap the screen when the thing can fly."], party: true },
  statue: { name: "Statue!", line: "Dance till the music stops. Then don't move.", color: "var(--c-pink)", unit: "statues", how: ["Hold your phone and dance. When the music stops, copy the pose and freeze.", "Tap to the beat. When the music stops, take your hands off."], party: true },
  ludo: { name: "Ludo Run", line: "Roll the dice, do the moves, beat Bunk home.", color: "var(--c-green)", unit: "rolls", how: ["Your roll decides the reps. Do them and your token runs.", "Your roll decides the reps. Do them and your token runs."], party: false },
};
export const FLIES = ["Chidiya", "Tota", "Kabootar", "Titli", "Hawai jahaz", "Patang", "Machhar", "Helicopter", "Cheel", "Rocket", "Drone", "Ullu", "Madhumakkhi", "Gubbara"];
export const STAYS = ["Haathi", "Kutta", "Machhli", "Ghoda", "Kursi", "Auto", "Gaay", "Sher", "Bakri", "Cycle", "Samosa", "Kachhua", "Bandar", "Pressure cooker", "Oont", "Chappal"];
// Never more than three of the same kind in a row, so nobody can guess.
export function nextThing(last: { flies: boolean; name: string }[], random = Math.random) {
  const three = last.slice(-3), same = three.length === 3 && three.every((x) => x.flies === three[0].flies), flies = same ? !three[0].flies : random() < .55;
  const list = (flies ? FLIES : STAYS).filter((n) => !last.slice(-6).some((x) => x.name === n)); return { flies, name: list[Math.floor(random() * list.length)] };
}
export const speed = (round: number) => Math.max(1.15, 2.3 - round * .055); // seconds to react
export const gameOfDay = (d = new Date()): GameId => (["chidiya", "ludo", "statue"] as const)[Math.floor(d.getTime() / 864e5) % 3];
