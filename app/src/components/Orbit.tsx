'use client';
import { useEffect, useRef, useState } from 'react';
import { Pause, Play } from 'lucide-react';
import { Euler, Vector3 } from 'three';

// A fluted annulus made of tapered blades. Three.js handles the 3D
// transforms. Painter-sorted faces keep the effect usable without WebGL.
export default function Orbit() {
  const ref = useRef<HTMLCanvasElement>(null);
  const [paused, setPaused] = useState(false);
  const angle = useRef(0);
  const tilt = useRef(0);
  const target = useRef(0);
  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)');
    const blades = 90,
      turn = (2 * Math.PI) / blades;
    const point = (a: number, r: number, z: number) =>
      new Vector3(r * Math.cos(a), r * Math.sin(a), z);
    const strips = Array.from({ length: blades }, (_, i) => {
      const a = turn * i;
      const r = 396 + 42 * Math.sin(a * 3 + 0.75) + 16 * Math.sin(5 * a);
      const z = 95 * Math.cos(3 * a + 0.8);
      const vertices = [
        point(a - 0.33, 210, -z * 0.6),
        point(a, r, z),
        point(a + turn * 0.65, r + 3, z + 17),
        point(a + turn * 0.7 - 0.33, 210, -z * 0.6 + 10),
      ];
      const next = a + turn;
      vertices.push(
        point(
          next,
          396 + 42 * Math.sin(next * 3 + 0.75) + 16 * Math.sin(5 * next),
          95 * Math.cos(3 * next + 0.8),
        ),
        point(next - 0.33, 210, -57 * Math.cos(3 * next + 0.8)),
      );
      return { vertices, world: vertices.map((v) => v.clone()), depth: 0 };
    });
    const rotation = new Euler();
    let visible = false,
      frame = 0,
      last = 0;
    const draw = (now: number) => {
      if (!paused && !reduce.matches) {
        if (last) angle.current += Math.min(65, now - last) * 0.000065;
        tilt.current += (target.current - tilt.current) * 0.08;
      }
      last = now;
      const t = angle.current;
      rotation.set(0.16 + 0.12 * Math.sin(t), tilt.current - 0.12, t, 'YXZ');
      for (const face of strips) {
        face.world.forEach((p, i) =>
          p.copy(face.vertices[i]).applyEuler(rotation),
        );
        face.depth = face.world[1].z;
      }
      strips.sort((a, b) => a.depth - b.depth);
      const scale = canvas.width / 1000;
      ctx.setTransform(scale, 0, 0, scale, canvas.width / 2, canvas.height / 2);
      ctx.clearRect(-500, -500, 1000, 1000);
      for (const { world, depth } of strips) {
        const [a, b, c, d, e, f] = world;
        const shadow = ctx.createLinearGradient(b.x, b.y, e.x, e.y);
        shadow.addColorStop(0, '#9bc7ff');
        shadow.addColorStop(1, '#0b2085');
        ctx.fillStyle = shadow;
        ctx.beginPath();
        for (const v of [c, e, f, d]) ctx.lineTo(v.x, v.y);
        ctx.closePath();
        ctx.fill();
        const light = 0.5 + 0.5 * Math.cos(Math.atan2(b.y, b.x) * 3 - 1.6 + t);
        const gradient = ctx.createLinearGradient(a.x, a.y, b.x, b.y);
        gradient.addColorStop(0, '#0b1968');
        gradient.addColorStop(0.56, '#2649ec');
        gradient.addColorStop(
          1,
          'hsl(' +
            (235 - light * 23) +
            ' 100% ' +
            (49 + light * 21 + depth * 0.04) +
            '%)',
        );
        ctx.beginPath();
        for (const v of [a, b, c, d]) ctx.lineTo(v.x, v.y);
        ctx.closePath();
        ctx.fillStyle = gradient;
        ctx.fill();
        ctx.strokeStyle = 'rgba(187,222,255,.6)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.lineTo(c.x, c.y);
        ctx.stroke();
      }
    };
    const tick = (now: number) => {
      if (now - last > 32) draw(now);
      frame = requestAnimationFrame(tick);
    };
    const sync = () => {
      cancelAnimationFrame(frame);
      last = 0;
      draw(performance.now());
      if (visible && !paused && !reduce.matches && !document.hidden)
        frame = requestAnimationFrame(tick);
    };
    const resize = new ResizeObserver(() => {
      canvas.width = canvas.height = Math.min(
        1600,
        Math.ceil(canvas.clientWidth * devicePixelRatio),
      );
      sync();
    });
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    const pointer = (event: PointerEvent) => {
      target.current = (event.clientX / innerWidth - 0.5) * 0.55;
    };
    resize.observe(canvas);
    observer.observe(canvas);
    window.addEventListener('pointermove', pointer);
    document.addEventListener('visibilitychange', sync);
    reduce.addEventListener('change', sync);
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      observer.disconnect();
      window.removeEventListener('pointermove', pointer);
      document.removeEventListener('visibilitychange', sync);
      reduce.removeEventListener('change', sync);
    };
  }, [paused]);
  return (
    <>
      <canvas aria-hidden ref={ref} />
      <button
        className="orbit-toggle"
        onClick={() => setPaused(!paused)}
        aria-label={paused ? 'Play orbit animation' : 'Pause orbit animation'}
      >
        {paused ? <Play size={14} /> : <Pause size={14} />}
      </button>
    </>
  );
}
