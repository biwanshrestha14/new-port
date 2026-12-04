import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Line, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import stamp from '../../assets/biwan-stamp.png';

// Web3Forms access key: public by design, it only lets visitors submit to your inbox.
const WEB3FORMS_KEY = 'de5e1b9f-1508-421e-8646-daea42673c02';
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Original paper-plane globe: type a note, it inks onto a postcard, the sheet folds into a
 * paper plane that loops around a dot globe on a glowing trail and drops a pin on arrival.
 */

type Phase = 'idle' | 'folding' | 'flying' | 'landed';

const R = 1;
const DEST = { lat: 22, lon: 18 };

const toVec = (lat: number, lon: number, r = R) => {
  const a = THREE.MathUtils.degToRad(lat);
  const o = THREE.MathUtils.degToRad(lon);
  return new THREE.Vector3(Math.cos(a) * Math.sin(o) * r, Math.sin(a) * r, Math.cos(a) * Math.cos(o) * r);
};

function Dots() {
  const geo = useMemo(() => {
    const n = 7000;
    const pos = new Float32Array(n * 3);
    const col = new Float32Array(n * 3);
    const a = new THREE.Color('#1c2150');
    const b = new THREE.Color('#c3c9ff');
    const c = new THREE.Color();
    for (let i = 0; i < n; i++) {
      const y = 1 - (i / (n - 1)) * 2;
      const rad = Math.sqrt(1 - y * y);
      const th = i * 2.399963;
      const x = Math.cos(th) * rad, z = Math.sin(th) * rad;
      pos.set([x * 1.002, y * 1.002, z * 1.002], i * 3);
      const land = Math.sin(x * 3.1 + 1.3) * Math.cos(y * 2.7 - 0.4) + Math.sin(z * 4.2 + y * 1.7) * 0.6;
      c.copy(a).lerp(b, land > 0.35 ? 1 : 0.05);
      col.set([c.r, c.g, c.b], i * 3);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    return g;
  }, []);
  return (
    <points geometry={geo}>
      <pointsMaterial size={0.014} vertexColors sizeAttenuation transparent opacity={0.95} depthWrite={false} />
    </points>
  );
}

function Atmosphere() {
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: { c: { value: new THREE.Color('#5866ff') } },
        vertexShader: 'varying vec3 n; void main(){ n = normalize(normalMatrix * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
        fragmentShader: 'uniform vec3 c; varying vec3 n; void main(){ float i = pow(max(0.0, 0.62 - dot(n, vec3(0.,0.,1.))), 3.2); gl_FragColor = vec4(c, 1.0) * i * 1.1; }',
        side: THREE.BackSide,
        blending: THREE.AdditiveBlending,
        transparent: true,
        depthWrite: false
      }),
    []
  );
  return (
    <mesh scale={1.16} material={mat}>
      <sphereGeometry args={[R, 64, 64]} />
    </mesh>
  );
}

function Arcs({ dim = false }: { dim?: boolean }) {
  const arcs = useMemo(() => {
    const pairs = [
      [[48, -20], [10, 60]], [[-20, -50], [30, 10]], [[60, 100], [-10, 140]], [[5, -100], [40, -40]], [[-35, 20], [22, 18]], [[35, 140], [22, 18]]
    ];
    return pairs.map(([p, q]) => {
      const a = toVec(p[0], p[1], 1.01), b = toVec(q[0], q[1], 1.01);
      const mid = a.clone().add(b).multiplyScalar(0.5);
      mid.setLength(1 + a.distanceTo(b) * 0.45);
      return new THREE.QuadraticBezierCurve3(a, mid, b).getPoints(48);
    });
  }, []);
  const refs = useRef<any[]>([]);
  const op = useRef(0.55);
  useFrame((_, dt) => {
    op.current += ((dim ? 0.08 : 0.55) - op.current) * (1 - Math.exp(-dt * 4));
    refs.current.forEach((l, i) => {
      if (!l?.material) return;
      l.material.dashOffset -= dt * (0.25 + i * 0.03);
      l.material.opacity = op.current;
    });
  });
  return (
    <>
      {arcs.map((pts, i) => (
        <Line
          key={i}
          ref={el => { refs.current[i] = el; }}
          points={pts}
          color={i % 2 ? '#ff6a3d' : '#8f9bff'}
          lineWidth={1.4}
          dashed
          dashSize={0.18}
          gapSize={0.12}
          transparent
          opacity={0.55}
        />
      ))}
    </>
  );
}

