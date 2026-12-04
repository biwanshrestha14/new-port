import { forwardRef, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { whenIntroDone } from '../../intro';

/**
 * An editor window that types out a profile object with syntax colours and a blinking caret.
 * The full text is laid out invisibly underneath, so the window never changes size while typing
 * (the laser beam lands on its top edge and must not jump).
 */

type Tok = [string, 'k' | 'p' | 's' | 'x'];
const COLORS: Record<Tok[1], string> = { k: '#8b95ff', p: '#5fd4c4', s: '#f2a65a', x: '#d6d9e4' };

export interface CodeWindowProps {
  file: string;
  varName: string;
  fields: { key: string; value: string | string[] }[];
}

function buildLines({ varName, fields }: CodeWindowProps): Tok[][] {
  const lines: Tok[][] = [[['const', 'k'], [` ${varName} = {`, 'x']]];
  fields.forEach(f => {
    const line: Tok[] = [['  ', 'x'], [f.key, 'p'], [': ', 'x']];
    if (Array.isArray(f.value)) {
      line.push(['[', 'x']);
      f.value.forEach((v, i) => {
        line.push([`"${v}"`, 's']);
        if (i < f.value.length - 1) line.push([', ', 'x']);
      });
      line.push(['],', 'x']);
    } else {
      line.push([`"${f.value}"`, 's'], [',', 'x']);
    }
    lines.push(line);
  });
  lines.push([['};', 'x']], [], [['export', 'k'], [' ', 'x'], ['default', 'k'], [` ${varName}`, 'x']]);
  return lines;
}

const CodeWindow = forwardRef<HTMLDivElement, CodeWindowProps & { className?: string; style?: CSSProperties; 'data-reveal'?: string }>(function CodeWindow(props, ref) {
  const key = JSON.stringify([props.varName, props.fields]);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const lines = useMemo(() => buildLines(props), [key]);
  const started = useRef<number | null>(null);
  const total = useMemo(() => lines.reduce((n, l) => n + l.reduce((m, t) => m + t[0].length, 0) + 1, 0), [lines]);
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setCount(total);
      return;
    }
    // characters typed per second, with a short pause at each line break
    const CPS = 52, LINE_PAUSE = 0.09, DELAY = 0.7;
    const schedule: number[] = [];
    let t = DELAY;
    lines.forEach(l => {
      const len = l.reduce((m, tk) => m + tk[0].length, 0);
      for (let i = 0; i < len; i++) schedule.push((t += 1 / CPS));
      schedule.push((t += LINE_PAUSE));
    });
    let raf = 0;
    let cancelled = false;
    const tick = (now: number) => {
      const s = (now - (started.current ?? now)) / 1000;
      let n = 0;
      while (n < schedule.length && schedule[n] <= s) n++;
      setCount(n);
      if (n < total) raf = requestAnimationFrame(tick);
    };
    whenIntroDone().then(() => {
      if (cancelled) return;
      if (started.current === null) started.current = performance.now();
      raf = requestAnimationFrame(tick);
    });
    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
    };
  }, [lines, total]);

  const render = (limit: number, caret: boolean) => {
    let left = limit;
    let caretPlaced = false;
    return lines.map((l, li) => {
      const parts: React.ReactNode[] = [];
      l.forEach(([text, kind], ti) => {
        if (left <= 0) return;
        const shown = text.slice(0, left);
        left -= shown.length;
        parts.push(
          <span key={ti} style={{ color: COLORS[kind] }}>
            {shown}
          </span>
        );
      });
      const lineDone = left > 0;
      if (lineDone) left -= 1; // newline
      const caretHere = caret && !caretPlaced && (left <= 0 || li === lines.length - 1);
      if (caretHere) caretPlaced = true;
      if (!parts.length && !caretHere && !lineDone) return null;
      return (
        <div key={li} className="min-h-[1.9em]">
          {parts}
          {caretHere && <span className={`code-caret ${count >= total ? 'is-idle' : ''}`} />}
        </div>
      );
    });
  };

  const plain = lines.map(l => l.map(t => t[0]).join('')).join('\n');

  return (
    <div ref={ref} data-reveal={props['data-reveal']} style={props.style} className={`relative overflow-hidden rounded-2xl border border-white/15 bg-[#13151d]/95 shadow-[0_40px_120px_-30px_rgba(77,91,255,.55)] backdrop-blur ${props.className ?? ''}`}>
      <div className="flex items-center gap-2 border-b border-white/[.07] px-5 py-3.5">
        <span className="h-3 w-3 rounded-full bg-[#ff6b6b]" />
        <span className="h-3 w-3 rounded-full bg-[#f5b14c]" />
        <span className="h-3 w-3 rounded-full bg-[#3fd1b8]" />
        <span className="ml-3 font-mono text-[14px] text-[#9aa0b4]">{props.file}</span>
      </div>
      <pre className="m-0 overflow-hidden px-6 py-6 font-mono text-[13.5px] leading-[1.9] sm:px-8 sm:py-7 sm:text-[15px]">
        <span className="sr-only">{plain}</span>
        <span aria-hidden className="grid [&>*]:[grid-area:1/1]">
          <span className="invisible whitespace-pre-wrap break-words">{render(total, false)}</span>
          <span className="whitespace-pre-wrap break-words">{render(count, true)}</span>
        </span>
      </pre>
    </div>
  );
});

export default CodeWindow;
