export { damp, clamp, smooth } from './ease';
import { clamp } from './ease';
export const calm = () => matchMedia('(prefers-reduced-motion:reduce)').matches;

export const pointer = { x: 0, y: 0, gust: 0, last: -1e9, seen: false };
if (typeof window !== 'undefined') {
  const on = (e) => {
    const x = e.clientX / innerWidth * 2 - 1, y = 1 - e.clientY / innerHeight * 2;
    if (pointer.seen) pointer.gust = Math.min(1, pointer.gust + Math.hypot(x - pointer.x, y - pointer.y) * 1.1);
    Object.assign(pointer, { x, y, last: performance.now(), seen: true });
  };
  addEventListener('pointermove', on, { passive: true }); addEventListener('pointerdown', on, { passive: true });
}
export const idle = () => (performance.now() - pointer.last) / 1000;

/* Phones have no cursor. They get tilt where the browser gives it freely, and a slow wandering look where it doesn't. */
export const touch = typeof window !== 'undefined' && matchMedia('(hover:none)').matches;
const tilt = { on: false, x: 0, y: 0, b: null };
if (touch && !(typeof DeviceOrientationEvent !== 'undefined' && DeviceOrientationEvent.requestPermission)) addEventListener('deviceorientation', (e) => { if (e.gamma == null) return; tilt.b ??= e.beta; tilt.b += (e.beta - tilt.b) * .01; tilt.on = true; tilt.x = clamp(e.gamma / 24, -1, 1); tilt.y = clamp(-(e.beta - tilt.b) / 20, -1, 1); }, { passive: true });
export const gaze = (t) => { const free = touch && idle() > 1.6; if (!free) return { x: pointer.x, y: pointer.y, alone: idle() > 5 && !touch }; if (tilt.on) return { x: tilt.x, y: tilt.y, alone: false }; return { x: Math.sin(t * .42) * .62, y: .1 + Math.sin(t * .29 + 1) * .4, alone: t % 17 > 12 }; };