function planeGeometry() {
  // a folded paper dart: nose +Z, two wings with a little dihedral, and a keel underneath
  const v = [
    0, 0, 0.55, -0.42, 0.07, -0.5, 0, 0.01, -0.46,
    0, 0, 0.55, 0, 0.01, -0.46, 0.42, 0.07, -0.5,
    0, 0, 0.55, 0, 0.01, -0.46, 0, -0.14, -0.5
  ];
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
  g.computeVertexNormals();
  return g;
}

// Flight path in world space: leaves from the left where the folded postcard hands off,
// loops behind the globe and comes round the front to touch down on the pin.
const CURVE = new THREE.CatmullRomCurve3(
  [
    new THREE.Vector3(-1.31, 0.58, 0.35),
    new THREE.Vector3(-1.18, 1.04, 0.5),
    new THREE.Vector3(-0.15, 1.32, 0.6),
    new THREE.Vector3(0.98, 0.95, 0.66),
    new THREE.Vector3(1.32, 0.0, 0.6),
    new THREE.Vector3(0.9, -0.92, 0.72),
    new THREE.Vector3(-0.1, -1.05, 0.95),
    new THREE.Vector3(-0.55, -0.45, 1.22),
    new THREE.Vector3(-0.15, -0.06, 1.22),
    new THREE.Vector3(0, 0, 1.04)
  ],
  false,
  'centripetal'
);
const FLY = 6.2;
const TRAIL_PTS = 140;
const TRAIL_SPAN = 0.3;
const easeFlight = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2) * 0.98 + t * 0.02;

function Plane({ phase, onLanded }: { phase: Phase; onLanded: () => void }) {
  const mesh = useRef<THREE.Mesh>(null);
  const core = useRef<any>(null);
  const glow = useRef<any>(null);
  const start = useRef<number | null>(null);
  const landed = useRef(false);
  const fade = useRef(1);
  const geo = useMemo(planeGeometry, []);
  const tmp = useMemo(
    () => ({ p: new THREE.Vector3(), t: new THREE.Vector3(), t2: new THREE.Vector3(), up: new THREE.Vector3(), d: new THREE.Object3D(), pos: new Float32Array(TRAIL_PTS * 3), col: new Float32Array(TRAIL_PTS * 3) }),
    []
  );
  const coral = useMemo(() => new THREE.Color('#ff7a4d'), []);
  const initial = useMemo(() => Array.from({ length: TRAIL_PTS }, () => CURVE.getPointAt(0).toArray() as [number, number, number]), []);
  const black = useMemo(() => Array.from({ length: TRAIL_PTS }, () => [0, 0, 0] as [number, number, number]), []);

  useEffect(() => {
    if (phase === 'flying') {
      start.current = null;
      landed.current = false;
      fade.current = 1;
    }
  }, [phase]);

  useFrame(({ clock }, dt) => {
    const m = mesh.current;
    if (!m || (phase !== 'flying' && phase !== 'landed')) return;
    if (start.current === null) start.current = clock.elapsedTime;
    const t = Math.min((clock.elapsedTime - start.current) / FLY, 1);
    const u = easeFlight(t);

    // position + smooth orientation along the curve, banking into turns
    CURVE.getPointAt(u, tmp.p);
    CURVE.getTangentAt(Math.min(u, 0.999), tmp.t);
    CURVE.getTangentAt(Math.min(u + 0.03, 0.999), tmp.t2);
    tmp.up.copy(tmp.p).normalize().lerp(new THREE.Vector3(0, 1, 0), 0.35).normalize();
    tmp.d.position.copy(tmp.p);
    tmp.d.up.copy(tmp.up);
    tmp.d.lookAt(tmp.p.clone().add(tmp.t));
    const turn = new THREE.Vector3().crossVectors(tmp.t, tmp.t2).dot(tmp.up);
    tmp.d.rotateZ(THREE.MathUtils.clamp(-turn * 9, -0.75, 0.75));
    m.position.copy(tmp.p);
    m.quaternion.slerp(tmp.d.quaternion, 1 - Math.exp(-dt * 10));
    if (t < 0.02) m.quaternion.copy(tmp.d.quaternion);

    // touch down: shrink into the pin
    const land = THREE.MathUtils.smoothstep(t, 0.9, 1);
    m.scale.setScalar(0.32 * (1 - land * 0.88) * THREE.MathUtils.smoothstep(t, 0, 0.04) + 0.0001);

    if (t >= 1 && !landed.current) {
      landed.current = true;
      onLanded();
    }
    if (landed.current) fade.current = Math.max(0, fade.current - dt * 0.9);

    // trail: the last stretch of the curve, fading from coral to nothing
    const u0 = Math.max(0, u - TRAIL_SPAN);
    for (let i = 0; i < TRAIL_PTS; i++) {
      const k = i / (TRAIL_PTS - 1);
      CURVE.getPointAt(u0 + (u - u0) * k, tmp.p);
      tmp.pos.set([tmp.p.x, tmp.p.y, tmp.p.z], i * 3);
      const a = Math.pow(k, 1.6) * fade.current;
      tmp.col.set([coral.r * a, coral.g * a, coral.b * a], i * 3);
    }
    for (const l of [core.current, glow.current]) {
      if (!l?.geometry) continue;
      l.visible = fade.current > 0.01;
      if (l.material && l.material.blending !== THREE.AdditiveBlending) {
        l.material.blending = THREE.AdditiveBlending;
        l.material.needsUpdate = true;
      }
      l.geometry.setPositions(tmp.pos);
      l.geometry.setColors(tmp.col);
    }
  });

  if (phase !== 'flying' && phase !== 'landed') return null;
  return (
    <>
      <Line ref={glow} points={initial} vertexColors={black} lineWidth={14} transparent opacity={0.3} blending={THREE.AdditiveBlending} depthWrite={false} />
      <Line ref={core} points={initial} vertexColors={black} lineWidth={3.4} transparent blending={THREE.AdditiveBlending} depthWrite={false} />
      <mesh ref={mesh} geometry={geo} scale={0.0001} position={CURVE.getPointAt(0)}>
        <meshStandardMaterial color="#fbf8f1" emissive="#ffffff" emissiveIntensity={0.32} side={THREE.DoubleSide} flatShading roughness={0.55} />
      </mesh>
    </>
  );
}

