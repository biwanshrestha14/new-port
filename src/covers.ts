import type { Motif } from './data';

const rng = (seed: number) => () => {
  seed |= 0;
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

interface CoverOpts {
  title: string;
  kind: string;
  hue: number;
  motif: Motif;
  seed: number;
  w?: number;
  h?: number;
  caption?: boolean;
}

export function makeCover({ title, kind, hue, motif, seed, w = 640, h = 480, caption = true }: CoverOpts): string {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d');
  if (!g) return '';
  const r = rng(seed);

  const bg = g.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, `hsl(${hue} 60% 7%)`);
  bg.addColorStop(1, `hsl(${(hue + 35) % 360} 70% 20%)`);
  g.fillStyle = bg;
  g.fillRect(0, 0, w, h);

  const glow = g.createRadialGradient(w * 0.7, h * 0.35, 0, w * 0.7, h * 0.35, w * 0.7);
  glow.addColorStop(0, `hsl(${hue} 95% 60% / 0.55)`);
  glow.addColorStop(1, 'transparent');
  g.fillStyle = glow;
  g.fillRect(0, 0, w, h);

  const line = (a: number) => `hsl(${hue} 95% 75% / ${a})`;
  g.lineCap = 'round';

  switch (motif) {
    case 'rings':
      for (let i = 0; i < 14; i++) {
        g.strokeStyle = line(0.12 + i * 0.04);
        g.lineWidth = 1.5 + (i % 3);
        g.beginPath();
        g.ellipse(w * 0.62, h * 0.42, 20 + i * 22, 8 + i * 9, -0.4, 0, Math.PI * 2);
        g.stroke();
      }
      break;
    case 'waves':
      for (let i = 0; i < 22; i++) {
        g.strokeStyle = line(0.1 + (i / 22) * 0.7);
        g.lineWidth = 2;
        g.beginPath();
        for (let x = 0; x <= w; x += 8) {
          const y = h * 0.2 + i * 12 + Math.sin(x / 60 + i * 0.5) * (18 + i * 1.5) * Math.sin(x / w * Math.PI);
          x === 0 ? g.moveTo(x, y) : g.lineTo(x, y);
        }
        g.stroke();
      }
      break;
    case 'grid': {
      const s = 32;
      for (let x = 0; x < w; x += s)
        for (let y = 0; y < h * 0.8; y += s) {
          const v = r();
          g.fillStyle = line(v > 0.75 ? 0.85 : v * 0.18);
          g.fillRect(x + 6, y + 6, s - 12, s - 12);
        }
      break;
    }
    case 'orbs':
      for (let i = 0; i < 9; i++) {
        const x = r() * w, y = r() * h * 0.75, rad = 30 + r() * 110;
        const o = g.createRadialGradient(x - rad * 0.3, y - rad * 0.3, rad * 0.1, x, y, rad);
        o.addColorStop(0, `hsl(${(hue + i * 14) % 360} 100% 80% / 0.9)`);
        o.addColorStop(1, `hsl(${(hue + i * 14) % 360} 90% 40% / 0)`);
        g.fillStyle = o;
        g.beginPath();
        g.arc(x, y, rad, 0, Math.PI * 2);
        g.fill();
      }
      break;
    case 'stripes':
      g.save();
      g.translate(w / 2, h / 2);
      g.rotate(-0.5);
      for (let i = -20; i < 20; i++) {
        g.fillStyle = line(i % 3 === 0 ? 0.6 : 0.12);
        g.fillRect(i * 26, -h, 10 + (i % 4) * 3, h * 2);
      }
      g.restore();
      break;
    case 'shards':
      for (let i = 0; i < 16; i++) {
        g.fillStyle = `hsl(${(hue + r() * 30) % 360} ${40 + r() * 40}% ${18 + r() * 40}% / 0.85)`;
        g.beginPath();
        const x = r() * w, y = r() * h * 0.8;
        g.moveTo(x, y);
        g.lineTo(x + (r() - 0.5) * 260, y + r() * 200);
        g.lineTo(x + (r() - 0.5) * 260, y + r() * 140);
        g.closePath();
        g.fill();
      }
      break;
    case 'dots':
      for (let i = 0; i < 380; i++) {
        const a = i * 2.39996, rad = Math.sqrt(i) * 13;
        g.fillStyle = line(0.25 + (1 - rad / 260) * 0.7);
        g.beginPath();
        g.arc(w * 0.62 + Math.cos(a) * rad, h * 0.4 + Math.sin(a) * rad * 0.8, 2.6, 0, Math.PI * 2);
        g.fill();
      }
      break;
    case 'arcs':
      g.strokeStyle = line(0.18);
      g.lineWidth = 1;
      g.beginPath();
      g.arc(w * 0.6, h * 0.95, h * 0.75, Math.PI, 0);
      g.stroke();
      for (let i = 0; i < 12; i++) {
        const x1 = r() * w, x2 = r() * w, top = h * (0.15 + r() * 0.4);
        g.strokeStyle = line(0.35 + r() * 0.55);
        g.lineWidth = 2;
        g.beginPath();
        g.moveTo(x1, h * 0.8);
        g.quadraticCurveTo((x1 + x2) / 2, top, x2, h * 0.8);
        g.stroke();
      }
      break;
  }

  if (caption) {
    const shade = g.createLinearGradient(0, h * 0.55, 0, h);
    shade.addColorStop(0, 'transparent');
    shade.addColorStop(1, 'rgba(0,0,0,0.7)');
    g.fillStyle = shade;
    g.fillRect(0, h * 0.55, w, h * 0.45);
    g.fillStyle = '#eef0f6';
    let size = Math.round(w * 0.085);
    g.font = `700 ${size}px Syne, "Inter Tight", sans-serif`;
    while (g.measureText(title).width > w * 0.86 && size > 14) {
      size -= 2;
      g.font = `700 ${size}px Syne, "Inter Tight", sans-serif`;
    }
    g.fillText(title, w * 0.07, h * 0.86);
    g.fillStyle = 'rgba(238,240,246,0.7)';
    g.font = `500 ${Math.round(w * 0.034)}px "Inter Tight", sans-serif`;
    g.fillText(kind, w * 0.07, h * 0.93);
  }
  return c.toDataURL('image/jpeg', 0.86);
}

export async function fontsReady() {
  try {
    await Promise.race([
      Promise.all([document.fonts.load('700 48px Syne'), document.fonts.load('500 20px "Inter Tight"')]),
      new Promise(res => setTimeout(res, 2500))
    ]);
  } catch {
    /* fall back to system fonts */
  }
}
