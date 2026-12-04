import { useEffect, useRef, useState } from 'react';
import type { Project } from '../../data';

/** Drifting project rail: moves on its own, pauses on hover/focus, arrows + drag + keys to browse. Loops forever. */
export default function ProjectCarousel({ projects, footer }: { projects: Project[]; footer?: React.ReactNode }) {
  const rail = useRef<HTMLDivElement>(null);
  const paused = useRef(false);
  const holdUntil = useRef(0);
  const drag = useRef<{ x: number; left: number; moved: boolean } | null>(null);
  const [active, setActive] = useState(0);
  const loop = [...projects, ...projects, ...projects];

  useEffect(() => {
    const el = rail.current;
    if (!el) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let pos = 0, last = performance.now(), raf = 0, lastActive = -1;
    const setW = () => el.scrollWidth / 3;
    const start = () => {
      pos = setW();
      el.scrollLeft = pos;
    };
    start();
    const ro = new ResizeObserver(start);
    ro.observe(el);

    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const w = setW();
      if (Math.abs(el.scrollLeft - pos) > 2) pos = el.scrollLeft; // user scrolled
      if (!reduce && !paused.current && !drag.current && now > holdUntil.current) {
        pos += 34 * dt;
        el.scrollLeft = pos;
      }
      if (w > 0 && pos >= w * 2) { pos -= w; el.scrollLeft = pos; }
      if (w > 0 && pos < w * 0.5) { pos += w; el.scrollLeft = pos; }

      const mid = el.getBoundingClientRect().left + el.clientWidth / 2;
      let best = 0, bestD = Infinity;
      Array.from(el.children).forEach((c, i) => {
        const r = (c as HTMLElement).getBoundingClientRect();
        const d = Math.abs(r.left + r.width / 2 - mid);
        if (d < bestD) { bestD = d; best = i; }
      });
      if (best !== lastActive) { lastActive = best; setActive(best); }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, [projects.length]);

  const step = (dir: number) => {
    const el = rail.current;
    if (!el) return;
    const card = el.children[0] as HTMLElement | undefined;
    holdUntil.current = performance.now() + 1600;
    el.scrollBy({ left: dir * ((card?.offsetWidth ?? 320) + 20), behavior: 'smooth' });
  };

  return (
    <div>
      <div
        ref={rail}
        tabIndex={0}
        aria-label="Projects. Use the left and right arrow keys to browse."
        className="-mx-2 flex gap-5 overflow-x-auto px-2 pb-4 pt-3 outline-none [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        style={{ maskImage: 'linear-gradient(90deg, transparent, #000 6%, #000 94%, transparent)', WebkitMaskImage: 'linear-gradient(90deg, transparent, #000 6%, #000 94%, transparent)' }}
        onPointerEnter={() => (paused.current = true)}
        onPointerLeave={() => {
          paused.current = false;
          drag.current = null;
        }}
        onFocus={() => (paused.current = true)}
        onBlur={() => (paused.current = false)}
        onKeyDown={e => {
          if (e.key === 'ArrowRight') { e.preventDefault(); step(1); }
          if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); }
        }}
        onPointerDown={e => {
          if (e.pointerType !== 'mouse' || !rail.current) return;
          drag.current = { x: e.clientX, left: rail.current.scrollLeft, moved: false };
        }}
        onPointerMove={e => {
          const d = drag.current;
          if (!d || !rail.current) return;
          const dx = e.clientX - d.x;
          if (Math.abs(dx) > 4) d.moved = true;
          rail.current.scrollLeft = d.left - dx;
        }}
        onPointerUp={() => {
          holdUntil.current = performance.now() + 800;
          setTimeout(() => (drag.current = null), 0);
        }}
        onClickCapture={e => {
          if (drag.current?.moved) {
            e.preventDefault();
            e.stopPropagation();
          }
        }}
      >
        {loop.map((p, i) => {
          const on = i === active;
          return (
            <article
              key={`${p.id}-${i}`}
              aria-hidden={i < projects.length || i >= projects.length * 2}
              className={`group flex w-[min(340px,78vw)] shrink-0 select-none flex-col rounded-2xl border bg-[#0c0e16] p-6 transition-[transform,border-color,box-shadow] duration-500 ${
                on ? '-translate-y-2 border-hot/80 shadow-[0_24px_60px_-24px_rgba(255,106,61,.45)]' : 'border-white/10'
              }`}
            >
              <div className="flex items-center justify-between gap-3">
                <span className="text-[13px] font-medium text-hot">Web · {p.kind}</span>
                <span className={`text-lg transition-transform duration-300 group-hover:translate-x-1 ${on ? 'text-hot' : 'text-muted'}`} aria-hidden>→</span>
              </div>
              <h3 className="h-display mb-0 mt-4 text-[28px] leading-[1.08]">{p.title}</h3>
              <p className="mb-0 mt-3 text-[15px] text-muted">{p.blurb}</p>
              <div className="min-h-6 flex-1" />
              <div className="grid grid-cols-3 gap-3 border-t border-line pt-5">
                {p.facts.map(f => (
                  <div key={f.k}>
                    <p className="m-0 truncate text-[17px] font-semibold text-ink">{f.v}</p>
                    <p className="m-0 mt-0.5 text-[13px] text-muted">{f.k}</p>
                  </div>
                ))}
              </div>
              {p.code || p.demo ? (
                <div className="mt-5 flex gap-2">
                  {p.code && (
                    <a href={p.code} target="_blank" rel="noreferrer" draggable={false} tabIndex={on ? 0 : -1} className="cursor-target flex-1 rounded-lg border border-line py-2 text-center text-sm text-ink no-underline hover:border-hot" data-cursor-label="Code">
                      Code ↗
                    </a>
                  )}
                  {p.demo && (
                    <a href={p.demo} target="_blank" rel="noreferrer" draggable={false} tabIndex={on ? 0 : -1} className="cursor-target flex-1 rounded-lg bg-ink py-2 text-center text-sm font-semibold text-bg no-underline" data-cursor-label="Demo">
                      Demo ↗
                    </a>
                  )}
                </div>
              ) : (
                <div className="mt-5 flex items-center gap-2 rounded-lg border border-dashed border-white/15 px-3 py-2 text-sm text-muted">
                  <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" fill="currentColor" aria-hidden><path d="M12 2a5 5 0 0 0-5 5v3H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8a2 2 0 0 0-2-2h-1V7a5 5 0 0 0-5-5Zm-3 8V7a3 3 0 0 1 6 0v3H9Z" /></svg>
                  Client project · code is private
                </div>
              )}
            </article>
          );
        })}
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-6">
        <div className="min-w-0 flex-1">{footer}</div>
        <div className="flex gap-2">
          <button onClick={() => step(-1)} aria-label="Previous project" className="cursor-target grid h-12 w-12 place-items-center rounded-full border border-line text-xl text-ink transition hover:border-hot hover:text-hot" data-cursor-label="Prev">←</button>
          <button onClick={() => step(1)} aria-label="Next project" className="cursor-target grid h-12 w-12 place-items-center rounded-full border border-line text-xl text-ink transition hover:border-hot hover:text-hot" data-cursor-label="Next">→</button>
        </div>
      </div>
    </div>
  );
}