function Pin({ show }: { show: boolean }) {
  const g = useRef<THREE.Group>(null);
  const ring = useRef<THREE.Mesh>(null);
  const s = useRef(0);
  const v = useRef(0);
  const pos = useMemo(() => toVec(DEST.lat, DEST.lon, 1.0), []);
  const quat = useMemo(() => new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), pos.clone().normalize()), [pos]);
  useFrame(({ clock }, dt) => {
    const goal = show ? 1 : 0;
    v.current += ((goal - s.current) * 180 - v.current * 14) * Math.min(dt, 0.033);
    s.current += v.current * Math.min(dt, 0.033);
    if (g.current) g.current.scale.setScalar(Math.max(0.0001, s.current));
    if (ring.current) {
      const k = (clock.elapsedTime % 1.6) / 1.6;
      ring.current.scale.setScalar(0.5 + k * 2.2);
      (ring.current.material as THREE.MeshBasicMaterial).opacity = (1 - k) * 0.8;
    }
  });
  return (
    <group position={pos} quaternion={quat}>
      <group ref={g} scale={0.0001}>
        <mesh position={[0, 0.16, 0]}>
          <sphereGeometry args={[0.045, 24, 24]} />
          <meshStandardMaterial color="#ff6a3d" emissive="#ff6a3d" emissiveIntensity={0.8} />
        </mesh>
        <mesh position={[0, 0.07, 0]}>
          <cylinderGeometry args={[0.006, 0.006, 0.14, 8]} />
          <meshBasicMaterial color="#f4f1ea" />
        </mesh>
        <mesh ref={ring} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 0]}>
          <ringGeometry args={[0.04, 0.05, 40]} />
          <meshBasicMaterial color="#ff6a3d" transparent side={THREE.DoubleSide} />
        </mesh>
      </group>
    </group>
  );
}

