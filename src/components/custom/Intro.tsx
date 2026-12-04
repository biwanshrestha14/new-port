import { useEffect, useRef, useState } from 'react';
import { markIntroDone } from '../../intro';

/**
 * First-load intro.
 * Particles swirl in and assemble the monogram while a counter tracks real loading (fonts + page load,
 * with a minimum so it never flashes). At 100 the particles stream into a vertical laser beam and the
 * screen splits open from that beam like two doors, revealing the site.
 */

const STATUS: [number, string][] = [
  [0, 'Booting creative engine'],
  [14, 'Loading typefaces'],
  [32, 'Compiling shaders'],
  [52, 'Charging the laser'],
  [70, 'Folding paper planes'],
  [86, 'Waking the snake'],
  [100, 'Ready']
];
const SEEN_KEY = 'bs-intro-seen';

type P = { x: number; y: number; vx: number; vy: number; tx: number; ty: number; bx: number; by: number; d: number; s: number; c: string; px: number; py: number };

const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(Math.max((x - a) / (b - a), 0), 1);
  return t * t * (3 - 2 * t);
};

function sampleMonogram(text: string, w: number, h: number, n: number) {
  const c = document.createElement('canvas');
  const g = c.getContext('2d');
  if (!g) return [];
  g.font = `800 100px Syne, "Inter Tight", system-ui, sans-serif`;
  const per100 = Math.max(g.measureText(text).width, 1);
  const size = Math.min((w * (w < 640 ? 0.8 : 0.62) * 100) / per100, h * 0.4, 360);
  c.width = Math.ceil((per100 * size) / 100 + size * 0.3);
  c.height = Math.ceil(size * 1.1);
  g.fillStyle = '#fff';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.font = `800 ${size}px Syne, "Inter Tight", system-ui, sans-serif`;
  g.fillText(text, c.width / 2, c.height / 2 + size * 0.04);
  const data = g.getImageData(0, 0, c.width, c.height).data;
  const step = Math.max(2, Math.round(size / 95));
  const pts: [number, number][] = [];
  for (let y = 0; y < c.height; y += step)
    for (let x = 0; x < c.width; x += step) if (data[(y * c.width + x) * 4 + 3] > 140) pts.push([x - c.width / 2, y - c.height / 2]);
  for (let i = pts.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pts[i], pts[j]] = [pts[j], pts[i]];
  }
  return Array.from({ length: n }, (_, i) => pts[i % Math.max(pts.length, 1)] ?? [0, 0]);
}

