import { useEffect, useMemo, useRef, useState } from 'react';
import TargetCursor from './components/reactbits/TargetCursor';
import LaserFlow from './components/reactbits/LaserFlow';
import Ribbons from './components/reactbits/Ribbons';
import InfiniteSpiral from './components/reactbits/InfiniteSpiral';
import DirectionAwareSelection, { type Segment } from './components/custom/DirectionAwareSelection';
import { Marquee3D, VelocityMarquee } from './components/custom/Marquee';
import PaperPlaneGlobe from './components/custom/PaperPlaneGlobe';
import TechSpiral from './components/custom/TechSpiral';
import CodeWindow from './components/custom/CodeWindow';
import Intro from './components/custom/Intro';
import { isIntroDone, whenIntroDone } from './intro';
import SnakeGraph, { LEVELS } from './components/custom/SnakeGraph';
import { GITHUB_USER, fetchLive, snapshot, streaks, type GithubData } from './github';
import ProjectCarousel from './components/custom/ProjectCarousel';
import { ABOUT, FACTS, PROFILE, PROJECTS, SKILL_TIERS, STRENGTHS, TIMELINE } from './data';
import { fontsReady, makeCover } from './covers';
import portrait from './assets/image.png';
import stamp from './assets/biwan-stamp.png';

type Covers = Record<string, string>;

const NAV = [
  { href: '#work', label: 'Projects' },
  { href: '#stack', label: 'Stack' },
  { href: '#gallery', label: 'Gallery' },
  { href: '#about', label: 'About' },
  { href: '#timeline', label: 'Timeline' }
];

const ext = { target: '_blank', rel: 'noreferrer' } as const;

function useCovers() {
  const [covers, setCovers] = useState<Covers | null>(null);
  useEffect(() => {
    let alive = true;
    fontsReady().then(() => {
      if (!alive) return;
      const out: Covers = {};
      PROJECTS.forEach((p, i) => {
        out[p.id] = makeCover({ ...p, seed: i * 97 + 13 });
        out[`${p.id}-plain`] = makeCover({ ...p, seed: i * 97 + 13, caption: false, w: 800, h: 520 });
      });
      setCovers(out);
    });
    return () => {
      alive = false;
    };
  }, []);
  return covers;
}

function SectionHead({ title, text }: { title: string; text: string }) {
  return (
    <div className="mb-12 grid gap-4 md:grid-cols-[minmax(0,1fr)_minmax(0,24rem)] md:items-end">
      <h2 className="h-display m-0 text-[clamp(2.2rem,4.6vw,3.3rem)]">{title}</h2>
      <p className="m-0 text-muted">{text}</p>
    </div>
  );
}