function Scene({ phase, onLanded }: { phase: Phase; onLanded: () => void }) {
  const globe = useRef<THREE.Group>(null);
  const home = useMemo(() => new THREE.Vector3(0, 0, 4.4), []);
  const aim = useRef<{ x: number; y: number } | null>(null);

  useFrame(({ camera }, dt) => {
    const g = globe.current;
    if (!g) return;
    const k = 1 - Math.exp(-dt * 1.6);
    if (phase === 'idle') {
      aim.current = null;
      g.rotation.y += dt * 0.08;
      g.rotation.x += (0.25 - g.rotation.x) * k;
      return;
    }
    if (phase === 'folding' || phase === 'flying') {
      // ease the camera home and turn the destination to face us by the time the plane arrives
      camera.position.lerp(home, 1 - Math.exp(-dt * 3));
      camera.lookAt(0, 0, 0);
      if (!aim.current) {
        const ty = -THREE.MathUtils.degToRad(DEST.lon);
        const turns = Math.round((g.rotation.y - ty) / (Math.PI * 2));
        aim.current = { x: THREE.MathUtils.degToRad(DEST.lat), y: ty + turns * Math.PI * 2 };
      }
      g.rotation.y += (aim.current.y - g.rotation.y) * k;
      g.rotation.x += (aim.current.x - g.rotation.x) * k;
    }
  });

  const flying = phase === 'folding' || phase === 'flying';
  return (
    <>
      <ambientLight intensity={0.65} />
      <directionalLight position={[3, 4, 5]} intensity={2.2} />
      <group ref={globe} rotation={[0.25, 0, 0]}>
        <mesh>
          <sphereGeometry args={[R * 0.995, 64, 64]} />
          <meshStandardMaterial color="#080a14" roughness={0.9} metalness={0.1} />
        </mesh>
        <Dots />
        <Arcs dim={flying} />
        <Pin show={phase === 'landed'} />
      </group>
      <Atmosphere />
      <Plane phase={phase} onLanded={onLanded} />
      <OrbitControls enableZoom={false} enablePan={false} rotateSpeed={0.45} enableDamping enabled={phase === 'idle' || phase === 'landed'} />
    </>
  );
}