export default function Intro({ monogram = 'BS', name = 'Biwan Shrestha', place = 'Lalitpur' }: { monogram?: string; name?: string; place?: string }) {
  const [gone, setGone] = useState(false);
  const [phase, setPhase] = useState<'load' | 'beam' | 'open'>('load');
  const canvas = useRef<HTMLCanvasElement>(null);
  const counter = useRef<HTMLSpanElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const status = useRef<HTMLSpanElement>(null);
  const skip = useRef(false);
  const [clock, setClock] = useState('');

  useEffect(() => {
    document.getElementById('boot')?.remove();
    const html = document.documentElement;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) {
      markIntroDone();
      setGone(true);
      return;
    }
    let seen = false;
    try {
      seen = localStorage.getItem(SEEN_KEY) === '1';
      localStorage.setItem(SEEN_KEY, '1');
    } catch {
      /* storage unavailable: treat as first visit */
    }
    html.style.overflow = 'hidden';
    try {
      setClock(new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Kathmandu' }).format(new Date()) + ' NPT');
    } catch {
      setClock('');
    }

    const cv = canvas.current!;
    const ctx = cv.getContext('2d')!;
    let W = 0, H = 0, dpr = 1;
    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = window.innerWidth;
      H = window.innerHeight;
      cv.width = W * dpr;
      cv.height = H * dpr;
      cv.style.width = `${W}px`;
      cv.style.height = `${H}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const N = W < 640 ? 1100 : 2300;
    const palette = ['#ffffff', '#c9cfff', '#8f9bff', '#4d5bff', '#4d5bff', '#6f7cff'];
    const ps: P[] = Array.from({ length: N }, () => {
      const a = Math.random() * Math.PI * 2, r = Math.max(W, H) * (0.35 + Math.random() * 0.5);
      const x = W / 2 + Math.cos(a) * r, y = H / 2 + Math.sin(a) * r;
      return { x, y, px: x, py: y, vx: 0, vy: 0, tx: W / 2, ty: H / 2, bx: 0, by: 0, d: Math.random() * 0.4, s: 1 + Math.random() * 1.7, c: Math.random() < 0.04 ? '#ff7a4d' : palette[Math.floor(Math.random() * palette.length)] };
    });
    let haveTargets = false;
    const setTargets = () => {
      const pts = sampleMonogram(monogram, W, H, N);
      const cx = W / 2, cy = H * (W < 640 ? 0.4 : 0.44);
      ps.forEach((p, i) => {
        p.bx = pts[i][0];
        p.by = pts[i][1];
        p.tx = cx + p.bx;
        p.ty = cy + p.by;
      });
      haveTargets = true;
    };

    // real loading signals
    let fontsDone = false, loadDone = document.readyState === 'complete';
    setTargets();
    Promise.race([document.fonts?.ready ?? Promise.resolve(), new Promise(r => setTimeout(r, 2500))]).then(() => {
      fontsDone = true;
      setTargets();
    });
    const onLoad = () => (loadDone = true);
    window.addEventListener('load', onLoad);

    const mouse = { x: -9999, y: -9999 };
    const onMove = (e: PointerEvent) => { mouse.x = e.clientX; mouse.y = e.clientY; };
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') skip.current = true; };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('keydown', onKey);
    const onResize = () => { resize(); if (haveTargets) setTargets(); };
    window.addEventListener('resize', onResize);

    const MIN = seen ? 1.3 : 3.4;
    const start = performance.now();
    let last = start, p = 0, raf = 0, exitAt = 0, statusIdx = -1, stage: 'load' | 'beam' | 'open' = 'load';
    const timers: number[] = [];

    const frame = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const t = (now - start) / 1000;
      const ready = (fontsDone && loadDone) || t > 7 || skip.current;
      const pace = skip.current ? 1 : Math.min(t / MIN, 1);
      const target = ready ? pace * 100 : Math.min(pace * 100, 88 + Math.min(t, 6));
      p += (target - p) * (1 - Math.exp(-dt * (skip.current ? 14 : 5)));
      if (ready && pace >= 1 && p > 99.5) p = 100;

      if (counter.current) counter.current.textContent = String(Math.floor(p)).padStart(3, '0');
      if (bar.current) bar.current.style.transform = `scaleX(${p / 100})`;
      let si = 0;
      STATUS.forEach(([at], i) => { if (p >= at) si = i; });
      if (si !== statusIdx && status.current) {
        statusIdx = si;
        status.current.textContent = STATUS[si][1];
      }

      if (p >= 100 && stage === 'load') {
        stage = 'beam';
        exitAt = t;
        setPhase('beam');
        ps.forEach(q => { q.d = Math.random(); });
        timers.push(window.setTimeout(() => { stage = 'open'; setPhase('open'); markIntroDone(); }, 520));
        timers.push(window.setTimeout(() => { html.style.overflow = ''; setGone(true); }, 1600));
      }

      // particles
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = stage === 'load' ? 'rgba(6,7,11,0.42)' : 'rgba(6,7,11,0.22)';
      ctx.fillRect(0, 0, W, H);
      const prog = p / 100;
      // soft halo behind the monogram as it forms
      const halo = stage === 'load' ? smooth(0.35, 0.75, prog) : Math.max(0, 1 - (t - exitAt) * 2.5);
      if (halo > 0.01) {
        const cy = H * (W < 640 ? 0.4 : 0.44);
        const rg = ctx.createRadialGradient(W / 2, cy, 0, W / 2, cy, Math.min(W, H) * 0.42);
        rg.addColorStop(0, `rgba(77,91,255,${0.1 * halo})`);
        rg.addColorStop(1, 'rgba(77,91,255,0)');
        ctx.fillStyle = rg;
        ctx.fillRect(0, 0, W, H);
      }
      ctx.globalCompositeOperation = 'lighter';
      const sinceExit = stage === 'load' ? 0 : t - exitAt;
      const k = dt * 60;
      for (const q of ps) {
        q.px = q.x;
        q.py = q.y;
        if (stage === 'load') {
          // each particle settles into the monogram at its own moment; fully formed around 65%
          const f = haveTargets ? smooth(0, 1, (prog * 1.7 - q.d) * 2.6) : 0;
          const dx = W / 2 - q.x, dy = H / 2 - q.y;
          const dist = Math.hypot(dx, dy) || 1;
          // free particles orbit the centre (tangent + gentle pull), settled ones spring to their spot
          const free = 1 - f;
          const wantX = (-dy / dist) * 3.2 + (dx / dist) * 1.1;
          const wantY = (dx / dist) * 3.2 + (dy / dist) * 1.1;
          q.vx += (wantX - q.vx) * 0.06 * k * free + (q.tx - q.x) * 0.07 * k * f;
          q.vy += (wantY - q.vy) * 0.06 * k * free + (q.ty - q.y) * 0.07 * k * f;
          // a soft shimmer once in place
          q.vx += Math.sin(t * 2.2 + q.d * 40) * 0.03 * k * f;
          q.vy += Math.cos(t * 2.6 + q.d * 50) * 0.03 * k * f;
          const mx = q.x - mouse.x, my = q.y - mouse.y, md = Math.sqrt(mx * mx + my * my);
          if (md < 120) {
            const push = (1 - md / 120) * 2.6 * k;
            q.vx += (mx / (md || 1)) * push;
            q.vy += (my / (md || 1)) * push;
          }
          const damp = Math.pow(0.82 + 0.06 * free, k);
          q.vx *= damp;
          q.vy *= damp;
        } else {
          // stream into a vertical beam at the centre, staggered
          const go = smooth(0, 0.35, sinceExit - q.d * 0.25);
          const bx = W / 2 + (q.d - 0.5) * 6;
          q.vx += (bx - q.x) * 0.14 * go * k;
          q.vy += (-22 - q.d * 30) * go * 0.12 * k;
          q.vx *= Math.pow(0.78, k);
          q.vy *= Math.pow(0.92, k);
          if (q.y < -20) { q.y = H + 20; q.py = q.y; }
        }
        q.x += q.vx * k;
        q.y += q.vy * k;
        const speed = Math.hypot(q.x - q.px, q.y - q.py);
        ctx.strokeStyle = q.c;
        ctx.globalAlpha = stage === 'load' ? (speed > 3 ? 0.45 : 0.9) : Math.max(0, 1 - sinceExit * 0.9);
        if (speed > 3) {
          ctx.lineWidth = q.s;
          ctx.beginPath();
          ctx.moveTo(q.px, q.py);
          ctx.lineTo(q.x, q.y);
          ctx.stroke();
        } else {
          ctx.fillStyle = q.c;
          ctx.fillRect(q.x - q.s / 2, q.y - q.s / 2, q.s, q.s);
        }
      }
      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      timers.forEach(clearTimeout);
      window.removeEventListener('load', onLoad);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('resize', onResize);
      html.style.overflow = '';
    };
  }, [monogram]);

  if (gone) return null;
  const open = phase === 'open';

  return (
    <div className={`intro fixed inset-0 z-[10000] ${open ? 'pointer-events-none' : ''}`} role="status" aria-live="polite" aria-label="Loading portfolio">
      {/* doors */}
      <div className="intro-door intro-door-l" style={{ transform: open ? 'translateX(-101%)' : 'none' }} />
      <div className="intro-door intro-door-r" style={{ transform: open ? 'translateX(101%)' : 'none' }} />

      <div className="absolute inset-0 transition-opacity duration-500" style={{ opacity: open ? 0 : 1 }}>
        <canvas ref={canvas} className="absolute inset-0" aria-hidden />
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_40%,rgba(6,7,11,.85)_100%)]" />

        <div className="intro-ui absolute inset-x-0 top-0 flex items-center justify-between gap-4 px-[max(5vw,16px)] pt-6 text-[14px] text-muted">
          <span className="flex items-center gap-2.5">
            <span className="grid h-7 min-w-7 place-items-center rounded-md bg-ink px-1.5 text-[11px] font-extrabold text-bg">{monogram}</span>
            <span className="hidden sm:inline">{name} — Portfolio ’26</span>
          </span>
          <span className="tabular-nums">{place}{clock ? ` · ${clock}` : ''}</span>
        </div>

        <div className="intro-ui absolute inset-x-0 bottom-0 px-[max(5vw,16px)] pb-7">
          <div className="flex items-end justify-between gap-6">
            <div className="font-display font-extrabold leading-[.8] tracking-[-0.04em] text-ink">
              <span ref={counter} className="tabular-nums text-[clamp(4.5rem,15vw,12rem)]">000</span>
              <span className="ml-1 align-top text-[clamp(1.2rem,3vw,2rem)] text-laser">%</span>
            </div>
            <div className="grid justify-items-end gap-3 pb-2 text-right">
              <span ref={status} className="text-[15px] text-ink/80">{STATUS[0][1]}</span>
              <button
                type="button"
                onClick={() => (skip.current = true)}
                className="pointer-events-auto rounded-full border border-line px-4 py-2 text-[14px] text-muted transition hover:border-hot hover:text-ink"
              >
                Skip intro
              </button>
            </div>
          </div>
          <div className="relative mt-6 h-px w-full bg-white/10">
            <div ref={bar} className="intro-bar absolute inset-0 origin-left" style={{ transform: 'scaleX(0)' }} />
          </div>
        </div>
      </div>

      {/* the beam the doors open from */}
      <div className={`intro-beam ${phase !== 'load' ? 'is-on' : ''} ${open ? 'is-fading' : ''}`} aria-hidden />
    </div>
  );
}
