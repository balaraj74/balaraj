'use client';
import { useEffect, useRef } from 'react';
import { useMotionValue, animate } from 'framer-motion';

// Each service uses the same closed set of rings. Varying the sweep,
// radius and cross section continuously keeps the transitions connected.
const profiles = [
  [3, 2, 78, 80, 1],
  [5, 3, 63, 49, 1.32],
  [2, 1, 96, 52, 0.62],
  [4, 2, 62, 111, 1.1],
];

export function Sculpture({ active }: { active: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const position = useMotionValue(0);
  useEffect(() => {
    const control = animate(position, active, {
      duration: matchMedia('(prefers-reduced-motion: reduce)').matches
        ? 0
        : 0.88,
      ease: [0.22, 0.76, 0.16, 1],
    });
    return () => control.stop();
  }, [active, position]);
  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    let frame = 0;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const draw = () => {
      frame = 0;
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || rect.bottom < 0 || rect.top > innerHeight) return;
      const progress = reduced.matches
        ? 0.5
        : (innerHeight - rect.top) / (innerHeight + rect.height);
      const value = position.get(),
        low = Math.floor(value),
        high = Math.ceil(value),
        mix = value - low;
      const pitch = 0.25 + progress * 0.95;
      const sin = Math.sin(pitch),
        cos = Math.cos(pitch);
      ctx.setTransform(canvas.width / 900, 0, 0, canvas.height / 640, 0, 0);
      ctx.clearRect(0, 0, 900, 640);
      ctx.lineWidth = 1.55;
      const point = (a: number, b: number, n: number) => {
        const [lobes, twist, thickness, wave, stretch] = profiles[n];
        const radius = 223 + thickness * Math.cos(b + twist * a);
        const x = radius * Math.cos(a);
        const y =
          stretch * 75 * Math.sin(b + twist * a) +
          wave * Math.cos(lobes * a + progress * 5);
        const z = radius * Math.sin(a);
        const zoom = 1350 / (1350 - z * cos + y * sin);
        return [
          450 + x * zoom,
          290 + (z * sin + y * cos) * 0.81 * zoom - x * 0.18,
        ];
      };
      for (let strand = 0; strand < 56; strand++) {
        ctx.beginPath();
        const b = (strand * Math.PI) / 28;
        for (let i = 0; i <= 160; i++) {
          const a = (i * Math.PI) / 80;
          const [x, y] = point(a, b, low);
          const [u, v] = mix ? point(a, b, high) : [x, y];
          ctx.lineTo(x + (u - x) * mix, y + (v - y) * mix);
        }
        ctx.strokeStyle = 'rgba(44,94,234,' + (0.62 + 0.26 * Math.cos(b)) + ')';
        ctx.stroke();
      }
    };
    const queue = () => {
      if (!frame) frame = requestAnimationFrame(draw);
    };
    const unsubscribe = position.on('change', queue);
    const observer = new ResizeObserver(() => {
      canvas.width = Math.min(
        1800,
        Math.round(canvas.clientWidth * devicePixelRatio),
      );
      canvas.height = Math.round((canvas.width * 640) / 900);
      queue();
    });
    observer.observe(canvas);
    window.addEventListener('scroll', queue, { passive: true });
    reduced.addEventListener('change', queue);
    return () => {
      unsubscribe();
      observer.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', queue);
      reduced.removeEventListener('change', queue);
    };
  }, [position]);
  return (
    <canvas
      className="service-shape"
      width="900"
      height="640"
      aria-hidden
      ref={ref}
    />
  );
}
