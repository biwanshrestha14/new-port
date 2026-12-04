import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode, type PointerEvent } from 'react';

/**
 * Original "direction aware selection" heading.
 * Words marked as layers can be selected like objects in a design tool: a frame with
 * handles and a live size tag springs between them, and the logo layer fills with
 * colour from the side it was approached from (by the pointer or by the frame).
 */

export type Segment = string | { id: string; label: string; content: ReactNode; logo?: boolean; image?: string };

interface Props {
  lines: Segment[][];
  initial?: string;
  className?: string;
  autoplay?: boolean;
}

type Box = { x: number; y: number; w: number; h: number };

const edgeOrigin = (box: DOMRect, px: number, py: number) => {
  const x = Math.min(Math.max((px - box.left) / box.width, 0), 1) * 100;
  const y = Math.min(Math.max((py - box.top) / box.height, 0), 1) * 100;
  return { x, y };
};

export default function DirectionAwareSelection({ lines, initial, className = '', autoplay = true }: Props) {
  const rootRef = useRef<HTMLDivElement>(null);
  const nodes = useRef<Record<string, HTMLSpanElement | null>>({});
  const layers = lines.flat().filter((s): s is Exclude<Segment, string> => typeof s !== 'string');
  const [active, setActive] = useState<string>(initial ?? layers[0]?.id);
  const [box, setBox] = useState<Box | null>(null);
  const [fill, setFill] = useState({ x: 0, y: 50, on: false });
  const touched = useRef(false);
  const prevBox = useRef<Box | null>(null);

  const measure = useCallback(() => {
    const root = rootRef.current;
    const el = nodes.current[active];
    if (!root || !el) return;
    const a = root.getBoundingClientRect();
    const b = el.getBoundingClientRect();
    const pad = 6;
    setBox({ x: b.left - a.left - pad, y: b.top - a.top - pad, w: b.width + pad * 2, h: b.height + pad * 2 });
  }, [active]);

  useLayoutEffect(() => {
    measure();
  }, [measure]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const ro = new ResizeObserver(measure);
    ro.observe(root);
    document.fonts?.ready.then(measure).catch(() => {});
    return () => ro.disconnect();
  }, [measure]);

  // When the frame lands on the logo, fill it from the direction the frame came from.
  useEffect(() => {
    const logo = layers.find(l => l.logo);
    if (!logo) return;
    if (active === logo.id && prevBox.current && rootRef.current) {
      const el = nodes.current[logo.id];
      if (el) {
        const r = el.getBoundingClientRect();
        const a = rootRef.current.getBoundingClientRect();
        const p = prevBox.current;
        const o = edgeOrigin(r, a.left + p.x + p.w / 2, a.top + p.y + p.h / 2);
        setFill({ ...o, on: false });
        requestAnimationFrame(() => requestAnimationFrame(() => setFill({ ...o, on: true })));
      }
    } else if (active !== logo.id) {
      setFill(f => ({ ...f, on: false }));
    }
    prevBox.current = box;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active]);

  useEffect(() => {
    if (box) prevBox.current = box;
  }, [box]);

  // Demo: tour the layers until the visitor takes over.
  useEffect(() => {
    if (!autoplay || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let i = layers.findIndex(l => l.id === active);
    const t = window.setInterval(() => {
      if (touched.current) return window.clearInterval(t);
      i = (i + 1) % layers.length;
      setActive(layers[i].id);
    }, 1900);
    return () => window.clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoplay]);

  const pick = (id: string) => {
    touched.current = true;
    setActive(id);
  };

  const onLogoEnter = (e: PointerEvent<HTMLSpanElement>) => {
    const o = edgeOrigin(e.currentTarget.getBoundingClientRect(), e.clientX, e.clientY);
    touched.current = true;
    setFill({ ...o, on: false });
    requestAnimationFrame(() => setFill({ ...o, on: true }));
  };
  const onLogoLeave = (e: PointerEvent<HTMLSpanElement>) => {
    const o = edgeOrigin(e.currentTarget.getBoundingClientRect(), e.clientX, e.clientY);
    setFill({ ...o, on: true });
    requestAnimationFrame(() => setFill({ ...o, on: false }));
  };

  const activeLayer = layers.find(l => l.id === active);

  return (
    <div ref={rootRef} className={`relative ${className}`}>
      <h1 className="h-display relative z-10 m-0 text-[clamp(2.05rem,9vw,4.9rem)] sm:text-[clamp(2.5rem,5.6vw,4.9rem)]" aria-label={layers.map(l => l.label).join(' ')}>
        {lines.map((line, li) => (
          <span key={li} className="block">
            {line.map((seg, si) =>
              typeof seg === 'string' ? (
                <span key={si} className="text-ink/55">{seg}</span>
              ) : (
                <span
                  key={seg.id}
                  ref={el => {
                    nodes.current[seg.id] = el;
                  }}
                  tabIndex={0}
                  onPointerEnter={e => {
                    pick(seg.id);
                    if (seg.logo) onLogoEnter(e);
                  }}
                  onPointerLeave={seg.logo ? onLogoLeave : undefined}
                  onFocus={() => pick(seg.id)}
                  className={`cursor-target relative inline-block rounded-md align-baseline outline-none ${
                    seg.logo ? 'mr-[0.18em] align-[-0.08em]' : ''
                  }`}
                >
                  {seg.logo ? (
                    <span className="relative inline-grid h-[0.86em] w-[0.86em] place-items-center overflow-hidden rounded-[0.18em] border-[0.05em] border-ink/80 font-extrabold tracking-tight">
                      <span
                        aria-hidden
                        className="absolute inset-0 bg-hot transition-[clip-path] duration-[650ms] ease-[cubic-bezier(.2,.8,.2,1)]"
                        style={{ clipPath: `circle(${fill.on ? 150 : 0}% at ${fill.x}% ${fill.y}%)` }}
                      />
                      {seg.image ? (
                        <img src={seg.image} alt="" draggable={false} className="relative block h-full w-full object-cover" />
                      ) : (
                        <span className="relative text-[0.34em]" style={{ color: fill.on ? '#0b0b0b' : undefined, transition: 'color .3s' }}>
                          {seg.content}
                        </span>
                      )}
                    </span>
                  ) : (
                    seg.content
                  )}
                </span>
              )
            )}
          </span>
        ))}
      </h1>

      {box && (
        <div
          aria-hidden
          className="pointer-events-none absolute left-0 top-0 z-20"
          style={{
            width: box.w,
            height: box.h,
            transform: `translate3d(${box.x}px, ${box.y}px, 0)`,
            transition: 'transform .55s cubic-bezier(.2,.9,.25,1.12), width .55s cubic-bezier(.2,.9,.25,1.12), height .55s cubic-bezier(.2,.9,.25,1.12)'
          }}
        >
          <div className="absolute inset-0 rounded-[4px] border-[1.5px] border-hot shadow-[0_0_0_1px_rgba(0,0,0,.35),0_0_30px_rgba(255,106,61,.25)]" />
          {['-left-[4px] -top-[4px]', '-right-[4px] -top-[4px]', '-left-[4px] -bottom-[4px]', '-right-[4px] -bottom-[4px]'].map(p => (
            <span key={p} className={`absolute ${p} h-2 w-2 border-[1.5px] border-hot bg-bg`} />
          ))}
          <span className="absolute -top-7 left-0 whitespace-nowrap rounded bg-hot max-sm:hidden px-1.5 py-0.5 font-mono text-[13px] leading-none text-[#120802]">
            {activeLayer?.image ? 'Image' : activeLayer?.logo ? 'Logo' : 'Text'} · {activeLayer?.label}
          </span>
          <span className="absolute -bottom-7 left-1/2 -translate-x-1/2 whitespace-nowrap rounded bg-ink px-1.5 py-0.5 font-mono text-[13px] leading-none text-bg tabular-nums">
            {Math.round(box.w)} × {Math.round(box.h)}
          </span>
        </div>
      )}
    </div>
  );
}
