import { FOODS } from "../core/food";
const O = "#1B1028";
// A steel thali with bowls. Food appears where it belongs.
export function Thali({ items }: { items: string[] }) {
  const of = (g: string[]) => items.map((i) => FOODS.find((f) => f.id === i)!).filter((f) => g.includes(f.group));
  const bowl = (x: number, y: number, r: number, list: { id: string; color: string }[]) => <g key={`${x}${y}`}><circle cx={x} cy={y} r={r} fill="#EDEFF4" stroke={O} strokeWidth="3" /><circle cx={x} cy={y} r={r - 6} fill="#C9CDD8" />
    {list.slice(0, 3).map((f, i, all) => { const a = 360 / all.length, p = (d: number) => `${x + (r - 6) * Math.cos((d * Math.PI) / 180)} ${y + (r - 6) * Math.sin((d * Math.PI) / 180)}`; return <g key={f.id} className="plop">{all.length === 1 ? <circle cx={x} cy={y} r={r - 6} fill={f.color} /> : <path d={`M${x} ${y} L${p(i * a - 90)} A${r - 6} ${r - 6} 0 ${a > 180 ? 1 : 0} 1 ${p((i + 1) * a - 90)}Z`} fill={f.color} />}<circle cx={x - r * .3} cy={y - r * .25 + i * 4} r={r * .13} fill="#fff" opacity=".45" /></g>; })}</g>;
  const grain = of(["grain"]), water = of(["water"]).length, treat = of(["treat"]).length;
  return <svg className="thali" viewBox="0 0 320 236" role="img" aria-label={items.length ? `Your thali: ${items.map((i) => FOODS.find((f) => f.id === i)!.name).join(", ")}` : "An empty thali"}>
    <ellipse cx="138" cy="126" rx="112" ry="106" fill={O} opacity=".16" /><circle cx="138" cy="118" r="110" fill="#F7F8FB" stroke={O} strokeWidth="3.5" /><circle cx="138" cy="118" r="97" fill="#DFE2EA" />
    {bowl(84, 70, 34, of(["protein"]))}{bowl(162, 58, 30, of(["veg"]))}{bowl(212, 116, 27, of(["fresh"]))}
    <g stroke={O} strokeWidth="3" strokeLinejoin="round">{grain.map((f, i) => f.id === "rice" ? <path key={f.id} className="plop" d="M150 176q-6 -40 26 -42q34 2 28 42q-26 14 -54 0z" fill={f.color} /> : f.id === "roti" ? <g key={f.id} className="plop"><circle cx="98" cy="154" r="40" fill={f.color} /><g stroke="none" fill="#B97F3E" opacity=".7"><circle cx="86" cy="142" r="5" /><circle cx="110" cy="150" r="4" /><circle cx="94" cy="170" r="4.500" /></g></g> : <ellipse key={f.id} className="plop" cx={136 + i * 4} cy="186" rx="34" ry="17" fill={f.color} />)}
      {treat > 0 && <path className="plop" d="M132 126l22 -30 20 32z" fill="#E2843B" />}
      <path d="M262 128h46l-6 78h-34z" fill="#fff" />{water > 0 && <path className="plop" d="M265 146h40l-4.600 57h-30.800z" fill="#7CC6FF" stroke="none" />}<path d="M262 128h46l-6 78h-34z" fill="none" /></g>
  </svg>;
}
