/**
 * 动态氛围层（单 Canvas）：烟花 + 金色粒子
 * 一个 rAF 循环跑两套系统；DPR 上限 2（窄屏 1.5）；页面隐藏暂停；卸载清理。
 * prefers-reduced-motion：只画一帧静态星尘。
 */
import { useEffect, useRef } from 'react';

type RGB = [number, number, number];

interface Spark { x: number; y: number; px: number; py: number; vx: number; vy: number; life: number; max: number; size: number; color: RGB; glitter: boolean; }
interface Rocket { x: number; y: number; px: number; py: number; vx: number; vy: number; targetY: number; color: RGB; }
interface Dust { x: number; y: number; r: number; base: number; phase: number; twinkle: number; driftX: number; driftY: number; amp: number; }
interface Flake { x: number; y: number; r: number; vy: number; sway: number; phase: number; alpha: number; }

const GOLD: RGB = [255, 214, 130];
const CHAMPAGNE: RGB = [255, 236, 190];
const WARM: RGB = [255, 247, 228];
const RED: RGB = [255, 96, 90];
const ROSE: RGB = [255, 158, 120];

const pick = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];
const rand = (a: number, b: number) => a + Math.random() * (b - a);

export default function FestiveCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    let W = 0;
    let H = 0;
    let dust: Dust[] = [];
    const sparks: Spark[] = [];
    const rockets: Rocket[] = [];
    let snow: Flake[] = [];
    let snowSprite: HTMLCanvasElement | null = null;
    let nextBurst = 500;

    const makeDust = (w: number, h: number): Dust => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: rand(0.7, 2.3),
      base: rand(0.18, 0.62),
      phase: Math.random() * Math.PI * 2,
      twinkle: rand(0.6, 2.1),
      driftX: rand(-0.08, 0.08),
      driftY: Math.random() < 0.5 ? rand(-0.14, -0.03) : rand(0.03, 0.12),
      amp: rand(0.15, 0.7),
    });

    const resize = () => {
      W = window.innerWidth;
      H = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, W < 768 ? 1.5 : 2);
      canvas.width = Math.floor(W * dpr);
      canvas.height = Math.floor(H * dpr);
      canvas.style.width = `${W}px`;
      canvas.style.height = `${H}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = W < 480 ? 42 : W < 900 ? 68 : 96;
      dust = Array.from({ length: count }, () => makeDust(W, H));
      // 雪花：手机少一些、桌面多一些，大小/速度/透明度随机，呈「真实飘雪」的层次
      const snowCount = W < 480 ? 70 : W < 900 ? 110 : 150;
      snow = Array.from({ length: snowCount }, () => ({
        x: Math.random() * W,
        y: Math.random() * H,
        r: rand(1.1, 3.6),
        vy: rand(0.28, 1.05),
        sway: rand(0.35, 1.25),
        phase: Math.random() * Math.PI * 2,
        alpha: rand(0.35, 0.92),
      }));
      if (!snowSprite) {
        const c = document.createElement('canvas');
        c.width = 64;
        c.height = 64;
        const g = c.getContext('2d');
        if (g) {
          const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
          grad.addColorStop(0, 'rgba(255,255,255,1)');
          grad.addColorStop(0.42, 'rgba(255,255,255,0.72)');
          grad.addColorStop(1, 'rgba(255,255,255,0)');
          g.fillStyle = grad;
          g.fillRect(0, 0, 64, 64);
          snowSprite = c;
        }
      }
    };

    const explode = (x: number, y: number, color: RGB, big: boolean) => {
      const count = Math.round((big ? rand(110, 152) : rand(62, 100)) * (W < 480 ? 0.82 : 1));
      const speed = big ? rand(2.9, 4.7) : rand(1.8, 3.5);
      for (let i = 0; i < count; i++) {
        const ang = Math.random() * Math.PI * 2;
        const sp = speed * Math.pow(Math.random(), 0.55) + 0.25;
        const tint: RGB = Math.random() < 0.12 ? pick([RED, ROSE]) : Math.random() < 0.5 ? color : pick([GOLD, CHAMPAGNE, WARM]);
        const max = rand(1000, 2200);
        sparks.push({ x, y, px: x, py: y, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, life: max, max, size: rand(1.1, 2.9), color: tint, glitter: Math.random() < 0.3 });
      }
    };

    const launch = () => {
      const big = Math.random() < 0.3;
      const x = rand(W * 0.08, W * 0.92);
      const targetY = rand(H * 0.08, H * 0.34);
      rockets.push({ x, y: H + 6, px: x, py: H + 6, vx: rand(-0.35, 0.35), vy: -rand(7.4, 10.4) * (big ? 1.06 : 1), targetY, color: pick([GOLD, CHAMPAGNE, WARM, GOLD]) });
    };

    const drawSnow = (k: number, now: number) => {
      if (!snowSprite) return;
      for (const f of snow) {
        f.y += f.vy * k;
        f.x += Math.sin(now / 1800 + f.phase) * f.sway * 0.6 * k + f.vy * 0.22 * k;
        if (f.y > H + 8) {
          f.y = -8;
          f.x = Math.random() * W;
        }
        if (f.x > W + 8) f.x = -8;
        if (f.x < -8) f.x = W + 8;
        const d = f.r * 3.2;
        ctx.globalAlpha = f.alpha;
        ctx.drawImage(snowSprite, f.x - d / 2, f.y - d / 2, d, d);
      }
      ctx.globalAlpha = 1;
    };

    const drawDust = () => {
      for (const d of dust) {
        const tw = 0.55 + 0.45 * Math.sin(d.phase + d.twinkle * 0.9);
        const a = Math.max(0, Math.min(1, d.base * tw));
        ctx.beginPath();
        ctx.fillStyle = `rgba(255, 226, 156, ${a.toFixed(3)})`;
        ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
        ctx.fill();
        if (d.r > 1.7) {
          ctx.beginPath();
          ctx.fillStyle = `rgba(255, 236, 190, ${(a * 0.25).toFixed(3)})`;
          ctx.arc(d.x, d.y, d.r * 3.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    };

    resize();

    if (reduce) {
      ctx.clearRect(0, 0, W, H);
      drawDust();
      const onResizeStatic = () => { resize(); ctx.clearRect(0, 0, W, H); drawDust(); };
      window.addEventListener('resize', onResizeStatic);
      return () => window.removeEventListener('resize', onResizeStatic);
    }

    let raf = 0;
    let last = performance.now();
    let running = true;

    const frame = (now: number) => {
      if (!running) return;
      const dt = Math.min(34, now - last);
      last = now;
      const k = dt / 16.667;

      ctx.clearRect(0, 0, W, H);

      // 先画雪（正常混合，柔和的白色）
      ctx.globalCompositeOperation = 'source-over';
      drawSnow(k, now);

      ctx.globalCompositeOperation = 'lighter';

      for (const d of dust) {
        d.x += d.driftX * k + Math.sin(now / 2600 + d.phase) * d.amp * 0.06 * k;
        d.y += d.driftY * k;
        if (d.y < -12) d.y = H + 12;
        if (d.y > H + 12) d.y = -12;
        if (d.x < -12) d.x = W + 12;
        if (d.x > W + 12) d.x = -12;
      }
      drawDust();

      nextBurst -= dt;
      if (nextBurst <= 0) {
        launch();
        // 偶尔连发，形成热闹但不同步的节奏
        if (Math.random() < 0.5) window.setTimeout(() => running && launch(), 200);
        if (Math.random() < 0.28) window.setTimeout(() => running && launch(), 460);
        nextBurst = rand(380, 1100);
      }

      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i];
        r.px = r.x; r.py = r.y;
        r.x += r.vx * k;
        r.y += r.vy * k;
        r.vy += 0.085 * k;
        ctx.beginPath();
        ctx.strokeStyle = `rgba(${r.color[0]}, ${r.color[1]}, ${r.color[2]}, 0.85)`;
        ctx.lineWidth = 2;
        ctx.lineCap = 'round';
        ctx.moveTo(r.px, r.py);
        ctx.lineTo(r.x, r.y);
        ctx.stroke();
        ctx.beginPath();
        ctx.fillStyle = 'rgba(255, 244, 210, 0.95)';
        ctx.arc(r.x, r.y, 1.9, 0, Math.PI * 2);
        ctx.fill();
        if (r.y <= r.targetY || r.vy > -1.2) {
          explode(r.x, r.y, r.color, r.vy < -8.2);
          rockets.splice(i, 1);
        }
      }

      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.px = s.x; s.py = s.y;
        s.x += s.vx * k;
        s.y += s.vy * k;
        s.vx *= Math.pow(0.972, k);
        s.vy = s.vy * Math.pow(0.972, k) + 0.045 * k;
        s.life -= dt;
        if (s.life <= 0) { sparks.splice(i, 1); continue; }
        const t = s.life / s.max;
        let a = Math.min(1, t * 1.35) * 0.95;
        if (s.glitter) a *= 0.55 + 0.45 * Math.abs(Math.sin((s.life / 90) * Math.PI));
        ctx.beginPath();
        ctx.strokeStyle = `rgba(${s.color[0]}, ${s.color[1]}, ${s.color[2]}, ${a.toFixed(3)})`;
        ctx.lineWidth = s.size * Math.max(0.4, t);
        ctx.lineCap = 'round';
        ctx.moveTo(s.px, s.py);
        ctx.lineTo(s.x, s.y);
        ctx.stroke();
      }

      ctx.globalCompositeOperation = 'source-over';
      raf = requestAnimationFrame(frame);
    };

    raf = requestAnimationFrame(frame);

    const onResize = () => resize();
    const onVisibility = () => {
      if (document.hidden) { running = false; cancelAnimationFrame(raf); }
      else if (!running) { running = true; last = performance.now(); raf = requestAnimationFrame(frame); }
    };
    window.addEventListener('resize', onResize);
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      running = false;
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', onResize);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  return <canvas ref={canvasRef} aria-hidden="true" style={{ position: 'fixed', inset: 0, zIndex: 1, pointerEvents: 'none' }} />;
}
