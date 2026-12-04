import { useEffect, useState } from 'react';
import InfiniteSpiral from '../reactbits/InfiniteSpiral';
import {
  siReact, siNodedotjs, siDjango, siMongodb, siMysql, siDocker, siTypescript, siTailwindcss,
  siGit, siPython, siJavascript, siNextdotjs, siNestjs, siDotnet, siPostgresql, siRabbitmq
} from 'simple-icons';
import { fontsReady } from '../../covers';

type Icon = { hex: string; path: string };

const STACK: { icon: Icon; name: string }[] = [
  { icon: siNextdotjs, name: 'Next.js' },
  { icon: siNestjs, name: 'NestJS' },
  { icon: siDotnet, name: '.NET' },
  { icon: siTypescript, name: 'TypeScript' },
  { icon: siReact, name: 'React' },
  { icon: siPostgresql, name: 'PostgreSQL' },
  { icon: siDocker, name: 'Docker' },
  { icon: siRabbitmq, name: 'RabbitMQ' },
  { icon: siTailwindcss, name: 'Tailwind' },
  { icon: siNodedotjs, name: 'Node.js' },
  { icon: siGit, name: 'Git' },
  { icon: siMongodb, name: 'MongoDB' },
  { icon: siJavascript, name: 'JavaScript' },
  { icon: siMysql, name: 'MySQL' },
  { icon: siDjango, name: 'Django' },
  { icon: siPython, name: 'Python' }
];

// brand colours too dark to read on a dark tile get lifted to white
const ink = (hex: string) => {
  const n = parseInt(hex, 16);
  const l = (0.299 * ((n >> 16) & 255) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255;
  return l < 0.35 ? '#eef0f6' : `#${hex}`;
};

function tile(icon: Icon, name: string) {
  const S = 220;
  const c = document.createElement('canvas');
  c.width = S;
  c.height = S;
  const g = c.getContext('2d');
  if (!g) return '';
  const bg = g.createLinearGradient(0, 0, 0, S);
  bg.addColorStop(0, '#141725');
  bg.addColorStop(1, '#0a0b12');
  g.fillStyle = bg;
  g.fillRect(0, 0, S, S);
  const glow = g.createRadialGradient(S / 2, S * 0.4, 0, S / 2, S * 0.4, S * 0.5);
  glow.addColorStop(0, `${ink(icon.hex)}22`);
  glow.addColorStop(1, 'transparent');
  g.fillStyle = glow;
  g.fillRect(0, 0, S, S);

  const size = 78;
  g.save();
  g.translate(S / 2 - size / 2, S * 0.4 - size / 2);
  g.scale(size / 24, size / 24);
  g.fillStyle = ink(icon.hex);
  g.fill(new Path2D(icon.path));
  g.restore();

  g.fillStyle = '#e3e6f2';
  g.font = '600 26px "Inter Tight", system-ui, sans-serif';
  g.textAlign = 'center';
  g.fillText(name, S / 2, S * 0.82);
  return c.toDataURL('image/png');
}

/** The beam's bright core, drawn between the back and front halves of the spiral. */
function BeamCore() {
  return (
    <div
      className="absolute left-1/2 top-0 h-full w-[10px] -translate-x-1/2 rounded-full"
      style={{
        background: 'linear-gradient(180deg, rgba(255,255,255,0) 0%, rgba(235,238,255,.85) 22%, #fff 70%, #fff 100%)',
        boxShadow: '0 0 14px 4px rgba(150,160,255,.85), 0 0 46px 16px rgba(77,91,255,.45)',
        filter: 'blur(1.5px)',
        mixBlendMode: 'screen'
      }}
    />
  );
}

export default function TechSpiral({ className = '' }: { className?: string }) {
  const [items, setItems] = useState<{ id: string; src: string; alt: string; label: string }[]>([]);
  const [small, setSmall] = useState(() => window.matchMedia('(max-width: 640px)').matches);

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 640px)');
    const on = () => setSmall(mq.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);

  useEffect(() => {
    let alive = true;
    fontsReady().then(() => {
      if (!alive) return;
      setItems(STACK.map(s => ({ id: s.name, src: tile(s.icon, s.name), alt: s.name, label: s.name })));
    });
    return () => {
      alive = false;
    };
  }, []);

  return (
    <div className={`relative ${className}`} aria-label="Tech stack: React, Node.js, Django, MongoDB and more">
      {items.length > 0 && (
        <InfiniteSpiral
          items={items}
          animationMode="ambient"
          speed={0.22}
          direction="up"
          radius={small ? 120 : 260}
          cardWidth={small ? 66 : 92}
          cardHeight={small ? 66 : 92}
          verticalSpacing={small ? 26 : 35}
          cardsPerTurn={8}
          perspective={900}
          cardTilt={0}
          cardRadius={small ? 15 : 20}
          centerScale={1.12}
          edgeFade={0.32}
          edgeBlur={3}
          depthDim={0.62}
          imageFit="cover"
          centerSlot={<BeamCore />}
        />
      )}
    </div>
  );
}
