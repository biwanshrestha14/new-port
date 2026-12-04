import { useEffect, useRef, type ReactNode } from 'react';

/** Original tilted 3D marquee: columns of tiles drifting in opposite directions on a tilted plane. */
export function Marquee3D({ columns }: { columns: ReactNode[][] }) {
  return (
    <div
      className="marquee-stage relative h-[560px] overflow-hidden sm:h-[680px]"
      style={{
        perspective: '1400px',
        maskImage: 'radial-gradient(ellipse 70% 65% at 50% 50%, #000 55%, transparent 100%)',
        WebkitMaskImage: 'radial-gradient(ellipse 70% 65% at 50% 50%, #000 55%, transparent 100%)'
      }}
    >
      <div
        className="absolute left-1/2 top-1/2 grid w-[1500px] grid-cols-5 gap-5"
        style={{ transform: 'translate(-50%, -50%) rotateX(52deg) rotateZ(-36deg) scale(1.05)', transformStyle: 'preserve-3d' }}
      >
        {columns.map((tiles, ci) => (
          <div key={ci} className="h-[1600px] overflow-visible" style={{ transformStyle: 'preserve-3d' }}>
            <div
              className={`flex flex-col gap-5 ${ci % 2 ? 'col-down' : 'col-up'}`}
              style={{ ['--dur' as string]: `${26 + ci * 5}s`, transformStyle: 'preserve-3d' }}
            >
              {[...tiles, ...tiles].map((t, i) => (
                <div
                  key={i}
                  className="transition-transform duration-300 ease-out hover:[transform:translateZ(46px)]"
                  style={{ transformStyle: 'preserve-3d' }}
                  aria-hidden={i >= tiles.length}
                >
                  {t}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/** Original kinetic text band: rows slide in opposite directions and speed up / skew with scroll velocity. */
export function VelocityMarquee({ rows, className = '' }: { rows: string[]; className?: string }) {
  const trackRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const offsets = rows.map(() => 0);
    let last = performance.now();
    let lastY = window.scrollY;
    let velocity = 0;
    let raf = 0;
    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const y = window.scrollY;
      const v = (y - lastY) / Math.max(dt, 0.001);
      lastY = y;
      velocity += (v - velocity) * 0.12;
      const boost = 1 + Math.min(Math.abs(velocity) / 400, 6);
      const skew = Math.max(-12, Math.min(12, velocity / 120));
      trackRefs.current.forEach((el, i) => {
        if (!el) return;
        const half = el.scrollWidth / 2;
        const dir = i % 2 ? 1 : -1;
        offsets[i] += dir * 70 * boost * dt * (velocity < 0 ? -1 : 1);
        if (offsets[i] <= -half) offsets[i] += half;
        if (offsets[i] > 0) offsets[i] -= half;
        el.style.transform = `translate3d(${offsets[i]}px,0,0) skewX(${-skew}deg)`;
      });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [rows]);

  return (
    <div className={`overflow-hidden ${className}`} aria-label={rows.join('. ')}>
      {rows.map((row, i) => (
        <div key={i} ref={el => { trackRefs.current[i] = el; }} className="flex w-max will-change-transform" aria-hidden>
          {[0, 1].map(k => (
            <span
              key={k}
              className={`h-display whitespace-nowrap pr-[0.4em] text-[clamp(3.4rem,10vw,9rem)] ${
                i % 2 ? 'text-transparent [-webkit-text-stroke:1.5px_rgba(238,240,246,.55)]' : 'text-ink'
              }`}
            >
              {row}
            </span>
          ))}
        </div>
      ))}
    </div>
  );
}