function Nav() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    const onResize = () => window.innerWidth >= 768 && setOpen(false);
    window.addEventListener('keydown', onKey);
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('resize', onResize);
    };
  }, [open]);

  return (
    <header data-reveal="fade" className="fixed inset-x-0 top-0 z-50 border-b border-line bg-bg/55 backdrop-blur-xl">
      <nav className="wrap flex h-16 items-center justify-between gap-4">
        <a href="#top" onClick={() => setOpen(false)} className="cursor-target flex items-center gap-2.5 font-display text-lg font-bold text-ink no-underline" data-cursor-label="Home">
          {/* <span className="grid h-8 w-8 place-items-center rounded-lg bg-ink text-[13px] font-extrabold text-bg">{PROFILE.initials}</span> */}
          <span>{PROFILE.name}</span>
        </a>
        <button
          type="button"
          onClick={() => setOpen(o => !o)}
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? 'Close menu' : 'Open menu'}
          className="cursor-target relative grid h-10 w-10 place-items-center rounded-lg border border-line text-ink md:hidden"
          data-cursor-label="Menu"
        >
          <span className={`absolute h-[1.5px] w-5 bg-current transition-transform duration-300 ${open ? 'rotate-45' : '-translate-y-[5px]'}`} />
          <span className={`absolute h-[1.5px] w-5 bg-current transition-transform duration-300 ${open ? '-rotate-45' : 'translate-y-[5px]'}`} />
        </button>
        <div className="hidden items-center gap-1 sm:gap-2 md:flex">
          {NAV.map(n => (
            <a key={n.href} href={n.href} className="cursor-target hidden rounded-lg px-3 py-2 text-[15px] text-muted no-underline transition hover:text-ink md:inline-block">
              {n.label}
            </a>
          ))}
          <a href="#contact" className="cursor-target rounded-full bg-ink px-4 py-2 text-[15px] font-semibold text-bg no-underline" data-cursor-label="Say hi">
            Get in touch
          </a>
        </div>
      </nav>
      <div
        id="mobile-menu"
        className={`grid overflow-hidden border-line bg-bg/95 transition-[grid-template-rows] duration-300 ease-out md:hidden ${open ? 'grid-rows-[1fr] border-t' : 'grid-rows-[0fr]'}`}
      >
        <div className="min-h-0" inert={!open}>
          <div className="wrap flex flex-col gap-1 py-4">
            {NAV.map(n => (
              <a key={n.href} href={n.href} onClick={() => setOpen(false)} className="cursor-target rounded-lg px-3 py-3 font-display text-xl font-semibold text-ink no-underline hover:bg-panel" data-cursor-label={n.label}>
                {n.label}
              </a>
            ))}
            <a href="#contact" onClick={() => setOpen(false)} className="cursor-target mt-2 rounded-xl bg-ink px-4 py-3 text-center font-semibold text-bg no-underline" data-cursor-label="Say hi">
              Get in touch
            </a>
          </div>
        </div>
      </div>
    </header>
  );
}

function Hero({ covers }: { covers: Covers | null }) {
  const cardRef = useRef<HTMLDivElement>(null);
  const heroRef = useRef<HTMLElement>(null);
  const [beam, setBeam] = useState(0.74);
  const [laserOn, setLaserOn] = useState(isIntroDone());
  useEffect(() => {
    whenIntroDone().then(() => setLaserOn(true));
  }, []);

  useEffect(() => {
    const hero = heroRef.current, card = cardRef.current;
    if (!hero || !card) return;
    const update = () => {
      const h = hero.getBoundingClientRect(), c = card.getBoundingClientRect();
      const center = (c.left + c.width / 2 - h.left) / h.width;
      setBeam(window.innerWidth < 1024 ? (c.right - h.left - 22) / h.width : center);
    };
    const ro = new ResizeObserver(update);
    ro.observe(hero);
    ro.observe(card);
    update();
    return () => ro.disconnect();
  }, []);

  const lines: Segment[][] = [
    [
      { id: 'logo', label: 'Photo', logo: true, image: stamp, content: PROFILE.initials },
      { id: 'name', label: PROFILE.name, content: PROFILE.name }
    ],
    [{ id: 'nest', label: 'NestJS', content: 'NestJS' }, ' & ', { id: 'dotnet', label: '.NET', content: '.NET' }],
    [{ id: 'engineer', label: 'Engineer', content: <span className="text-laser [text-shadow:0_0_40px_rgba(77,91,255,.6)]">Engineer.</span> }]
  ];


  return (
    <section ref={heroRef} id="top" className="relative overflow-hidden">
      <div className="absolute inset-0">
        {laserOn && <LaserFlow
          surfaceRef={cardRef}
          beamPosition={beam}
          color="#4d5bff"
          intensity={1.9}
          fog={0.35}
          revealImage={covers?.['passfort-plain']}
          revealRadius={240}
          revealOpacity={0.45}
        />}
      </div>
      <div className="wrap relative grid min-h-[100svh] items-end gap-12 pb-14 pt-28 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,.85fr)] lg:pb-20">
        <div className="pb-2 max-sm:pr-14 max-lg:pr-8">
          <p data-reveal style={{ ['--d' as string]: 1 }} className="mb-8 mt-0 inline-flex items-center gap-2.5 rounded-full border border-line bg-bg/60 px-3.5 py-1.5 text-[15px] text-muted backdrop-blur">
            <span className="dot-live relative inline-block h-2 w-2 rounded-full bg-[#3ddc84]" />
            Available for hire
          </p>
          <div data-reveal style={{ ['--d' as string]: 2 }}>
            <DirectionAwareSelection lines={lines} initial="name" />
          </div>
          <p data-reveal style={{ ['--d' as string]: 3 }} className="mt-10 max-w-[34rem] text-[17px] text-muted">{PROFILE.intro}</p>
          <div data-reveal style={{ ['--d' as string]: 4 }} className="mt-8 flex flex-wrap gap-3">
            <a href="#work" className="cursor-target rounded-xl bg-ink px-6 py-3.5 font-semibold text-bg no-underline" data-cursor-label="Explore">
              Selected work
            </a>
            <a href="#contact" className="cursor-target rounded-xl border border-line bg-bg/50 px-6 py-3.5 font-semibold text-ink no-underline backdrop-blur" data-cursor-label="Plane mail">
              Get in touch
            </a>
          </div>
          <div data-reveal style={{ ['--d' as string]: 5 }} className="mt-8 flex flex-wrap gap-x-5 gap-y-2">
            {PROFILE.socials.map(s => (
              <a key={s.label} href={s.href} {...ext} className="cursor-target text-[15px] text-muted no-underline hover:text-ink" data-cursor-label={s.label}>
                {s.label} ↗
              </a>
            ))}
          </div>
        </div>

        <CodeWindow
          ref={cardRef}
          className="lg:mb-6"
          data-reveal="fade"
          style={{ ['--d' as string]: 3 }}
          file="profile.js"
          varName="biwan"
          fields={[
            { key: 'name', value: PROFILE.name },
            { key: 'role', value: 'Software Developer / Backend Engineer' },
            { key: 'stack', value: ['Next.js', 'NestJS', '.NET'] },
            { key: 'studying', value: 'B.Sc. CSIT, 4th year — Tribhuvan University' },
            { key: 'basedIn', value: PROFILE.location },
            { key: 'github', value: 'github.com/biwanshrestha14' }
          ]}
        />
      </div>
    </section>
  );
}

