import { useEffect, useMemo, useRef } from 'react';
import type { Day } from '../../github';

/**
 * Contribution calendar with a snake that slides around the grid eating commit squares.
 * Greedy route to the nearest uneaten square; when there is little to eat it also visits
 * a few waypoints so it keeps roaming. Grows as it eats, exits right, the grid refills, loop.
 */

export const LEVELS = ['#161925', '#1f2a6e', '#2f3fbd', '#4d5bff', '#a3abff'];
const CELL = 12, GAP = 4, STEP = CELL + GAP, TOP = 22;
const MAX_LEN = 14, SPEED = 8.5;

const rng = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

type Cell = Day & { c: number; r: number };

function buildLayout(days: Day[]) {
  const [y, m, d] = days[0].date.split('-').map(Number);
  const offset = new Date(y, m - 1, d).getDay();
  const cells: Cell[] = days.map((day, i) => ({ ...day, c: Math.floor((i + offset) / 7), r: (i + offset) % 7 }));
  const cols = cells[cells.length - 1].c + 1;
  const months: { c: number; label: string }[] = [];
  let last = -1;
  cells.forEach(cell => {
    const mo = Number(cell.date.slice(5, 7)) - 1;
    if (mo !== last && (cell.r === 0 || cell === cells[0])) {
      const c = cell.r === 0 ? cell.c : cell.c + 1;
      if (!months.length || c - months[months.length - 1].c >= 3) months.push({ c, label: MONTHS[mo] });
      last = mo;
    }
  });
  return { cells, cols, months };
}

function buildRoute(cells: Cell[], cols: number) {
  const at = new Map<number, number>();
  cells.forEach((cell, i) => at.set(cell.c * 7 + cell.r, i));
  const food = new Set(cells.map((cell, i) => (cell.level > 0 ? i : -1)).filter(i => i >= 0));
  const rand = rng(cells.length * 31 + food.size);
  const waypoints: number[] = [];
  while (food.size + waypoints.length < 12) waypoints.push(Math.floor(rand() * cells.length));

  const path: [number, number][] = [];
  const eats: { at: number; cell: number }[] = [];
  let c = -3, r = 3, flip = false;
  const push = (nc: number, nr: number) => {
    c = nc;
    r = nr;
    path.push([c, r]);
    const idx = at.get(c * 7 + r);
    if (idx !== undefined && food.has(idx)) {
      food.delete(idx);
      eats.push({ at: path.length - 1, cell: idx });
    }
  };
  const goTo = (tc: number, tr: number) => {
    const horizFirst = flip ? Math.abs(tc - c) >= Math.abs(tr - r) : Math.abs(tc - c) < Math.abs(tr - r);
    flip = !flip;
    const h = () => { while (c !== tc) push(c + Math.sign(tc - c), r); };
    const v = () => { while (r !== tr) push(c, r + Math.sign(tr - r)); };
    if (horizFirst) { h(); v(); } else { v(); h(); }
  };
  push(c, r);
  const pending = new Set(waypoints);
  while (food.size || pending.size) {
    let best = -1, bestD = Infinity, isFood = false;
    food.forEach(i => { const d = Math.abs(cells[i].c - c) + Math.abs(cells[i].r - r); if (d < bestD) { bestD = d; best = i; isFood = true; } });
    pending.forEach(i => { const d = Math.abs(cells[i].c - c) + Math.abs(cells[i].r - r) + 2; if (d < bestD) { bestD = d; best = i; isFood = false; } });
    if (!isFood) pending.delete(best);
    goTo(cells[best].c, cells[best].r);
    if (path.length > 4000) break;
  }
  goTo(cols + MAX_LEN + 2, r);
  return { path, eats };
}

