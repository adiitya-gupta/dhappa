import { useEffect, useRef } from "react";
import { reduced } from "./Person";
export function Confetti() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (reduced()) return; const cv = ref.current!, w = (cv.width = cv.offsetWidth), h = (cv.height = cv.offsetHeight), c = cv.getContext("2d")!, colors = ["#FF5D47", "#FFC531", "#FF8FBC", "#14A085", "#5BB8FF"];
    const bits = Array.from({ length: 90 }, (_, i) => ({ x: w / 2, y: h * .3, vx: (Math.random() - .5) * 11, vy: -Math.random() * 10 - 2, r: Math.random() * 6, s: 6 + Math.random() * 7, c: colors[i % 5] })); let id = 0, n = 0;
    const go = () => { c.clearRect(0, 0, w, h); for (const b of bits) { b.x += b.vx; b.y += b.vy; b.vy += .3; b.vx *= .985; b.r += .12; c.save(); c.translate(b.x, b.y); c.rotate(b.r); c.fillStyle = b.c; c.fillRect(-b.s / 2, -b.s / 4, b.s, b.s / 2); c.restore(); } if (n++ < 170) id = requestAnimationFrame(go); else c.clearRect(0, 0, w, h); };
    go(); return () => cancelAnimationFrame(id);
  }, []);
  return <canvas ref={ref} className="confetti" aria-hidden="true" />;
}