export default function PaperPlaneGlobe({ email, to = 'the studio' }: { email: string; to?: string }) {
  const [phase, setPhase] = useState<Phase>('idle');
  const sheetRef = useRef<HTMLDivElement>(null);
  const creaseRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const anims = useRef<Animation[]>([]);
  const timer = useRef<number>(0);
  const [msg, setMsg] = useState('');
  const [from, setFrom] = useState('');
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
  const [visible, setVisible] = useState(true);
  const [delivery, setDelivery] = useState<'idle' | 'sending' | 'sent' | 'failed'>('idle');
  const [honey, setHoney] = useState('');

  const deliver = async () => {
    setDelivery('sending');
    try {
      const res = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          access_key: WEB3FORMS_KEY,
          subject: `New portfolio message from ${from.trim()}`,
          from_name: 'Portfolio contact form',
          email: from.trim(),
          replyto: from.trim(),
          message: msg,
          botcheck: honey
        })
      });
      const data = await res.json().catch(() => null);
      setDelivery(res.ok && data?.success ? 'sent' : 'failed');
    } catch {
      setDelivery('failed');
    }
  };
  const wrap = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { rootMargin: '200px' });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const send = () => {
    if (!msg.trim()) {
      setError('Write a few words first, the plane needs something to carry.');
      return;
    }
    if (!EMAIL_RE.test(from.trim())) {
      setError('Add your email so I can write back.');
      return;
    }
    setError('');
    deliver();
    setPhase('folding');
    const sheet = sheetRef.current, stage = stageRef.current;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!sheet || !stage || reduce || typeof sheet.animate !== 'function') {
      if (sheet) sheet.style.opacity = '0';
      timer.current = window.setTimeout(() => setPhase('flying'), 60);
      return;
    }
    // fold the card into a dart, then throw it at the spot where the 3D plane takes over
    const a = sheet.getBoundingClientRect(), b = stage.getBoundingClientRect();
    const dx = b.left + b.width * 0.08 - (a.left + a.width / 2);
    const dy = b.top + b.height * 0.315 - (a.top + a.height / 2);
    const io = 'cubic-bezier(.65,0,.35,1)';
    const dart = 'polygon(0% 32%, 46% 46%, 100% 50%, 100% 50%, 46% 54%, 0% 68%)';
    const DURATION = 1800;
    const fold = sheet.animate(
      [
        { offset: 0, clipPath: 'polygon(0% 0%, 50% 0%, 100% 0%, 100% 100%, 50% 100%, 0% 100%)', transform: 'translate(0px, 0px) perspective(900px) rotateX(0deg) rotate(0deg) scale(1)', opacity: 1, easing: io },
        { offset: 0.2, clipPath: 'polygon(0% 0%, 50% 12%, 100% 0%, 100% 100%, 50% 88%, 0% 100%)', transform: 'translate(0px, -12px) perspective(900px) rotateX(16deg) rotate(0deg) scale(0.97)', opacity: 1, easing: io },
        { offset: 0.42, clipPath: 'polygon(0% 20%, 50% 34%, 100% 20%, 100% 80%, 50% 66%, 0% 80%)', transform: 'translate(0px, -8px) perspective(900px) rotateX(6deg) rotate(-2deg) scale(0.86)', opacity: 1, easing: io },
        { offset: 0.62, clipPath: dart, transform: 'translate(0px, 0px) perspective(900px) rotateX(0deg) rotate(-8deg) scale(0.6)', opacity: 1, easing: 'cubic-bezier(.45,0,.7,.2)' },
        { offset: 0.7, clipPath: dart, transform: 'translate(-14px, 6px) perspective(900px) rotateX(0deg) rotate(-4deg) scale(0.6)', opacity: 1, easing: 'cubic-bezier(.3,.1,.6,1)' },
        { offset: 1, clipPath: dart, transform: `translate(${dx}px, ${dy}px) perspective(900px) rotateX(0deg) rotate(-26deg) scale(0.12)`, opacity: 0 }
      ],
      { duration: DURATION, fill: 'forwards' }
    );
    const creases = creaseRef.current?.animate(
      [{ opacity: 0 }, { opacity: 0.75, offset: 0.25 }, { opacity: 0.75, offset: 0.6 }, { opacity: 0, offset: 0.7 }, { opacity: 0 }],
      { duration: DURATION, fill: 'forwards' }
    );
    anims.current = [fold, ...(creases ? [creases] : [])];
    timer.current = window.setTimeout(() => setPhase('flying'), DURATION - 220);
  };

  const reset = () => {
    window.clearTimeout(timer.current);
    anims.current.forEach(a => a.cancel());
    anims.current = [];
    if (sheetRef.current) sheetRef.current.style.opacity = '';
    setPhase('idle');
    setMsg('');
    setCopied(false);
    setDelivery('idle');
  };

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(`To: ${email}\nFrom: ${from || '(your email)'}\n\n${msg}`);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  const chars = Array.from(msg);
  const busy = phase === 'folding' || phase === 'flying';

  return (
    <div ref={wrap} className="grid items-center gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
      <div className="relative">
        {/* postcard */}
        <div ref={sheetRef} className="relative rounded-sm bg-[#f4f1ea] p-6 text-[#1a1712] shadow-[0_30px_80px_-20px_rgba(0,0,0,.8)] will-change-transform sm:p-8">
          <div
            ref={creaseRef}
            aria-hidden
            className="pointer-events-none absolute inset-0 z-10 opacity-0"
            style={{
              background:
                'linear-gradient(180deg, transparent calc(50% - 1px), rgba(26,23,18,.28) 50%, transparent calc(50% + 1px)), linear-gradient(28deg, transparent calc(50% - 1px), rgba(26,23,18,.18) 50%, transparent calc(50% + 1px)), linear-gradient(-28deg, transparent calc(50% - 1px), rgba(26,23,18,.18) 50%, transparent calc(50% + 1px)), linear-gradient(90deg, rgba(0,0,0,.08), transparent 30%, transparent 70%, rgba(0,0,0,.08))'
            }}
          />
          <div className="flex items-start justify-between gap-4 border-b border-[#1a1712]/15 pb-3">
            <div className="font-mono text-[13px] uppercase tracking-wide text-[#1a1712]/60">Postcard</div>
            <div className="grid h-16 w-14 shrink-0 place-items-center rounded-[3px] border-2 border-dashed border-hot/70 bg-white p-1 shadow-[0_2px_6px_rgba(0,0,0,.12)]">
              {/* <img src={stamp} alt="" className="h-11 w-11 rounded-full object-cover" /> */}
            </div>
          </div>
          <div className="mt-4 min-h-[150px] whitespace-pre-wrap break-words font-mono text-[15px] leading-[30px] [background:repeating-linear-gradient(transparent_0_29px,rgba(26,23,18,.12)_29px_30px)]" aria-live="polite">
            {chars.length === 0 && <span className="text-[#1a1712]/40">Your words will print here…</span>}
            {chars.map((ch, i) => (
              <span key={i} className="ink">{ch}</span>
            ))}
            {phase === 'idle' && <span className="caret" />}
          </div>
          <div className="mt-3 flex justify-between gap-3 font-mono text-[13px] text-[#1a1712]/60">
            <span className="truncate">From: {from || 'you'}</span>
            <span className="truncate">To: {to}</span>
          </div>
        </div>

        {phase !== 'landed' ? (
          <form
            className={`mt-6 grid gap-3 transition-opacity ${busy ? 'pointer-events-none opacity-40' : ''}`}
            onSubmit={e => {
              e.preventDefault();
              send();
            }}
          >
            <label className="grid gap-1.5 text-sm text-muted">
              Your message
              <textarea
                id="pp-msg"
                value={msg}
                maxLength={280}
                rows={3}
                onChange={e => setMsg(e.target.value)}
                placeholder={`Hi ${to}, I'd love to work with you on…`}
                className="cursor-target resize-none rounded-xl border border-line bg-panel px-4 py-3 text-base text-ink outline-none placeholder:text-muted/60 focus:border-hot"
                data-cursor-label="Write"
              />
            </label>
            <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto]">
              <label className="grid gap-1.5 text-sm text-muted">
                Your email
                <input
                  id="pp-from"
                  type="email"
                  required
                  value={from}
                  onChange={e => setFrom(e.target.value)}
                  placeholder="you@company.com"
                  className="cursor-target h-12 rounded-xl border border-line bg-panel px-4 text-base text-ink outline-none placeholder:text-muted/60 focus:border-hot"
                  data-cursor-label="Email"
                />
              </label>
              <button
                type="submit"
                className="cursor-target h-12 self-end rounded-xl bg-hot px-6 font-semibold text-[#160803] transition hover:brightness-110"
                data-cursor-label="Fold & fly"
              >
                Fold &amp; send
              </button>
            </div>
            {/* honeypot: hidden from people, bots fill it in */}
            <input type="checkbox" tabIndex={-1} autoComplete="off" checked={!!honey} onChange={e => setHoney(e.target.checked ? 'on' : '')} className="hidden" aria-hidden />
            {error && <p className="m-0 text-sm text-hot">{error}</p>}
            <p className="m-0 text-sm text-muted">{msg.length}/280</p>
          </form>
        ) : (
          <div className="absolute inset-0 grid content-center gap-4 rounded-2xl border border-line bg-panel/90 p-8 backdrop-blur">
            {delivery === 'failed' ? (
              <>
                <p className="h-display m-0 text-3xl">The plane got lost.</p>
                <p className="m-0 text-muted">
                  Your message couldn't be delivered. Copy it and send it to <span className="text-ink">{email}</span> instead.
                </p>
              </>
            ) : delivery === 'sent' ? (
              <>
                <p className="h-display m-0 text-3xl">Your plane has landed.</p>
                <p className="m-0 text-muted">
                  Message delivered. I'll reply to <span className="text-ink">{from.trim()}</span> soon.
                </p>
              </>
            ) : (
              <>
                <p className="h-display m-0 text-3xl">Touching down…</p>
                <p className="m-0 text-muted">Delivering your message.</p>
              </>
            )}
            <div className="flex flex-wrap gap-3">
              {delivery === 'failed' && (
                <>
                  <button onClick={copy} className="cursor-target h-12 rounded-xl bg-hot px-5 font-semibold text-[#160803]" data-cursor-label="Copy">
                    {copied ? 'Copied ✓' : 'Copy message'}
                  </button>
                  <a href={`mailto:${email}?body=${encodeURIComponent(msg)}`} className="cursor-target grid h-12 place-items-center rounded-xl border border-line px-5 text-ink no-underline" data-cursor-label="Email">
                    Open email app
                  </a>
                </>
              )}
              <button onClick={reset} className="cursor-target h-12 rounded-xl px-4 text-muted underline underline-offset-4" data-cursor-label="Again">
                Write another
              </button>
            </div>
          </div>
        )}
      </div>

      <div ref={stageRef} className="relative aspect-square w-full max-w-[640px] justify-self-center">
        <Canvas
          camera={{ position: [0, 0, 4.4], fov: 42 }}
          dpr={[1, 2]}
          frameloop={visible ? 'always' : 'never'}
          gl={{ antialias: true, alpha: true }}
          aria-label="Interactive globe. Drag to spin."
        >
          <Scene phase={phase} onLanded={() => setPhase('landed')} />
        </Canvas>
        <p className="pointer-events-none absolute bottom-2 left-1/2 m-0 -translate-x-1/2 whitespace-nowrap text-sm text-muted">
          {phase === 'flying' ? 'In flight…' : phase === 'landed' ? 'Delivered to the pin' : 'Drag to spin the globe'}
        </p>
      </div>
    </div>
  );
}