export default function SnakeGraph({ days }: { days: Day[] }) {
  const { cells, cols, months } = useMemo(() => buildLayout(days), [days]);
  const route = useMemo(() => buildRoute(cells, cols), [cells, cols]);
  const cellRefs = useRef<(SVGRectElement | null)[]>([]);
  const segRefs = useRef<(SVGRectElement | null)[]>([]);
  const eyes = useRef<(SVGCircleElement | null)[]>([]);
  const wrap = useRef<HTMLDivElement>(null);
  const W = cols * STEP, H = TOP + 7 * STEP;

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const { path, eats } = route;
    let visible = true;
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    if (wrap.current) io.observe(wrap.current);

    let p = 0, eaten = 0, next = 0, wait = 0, last = performance.now(), raf = 0;
    const end = path.length - 1 + MAX_LEN;
    const pos = (t: number) => {
      const tt = Math.max(0, Math.min(path.length - 1, t));
      const i = Math.floor(tt), f = tt - i;
      const a = path[i], b = path[Math.min(i + 1, path.length - 1)];
      return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
    };
    const refill = () => {
      cells.forEach((cell, i) => {
        const el = cellRefs.current[i];
        if (el) {
          el.style.transitionDelay = `${(cell.c / cols) * 0.6}s`;
          el.setAttribute('fill', LEVELS[cell.level]);
        }
      });
    };

    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      raf = requestAnimationFrame(tick);
      if (!visible) return;
      if (wait > 0) {
        wait -= dt;
        if (wait <= 0) { refill(); p = 0; eaten = 0; next = 0; }
        return;
      }
      p += dt * SPEED;
      while (next < eats.length && p >= eats[next].at) {
        const el = cellRefs.current[eats[next].cell];
        if (el) {
          el.style.transitionDelay = '0s';
          el.setAttribute('fill', '#ffc2a8');
          setTimeout(() => el.setAttribute('fill', LEVELS[0]), 90);
        }
        eaten++;
        next++;
      }
      const len = Math.min(4 + eaten, MAX_LEN);
      for (let s = 0; s < MAX_LEN; s++) {
        const el = segRefs.current[s];
        if (!el) continue;
        const t = p - s * 0.92;
        if (s >= len || t < 0) { el.setAttribute('opacity', '0'); continue; }
        const [x, y] = pos(t);
        const size = s === 0 ? CELL + 1 : CELL - 1 - (s / len) * 2.5;
        el.setAttribute('x', String(x * STEP + (CELL - size) / 2));
        el.setAttribute('y', String(TOP + y * STEP + (CELL - size) / 2));
        el.setAttribute('width', String(size));
        el.setAttribute('height', String(size));
        el.setAttribute('opacity', String(s === 0 ? 1 : 1 - (s / len) * 0.55));
      }
      // eyes look where the head is going
      const [hx, hy] = pos(p), [bx, by] = pos(p - 0.35);
      let dx = hx - bx, dy = hy - by;
      const m = Math.hypot(dx, dy) || 1;
      dx /= m; dy /= m;
      const cx = hx * STEP + CELL / 2, cy = TOP + hy * STEP + CELL / 2;
      [-1, 1].forEach((side, k) => {
        const e = eyes.current[k];
        if (!e) return;
        e.setAttribute('cx', String(cx + dx * 2.6 - dy * side * 3));
        e.setAttribute('cy', String(cy + dy * 2.6 + dx * side * 3));
        e.setAttribute('opacity', p > 0 ? '1' : '0');
      });
      if (p >= end) wait = 1.4;
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      refill();
    };
  }, [route, cells, cols]);

  return (
    <div ref={wrap} className="scroll -mx-1 px-1 pb-2" style={{ direction: 'rtl' }}>
      <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} className="block max-w-none" style={{ direction: 'ltr', minWidth: W }} role="img" aria-label={`Contribution calendar: ${days.reduce((n, d) => n + d.count, 0)} contributions in the last year`}>
        {months.map(mo => (
          <text key={`${mo.c}-${mo.label}`} x={mo.c * STEP} y={12} fill="#7d8296" fontSize="11" fontFamily="IBM Plex Mono, monospace">
            {mo.label}
          </text>
        ))}
        {cells.map((cell, i) => (
          <rect
            key={cell.date}
            ref={el => { cellRefs.current[i] = el; }}
            x={cell.c * STEP}
            y={TOP + cell.r * STEP}
            width={CELL}
            height={CELL}
            rx={3}
            fill={LEVELS[cell.level]}
            style={{ transition: 'fill .4s ease' }}
          >
            <title>{`${cell.count} contribution${cell.count === 1 ? '' : 's'} on ${cell.date}`}</title>
          </rect>
        ))}
        <g style={{ filter: 'drop-shadow(0 0 5px rgba(255,106,61,.75))' }} aria-hidden>
          {Array.from({ length: MAX_LEN }, (_, s) => MAX_LEN - 1 - s).map(s => (
            <rect key={s} ref={el => { segRefs.current[s] = el; }} rx={s === 0 ? 4.5 : 3.5} fill={s === 0 ? '#ff8a5c' : '#ff6a3d'} opacity={0} width={0} height={0} />
          ))}
          {[0, 1].map(k => (
            <circle key={k} ref={el => { eyes.current[k] = el; }} r={1.3} fill="#140a06" opacity={0} />
          ))}
        </g>
      </svg>
    </div>
  );
}
