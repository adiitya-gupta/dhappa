// Bunk, the voice in your head that makes excuses. A speech bubble with a face.
export type Mood = "sly" | "sad" | "shock" | "beaten" | "happy" | "sleepy";
export function Bunk({ mood = "sly", size = 96, color = "var(--c-coral)" }: { mood?: Mood; size?: number; color?: string }) {
  const L = "#1B1028", eye = (x: number) => mood === "beaten" ? <path key={x} d={`M${x - 5} 40l10 9M${x + 5} 40l-10 9`} />
    : mood === "sleepy" || mood === "happy" ? <path key={x} d={mood === "happy" ? `M${x - 6} 46q6 -9 12 0` : `M${x - 6} 43q6 6 12 0`} />
    : <g key={x} stroke="none"><ellipse cx={x} cy="44" rx="7.500" ry={mood === "shock" ? 10 : 8.500} fill="#fff" stroke={L} strokeWidth="2.600" /><circle cx={x + (mood === "sly" ? 2.5 : 0)} cy={mood === "sad" ? 47 : 44} r={mood === "shock" ? 2.4 : 3.8} fill={L} /></g>;
  return <svg className={`bunk ${mood}`} width={size} height={size} viewBox="0 0 110 104" aria-hidden="true">
    <path d="M26 8h56q20 0 20 20v32q0 20 -20 20H52L32 98q-3 2 -3 -2V80h-3Q8 80 8 60V28Q8 8 26 8z" fill={color} stroke={L} strokeWidth="3.600" strokeLinejoin="round" />
    <path d="M18 30q0 -12 12 -12h14" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" opacity=".55" />
    <g fill="none" stroke={L} strokeWidth="3.400" strokeLinecap="round" strokeLinejoin="round">{eye(42)}{eye(70)}
      {mood === "sly" && <><path d="M33 32l16 3M62 34l17 -5" /><path d="M46 62q12 7 22 -4" /></>}
      {mood === "sad" && <><path d="M33 34l15 -4M64 30l15 4" /><path d="M47 65q9 -8 18 0" /></>}
      {mood === "shock" && <ellipse cx="56" cy="65" rx="5" ry="6.500" fill={L} />}
      {mood === "beaten" && <path d="M44 64q6 -6 12 0t12 0" />}
      {mood === "happy" && <path d="M44 58q12 15 24 0z" fill="#fff" />}
      {mood === "sleepy" && <><ellipse cx="56" cy="62" rx="4" ry="3" /><path d="M88 20h9l-9 10h9" /></>}
    </g></svg>;
}