function Stack({ covers }: { covers: Covers | null }) {
  const columns = useMemo(() => {
    const cols: React.ReactNode[][] = [[], [], [], [], []];
    const skills = SKILL_TIERS.flatMap(t => t.items.map(s => ({ s, tier: t.tier })));
    const tiles: React.ReactNode[] = [];
    skills.forEach(({ s, tier }, i) => {
      if (i % 4 === 1) {
        const p = PROJECTS[Math.floor(i / 4) % PROJECTS.length];
        tiles.push(
          <a href={p.code} {...ext} className="cursor-target block overflow-hidden rounded-2xl border border-white/10 bg-panel" data-cursor-label={p.title}>
            {covers ? <img src={covers[p.id]} alt={p.title} className="block aspect-[4/3] w-full object-cover" draggable={false} /> : <div className="aspect-[4/3]" />}
          </a>
        );
      }
      const tone = tier === 'Proficient' ? (i % 2 ? 'bg-laser text-white' : 'bg-panel') : tier === 'Intermediate' ? (i % 2 ? 'bg-hot text-[#160803]' : 'bg-[#11131d]') : 'bg-[#1a1c27]';
      tiles.push(
        <div className={`cursor-target grid aspect-[4/3] content-between rounded-2xl border border-white/10 p-6 ${tone}`} data-cursor-label={tier}>
          <span className="text-sm opacity-70">{tier}</span>
          <span className="h-display break-words text-[clamp(1.8rem,2.6vw,2.25rem)] leading-tight">{s}</span>
        </div>
      );
    });
    tiles.forEach((t, i) => cols[i % 5].push(t));
    return cols;
  }, [covers]);

  return (
    <section id="stack" className="relative border-t border-line py-20 sm:py-28">
      <div className="wrap">
        <SectionHead title="About & Tech Stack" text="The tools I build with, from daily drivers to ones I reach for when needed. Scroll faster and the type speeds up; hover a column to freeze it." />
      </div>
      <VelocityMarquee rows={['Next.js — NestJS — .NET — PostgreSQL — ', 'TypeScript — RabbitMQ — gRPC — Docker — ']} className="mb-6" />
      <Marquee3D columns={columns} />
      <div className="wrap mt-4 grid gap-6 sm:grid-cols-3">
        {SKILL_TIERS.map(t => (
          <div key={t.tier}>
            <h3 className="m-0 mb-3 text-sm font-semibold text-muted">{t.tier}</h3>
            <p className="m-0 text-[17px]">{t.items.join(' · ')}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

function Work() {
  const panelRef = useRef<HTMLDivElement>(null);
  return (
    <section id="work" className="relative overflow-hidden border-t border-line">
      <div className="absolute inset-0">
        <LaserFlow surfaceRef={panelRef} beamPosition={0.5} color="#4d5bff" intensity={2.1} fog={0.45} mouseInteraction={false} />
      </div>
      <TechSpiral className="h-[460px] sm:h-[580px]" />
      <div className="wrap relative pb-20 sm:pb-28">
        <div
          ref={panelRef}
          className="relative rounded-[28px] border border-white/15 bg-[#0a0b11] p-6 shadow-[0_-30px_120px_-40px_rgba(77,91,255,.9),0_40px_120px_-40px_rgba(0,0,0,.9)] sm:p-10 lg:p-12"
        >
          <div className="grid gap-6 md:grid-cols-[minmax(0,1fr)_minmax(0,22rem)] md:items-end">
            <div>
              <p className="m-0 flex items-center gap-3 text-[15px] text-muted">
                <span className="grid h-8 w-8 place-items-center rounded-lg border border-hot/50 text-hot" aria-hidden>
                  <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor"><path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z" /></svg>
                </span>
                <span className="h-px w-10 bg-line" aria-hidden />
                Selected work
              </p>
              <h2 className="h-display mb-0 mt-5 text-[clamp(2.8rem,7vw,5.4rem)] uppercase leading-[.92] tracking-[-0.03em]">Featured projects</h2>
            </div>
            <p className="m-0 text-[15px] text-muted">
              A showcase of my recent work, featuring modern web applications built with cutting-edge technologies. They drift on their own. Hover to pause, then use the arrows or drag to browse.
            </p>
          </div>
          <div className="mt-10">
            <ProjectCarousel
              projects={PROJECTS}
              footer={
                <p className="m-0 text-[15px] text-muted">
                  Neat, documented repositories with clean commits.{' '}
                  <a href={PROFILE.github} {...ext} className="cursor-target whitespace-nowrap font-semibold text-ink underline decoration-hot underline-offset-4" data-cursor-label="GitHub">
                    View my GitHub ↗
                  </a>
                </p>
              }
            />
          </div>
        </div>
      </div>
    </section>
  );
}

function Gallery({ covers }: { covers: Covers | null }) {
  const items = useMemo(
    () => (covers ? Array.from({ length: 2 }, () => PROJECTS).flat().map((p, i) => ({ id: `${p.id}-${i}`, src: covers[p.id], alt: `${p.title}, ${p.kind}`, label: p.title })) : []),
    [covers]
  );
  return (
    <section id="gallery" className="relative border-t border-line py-20 sm:py-28">
      <div className="wrap">
        <SectionHead title="Gallery" text="Every project on one endless spiral. Drag or scroll to spin it." />
        <div className="cursor-target relative h-[520px] sm:h-[680px]" data-cursor-label="Drag">
          {covers && (
            <InfiniteSpiral
              items={items}
              animationMode="all"
              radius={260}
              cardWidth={230}
              cardHeight={172}
              verticalSpacing={64}
              cardsPerTurn={8}
              cardTilt={8}
              cardRadius={14}
              centerScale={1.25}
              edgeFade={0.35}
              speed={0.45}
            />
          )}
        </div>
      </div>
    </section>
  );
}

function Portrait() {
  const card = useRef<HTMLElement>(null);
  const onMove = (e: React.PointerEvent<HTMLElement>) => {
    const el = card.current;
    if (!el || e.pointerType !== 'mouse') return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
    el.style.transform = `perspective(900px) rotateY(${(x * 8).toFixed(2)}deg) rotateX(${(-y * 8).toFixed(2)}deg)`;
  };
  const reset = () => {
    if (card.current) card.current.style.transform = '';
  };
  return (
    <figure
      ref={card}
      onPointerMove={onMove}
      onPointerLeave={reset}
      className="cursor-target group relative m-0 w-full max-w-[420px] justify-self-center transition-transform duration-300 ease-out lg:justify-self-end"
    >
      <div className="relative overflow-hidden rounded-[22px] border border-white/15 bg-panel shadow-[0_40px_100px_-30px_rgba(77,91,255,.65)]">
        <img src={portrait} alt="Biwan Shrestha standing on the steps of a stone temple" className="block aspect-[4/5] w-full object-cover object-[55%_60%] transition-transform duration-700 ease-out group-hover:scale-[1.04]" loading="lazy" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#06070b]/85 via-[#06070b]/5 to-transparent" />
        <div className="pointer-events-none absolute inset-0 rounded-[22px] shadow-[inset_0_0_0_1px_rgba(143,155,255,.25),inset_0_-80px_120px_-60px_rgba(77,91,255,.45)]" />
        <figcaption className="absolute inset-x-0 bottom-0 flex flex-wrap items-end justify-between gap-3 p-5">
          <span>
            <span className="h-display block whitespace-nowrap text-xl sm:text-2xl">{PROFILE.name}</span>
            <span className="text-sm text-ink/75">{PROFILE.location}, Nepal</span>
          </span>
          <span className="flex items-center gap-2 whitespace-nowrap rounded-full border border-white/15 bg-black/40 px-3 py-1.5 text-[13px] text-ink/85 backdrop-blur">
            <span className="dot-live relative inline-block h-2 w-2 rounded-full bg-[#3ddc84]" />
            Open to work
          </span>
        </figcaption>
      </div>
      {/* design-tool selection frame, like the hero heading */}
      <div aria-hidden className="pointer-events-none absolute -inset-2.5 rounded-[28px] border-[1.5px] border-hot opacity-0 transition-opacity duration-300 group-hover:opacity-100">
        {['-left-[5px] -top-[5px]', '-right-[5px] -top-[5px]', '-left-[5px] -bottom-[5px]', '-right-[5px] -bottom-[5px]'].map(pos => (
          <span key={pos} className={`absolute ${pos} h-2.5 w-2.5 border-[1.5px] border-hot bg-bg`} />
        ))}
        <span className="absolute -top-7 left-0 rounded bg-hot px-1.5 py-0.5 font-mono text-[13px] leading-none text-[#120802]">Photo · biwan.jpg</span>
        <span className="absolute -bottom-7 left-1/2 -translate-x-1/2 rounded bg-ink px-1.5 py-0.5 font-mono text-[13px] leading-none text-bg">4 : 5</span>
      </div>
    </figure>
  );
}

function About() {
  return (
    <section id="about" className="relative overflow-hidden border-t border-line py-24 sm:py-32">
      <div className="absolute inset-0 opacity-90">
        <Ribbons colors={['#ff6a3d', '#4d5bff', '#eef0f6']} thickness={22} length={1.3} spread={14} shape="comet" wave={0.4} fade />
      </div>
      <div className="wrap relative">
        <div className="grid items-center gap-14 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
          <div>
            <p className="m-0 mb-5 text-[15px] text-muted">
              {PROFILE.role} · {PROFILE.location} · {PROFILE.university}
            </p>
            <p className="h-display m-0 max-w-[22ch] text-[clamp(2rem,4.4vw,3.4rem)]">
              I enjoy solving problems, writing <span className="text-hot">clean code</span>, and turning ideas into working products.
            </p>
            <p className="mb-0 mt-8 max-w-[62ch] text-[17px] text-ink/85">{ABOUT}</p>
            <dl className="mt-8 grid grid-cols-2 gap-x-6 gap-y-5">
              {FACTS.map(f => (
                <div key={f.k}>
                  <dt className="text-sm text-muted">{f.k}</dt>
                  <dd className="m-0 mt-1 text-[17px]">{f.v}</dd>
                </div>
              ))}
            </dl>
            <a href={PROFILE.cv} {...ext} className="cursor-target mt-8 inline-block rounded-xl bg-ink px-5 py-3 font-semibold text-bg no-underline" data-cursor-label="CV">
              Download CV / Resume ↗
            </a>
          </div>
          <Portrait />
        </div>

        <h3 className="mb-4 mt-20 text-sm font-semibold text-muted">Core strengths</h3>
        <ul className="m-0 grid list-none gap-3 p-0 sm:grid-cols-2 lg:grid-cols-4">
          {STRENGTHS.map(s => (
            <li key={s.h} className="cursor-target rounded-2xl border border-line bg-bg/60 p-5 backdrop-blur" data-cursor-label="Strength">
              <p className="h-display m-0 text-xl">{s.h}</p>
              <p className="m-0 mt-1 text-[15px] text-muted">{s.p}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function Timeline() {
  return (
    <section id="timeline" className="relative border-t border-line py-20 sm:py-28">
      <div className="wrap">
        <SectionHead title="Academic & Tech Timeline" text="A linear progression of my academic qualifications and development milestones." />
        <ol className="m-0 list-none border-l border-line p-0">
          {TIMELINE.map((t, i) => (
            <li key={t.title} className="relative grid gap-2 pb-12 pl-8 last:pb-0 md:grid-cols-[12rem_minmax(0,1fr)] md:gap-10">
              <span className={`absolute -left-[7px] top-2 h-3.5 w-3.5 rounded-full border-2 border-bg ${i === TIMELINE.length - 1 ? 'dot-live bg-hot' : 'bg-laser'}`} />
              <p className="m-0 whitespace-nowrap pt-0.5 text-[15px] text-muted tabular-nums">{t.when}</p>
              <div>
                <h3 className="h-display m-0 text-2xl">{t.title}</h3>
                <p className="m-0 mt-1 text-[15px] text-hot">{t.where}</p>
                <p className="m-0 mt-3 max-w-[62ch] text-[16px] text-ink/80">{t.text}</p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {t.tags.map(g => (
                    <span key={g} className="rounded-full border border-line px-2.5 py-0.5 text-[13px] text-ink/75">#{g}</span>
                  ))}
                </div>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function GitHub() {
  const [data, setData] = useState<GithubData>(snapshot);
  useEffect(() => {
    let alive = true;
    fetchLive().then(d => alive && d && setData(d));
    return () => {
      alive = false;
    };
  }, []);
  const { current, longest } = useMemo(() => streaks(data.days), [data]);
  const [y, m, d] = data.asOf.split('-').map(Number);
  const asOf = new Date(y, m - 1, d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
  const stats = [
    { k: 'Contributions', v: data.total, s: 'last 12 months' },
    { k: 'Current streak', v: current, s: current === 1 ? 'day' : 'days' },
    { k: 'Longest streak', v: longest, s: longest === 1 ? 'day' : 'days' },
    { k: 'Active days', v: data.days.filter(d => d.count > 0).length, s: 'with commits' }
  ];
  return (
    <section id="github" className="relative border-t border-line py-20 sm:py-28">
      <div className="wrap">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="m-0 flex items-center gap-3 text-[15px] text-muted">
              <span className="grid h-8 w-8 place-items-center rounded-lg border border-hot/50 text-hot" aria-hidden>
                <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor"><path d="M12 .5a11.5 11.5 0 0 0-3.64 22.41c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.37-3.88-1.37-.53-1.33-1.28-1.69-1.28-1.69-1.05-.71.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.68 0-1.25.45-2.28 1.18-3.08-.12-.29-.51-1.46.11-3.04 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.62 1.58.23 2.75.11 3.04.74.8 1.18 1.83 1.18 3.08 0 4.41-2.69 5.38-5.25 5.67.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 12 .5Z" /></svg>
              </span>
              <span className="h-px w-10 bg-line" aria-hidden />
              Open source
            </p>
            <h2 className="h-display mb-0 mt-5 text-[clamp(2.8rem,7vw,5.4rem)] uppercase leading-[.92] tracking-[-0.03em]">On GitHub</h2>
          </div>
          <a href={`https://github.com/${GITHUB_USER}`} {...ext} className="cursor-target rounded-full border border-line px-6 py-3.5 font-semibold text-ink no-underline transition hover:border-hot" data-cursor-label="GitHub">
            @{GITHUB_USER} ↗
          </a>
        </div>

        <div className="rounded-[28px] border border-white/10 bg-[#0a0b11] p-6 sm:p-9">
          <dl className="m-0 grid grid-cols-2 gap-x-6 gap-y-8 lg:grid-cols-4">
            {stats.map(st => (
              <div key={st.k}>
                <dt className="text-sm text-muted">{st.k}</dt>
                <dd className="m-0 mt-2 font-display text-[clamp(2.6rem,5vw,3.6rem)] font-bold leading-none tabular-nums">{st.v}</dd>
                <p className="m-0 mt-2 text-sm text-muted">{st.s}</p>
              </div>
            ))}
          </dl>
          <div className="mt-10">
            <SnakeGraph key={`${data.asOf}-${data.live}`} days={data.days} />
          </div>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-4 text-[13px] text-muted">
            <span>{data.live ? `Live from GitHub · ${asOf}` : `Snapshot from ${asOf}`} · the snake eats one commit at a time</span>
            <span className="flex items-center gap-1.5">
              Less
              {LEVELS.map(c => (
                <span key={c} className="inline-block h-3 w-3 rounded-[3px]" style={{ background: c }} />
              ))}
              More
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}

function Contact() {
  return (
    <section id="contact" className="relative border-t border-line py-20 sm:py-28">
      <div className="wrap">
        <div className="mb-12 grid gap-4 md:grid-cols-[minmax(0,1fr)_minmax(0,24rem)] md:items-end">
          <h2 className="h-display m-0 text-[clamp(2.2rem,4.6vw,3.3rem)]">Send me a paper plane</h2>
          <p className="m-0 text-muted">
            Type a note, fold it, and watch it fly around the world. Or write to <span className="whitespace-nowrap text-ink">{PROFILE.email}</span> · <span className="whitespace-nowrap text-ink">{PROFILE.phone}</span>
          </p>
        </div>
        <PaperPlaneGlobe email={PROFILE.email} to={PROFILE.first} />
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="border-t border-line py-10">
      <div className="wrap flex flex-wrap items-center justify-between gap-6">
        <p className="m-0 text-muted">© 2026 {PROFILE.name}. All rights encrypted.</p>
        <div className="flex flex-wrap gap-2">
          {PROFILE.socials.map(s => (
            <a key={s.label} href={s.href} {...ext} className="cursor-target rounded-lg px-3 py-2 text-ink no-underline hover:text-hot" data-cursor-label={s.label}>
              {s.label}
            </a>
          ))}
          <a href="#top" className="cursor-target rounded-lg px-3 py-2 text-muted no-underline hover:text-ink" data-cursor-label="Up">
            Back to top ↑
          </a>
        </div>
      </div>
    </footer>
  );
}

export default function App() {
  const covers = useCovers();
  return (
    <>
      <Intro monogram="BEE" name={PROFILE.name} place="Lalitpur" />
      <TargetCursor cursorColor="#ffffff" cursorColorOnTarget="#ff6a3d" spinDuration={2.4} />
      <Nav />
      <main>
        <Hero covers={covers} />
        <Stack covers={covers} />
        <Work />
        <Gallery covers={covers} />
        <About />
        <Timeline />
        <GitHub />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
