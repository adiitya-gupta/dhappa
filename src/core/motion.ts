// Feels when you move. Uses the phone's motion sensor, or taps when there is no sensor.
import { useEffect, useRef, useState } from "react";
type AskMotion = { requestPermission?: () => Promise<string> };
let allowed = false; // some browsers answer "prompt" and still send motion data
export async function askMotion() {
  const D = (window as unknown as { DeviceMotionEvent?: AskMotion }).DeviceMotionEvent; if (!D) return;
  try { allowed = D.requestPermission ? (await D.requestPermission()) !== "denied" : true; } catch { allowed = false; }
}
// onMove gets a strength: 1 is one clear movement. sensor turns true once real motion data arrives.
export function useMotion(onMove: (strength: number) => void) {
  const ref = useRef(onMove), [sensor, setSensor] = useState(false); ref.current = onMove;
  useEffect(() => {
    if (!allowed) return; let smooth = 0, ticks = 0;
    const f = (e: DeviceMotionEvent) => {
      const a = e.acceleration; if (!a || a.x == null || a.y == null || a.z == null) return;
      if (++ticks === 5) setSensor(true);
      smooth = smooth * .6 + Math.hypot(a.x, a.y, a.z) * .4; if (ticks > 5) ref.current(smooth / 5);
    };
    addEventListener("devicemotion", f); return () => removeEventListener("devicemotion", f);
  }, []);
  // With a live sensor, touches are ignored (you are holding the phone) but a mouse or the space bar still works.
  return { sensor, tap: (e?: { pointerType?: string }) => { if (!sensor || e?.pointerType !== "touch") ref.current(1.5); } };
}
