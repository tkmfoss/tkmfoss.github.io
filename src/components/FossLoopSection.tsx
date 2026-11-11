import React, { useEffect, useRef, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';

interface FossLoopSectionProps {
  onSelectTab: (tab: string) => void;
}

interface SourceGroup {
  name: string;
  y: number;
  rows: number;
  cols: number;
  depth: number;
  color: string;
  items: string[];
}

interface FiberThread {
  srcIdx: number;
  name: string;
  srcY: number;
  column: number;
  x: number;
  y: number;
  z: number;
  delay: number;
  alpha: number;
  title: string | null;
  sx: number;
  sy: number;
}

interface LaneCluster {
  name: string;
  z: number;
  color: string;
  cloud: [number, number, number];
  baseRate: number;
  improvedRate: number;
  items: string[];
}

interface CohortBead {
  x: number;
  rowZ: number;
  laneIdx: number;
  armKey: 'history' | 'baseline' | 'improved';
  cloudPos: [number, number, number];
  size: number;
  highlighted: boolean;
  label: string;
  sx: number;
  sy: number;
  sa: number;
}

const TAU = Math.PI * 2;
const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const span = (p: number, a: number, b: number) => clamp((p - a) / (b - a));
const smooth = (t: number) => t * t * (3 - 2 * t);
const smoother = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);

const SOURCES: SourceGroup[] = [
  {
    name: 'Knowledge',
    y: 185,
    rows: 10,
    cols: 4,
    depth: 105,
    color: '0, 255, 102', // FOSS emerald #00ff66
    items: [
      'GNU/Linux dual-booting',
      'Arch & Debian workflows',
      'Shell scripting basics',
      'Systemd & services',
      'SSH & GPG commit signing',
      'Kernel modules & compilation',
      'Docker & containers',
      'Self-hosted infrastructure',
      'Open documentation crafts',
      'GNU GPL & MIT licensing',
    ],
  },
  {
    name: 'Tools',
    y: 0,
    rows: 6,
    cols: 2,
    depth: -95,
    color: '0, 240, 255', // Cyber cyan #00f0ff
    items: [
      'Git rebase & bisect',
      'Neovim & LSP configs',
      'Tmux sessions',
      'CI/CD automated checks',
      'Static site generators',
      'Upstream patch formatting',
    ],
  },
  {
    name: 'Guidance',
    y: -185,
    rows: 8,
    cols: 3,
    depth: 35,
    color: '245, 158, 11', // Amber #f59e0b
    items: [
      'Debug with first-year peers',
      'Write reproducible bug reports',
      'Zero gatekeeping onboarding',
      'Keep campus projects public',
      'Review code constructively',
      'Document setup for newcomers',
      'Ship incremental pull requests',
      'Pass knowledge to the next cohort',
    ],
  },
];

const LANES: LaneCluster[] = [
  {
    name: 'Linux Clinics',
    z: -400,
    color: '0, 255, 102', // #00ff66
    cloud: [-740, -210, 110],
    baseRate: 0.72,
    improvedRate: 0.96,
    items: [
      'EFI partition dual-boot verified',
      'Fedora Workstation installed cleanly',
      'Hardware Wi-Fi firmware configured',
      'Neovim + zsh dotfile starter synced',
    ],
  },
  {
    name: 'Open Sprints',
    z: -200,
    color: '0, 240, 255', // #00f0ff
    cloud: [-210, -110, -85],
    baseRate: 0.65,
    improvedRate: 0.95,
    items: [
      'First upstream issue triaged & claimed',
      'PR #148 merged after maintainer review',
      'Signed-off commits verified via GPG',
      'FOSSSoC Season 1 weekly leaderboard live',
    ],
  },
  {
    name: 'FOSSMeet',
    z: 0,
    color: '245, 158, 11', // #f59e0b
    cloud: [-350, 230, 50],
    baseRate: 0.7,
    improvedRate: 0.94,
    items: [
      'Lightning talk: Linux networking internals',
      'Hands-on Rust CLI hackathon team',
      'Panel on free software in academia',
      'Campus showcase with 12 student demos',
    ],
  },
  {
    name: 'Open Repos',
    z: 200,
    color: '167, 139, 250', // Soft violet #a78bfa
    cloud: [310, 210, -100],
    baseRate: 0.68,
    improvedRate: 0.95,
    items: [
      'tkmfoss.github.io static UI shipped',
      'Discord operations bot automated',
      'Campus workstation bootstrap script',
      'Awesome TKMCE resource index updated',
    ],
  },
  {
    name: 'Mentorship',
    z: 400,
    color: '94, 234, 212', // Mint teal #5eead4
    cloud: [760, -40, 90],
    baseRate: 0.66,
    improvedRate: 0.96,
    items: [
      'Senior student pairing with freshers',
      'Weekly peer code review circle',
      '35+ alumni stewards guiding cohorts',
      'Open handbook updated every semester',
    ],
  },
];

const CHAPTERS = [
  {
    key: 'build',
    label: 'Build',
    title: 'Build.',
    subtitle: 'Bring open knowledge, toolchains, and peer guidance together.',
    stop: 0.12,
  },
  {
    key: 'observe',
    label: 'Observe',
    title: 'Observe.',
    subtitle: 'See how every Linux clinic, workshop, and pull request adds up.',
    stop: 0.50,
  },
  {
    key: 'improve',
    label: 'Improve',
    title: 'Improve.',
    subtitle: 'Every cohort ships more code and mentors newcomers forward.',
    stop: 0.88,
  },
];

export const FossLoopSection: React.FC<FossLoopSectionProps> = ({ onSelectTab }) => {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [reducedMotion] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  );
  const [activeChapter, setActiveChapter] = useState(0);
  const [hoverInfo, setHoverInfo] = useState<{
    title: string;
    tag: string;
    color: string;
    left: number;
    top: number;
  } | null>(null);

  const manualStopRef = useRef<number | null>(null);
  const wakeRef = useRef<(() => void) | null>(null);
  const reducedMotionRef = useRef(reducedMotion);

  useEffect(() => {
    reducedMotionRef.current = reducedMotion;
  }, [reducedMotion]);

  useEffect(() => {
    const section = sectionRef.current;
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    if (!section || !stage || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Deterministic seeded PRNG so dot layouts stay stable across renders
    let seed = 20260914;
    const rand = () => {
      seed = (seed + 1831565813) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    const gauss = () =>
      Math.sqrt(-2 * Math.log(Math.max(1e-6, 1 - rand()))) * Math.cos(TAU * rand());

    const START_X = -860;
    const PITCH_Y = 9;
    const PITCH_Z = 110;
    const threads: FiberThread[] = [];
    SOURCES.forEach((src, srcIdx) => {
      const top = src.y + ((src.rows - 1) * PITCH_Y) / 2;
      const near = src.depth - ((src.cols - 1) * PITCH_Z) / 2;
      for (let r = 0; r < src.rows; r++) {
        for (let c = 0; c < src.cols; c++) {
          threads.push({
            srcIdx,
            name: src.name,
            srcY: src.y,
            column: c,
            x: START_X + c * 28,
            y: top - r * PITCH_Y,
            z: near + c * PITCH_Z,
            delay: r * 32 + c * 55,
            alpha: 0.16 + 0.2 * (1 - c / src.cols) + rand() * 0.06,
            title: c === 0 && r < src.items.length ? src.items[r] : null,
            sx: 0,
            sy: 0,
          });
        }
      }
    });

    const TODAY = 2100;
    const END = 2950;
    const COL = 22;
    const ROW_GAP = 24;
    const historyCurve = () => 8;
    const improvedCurve = (x: number) => {
      if (x <= TODAY) return historyCurve();
      const t = clamp((x - TODAY) / (END - TODAY));
      return 8 + 360 * ((Math.exp(2.8 * t) - 1) / (Math.exp(2.8) - 1));
    };
    const baselineCurve = (x: number) => {
      if (x <= TODAY) return historyCurve();
      const t = clamp((x - TODAY) / (END - TODAY));
      return 8 + 26 * t;
    };

    const beads: CohortBead[] = [];
    const arms: Array<{
      key: 'history' | 'baseline' | 'improved';
      x0: number;
      x1: number;
    }> = [
      { key: 'history', x0: 0, x1: TODAY },
      { key: 'baseline', x0: TODAY, x1: END },
      { key: 'improved', x0: TODAY, x1: END },
    ];

    arms.forEach((arm) => {
      LANES.forEach((lane, laneIdx) => {
        for (let r = 0; r < 3; r++) {
          const rowZ = lane.z + (r - 1) * ROW_GAP;
          for (let x = arm.x0 + COL / 2; x < arm.x1; x += COL) {
            if (rand() > 0.28 + 0.68 * clamp(x / 650)) continue;
            const rate = arm.key === 'improved' ? lane.improvedRate : lane.baseRate;
            const reach = rand() < 0.14 ? 1.85 : 1;
            beads.push({
              x,
              rowZ,
              laneIdx,
              armKey: arm.key,
              cloudPos: [
                TODAY * 0.5 + lane.cloud[0] + gauss() * 155 * reach,
                lane.cloud[1] + gauss() * 115 * reach,
                lane.cloud[2] + gauss() * 140 * reach,
              ],
              size: 1.05 + rand() * 0.65,
              highlighted: rand() < rate,
              label: lane.items[beads.length % lane.items.length],
              sx: 0,
              sy: 0,
              sa: 0,
            });
          }
        }
      });
    });

    const makeGlowSprite = (rgb: string) => {
      const sprite = document.createElement('canvas');
      sprite.width = 64;
      sprite.height = 64;
      const gCtx = sprite.getContext('2d');
      if (gCtx) {
        const g = gCtx.createRadialGradient(32, 32, 0, 32, 32, 32);
        g.addColorStop(0, `rgba(${rgb}, 0.78)`);
        g.addColorStop(0.2, `rgba(${rgb}, 0.34)`);
        g.addColorStop(0.5, `rgba(${rgb}, 0.08)`);
        g.addColorStop(1, `rgba(${rgb}, 0)`);
        gCtx.fillStyle = g;
        gCtx.fillRect(0, 0, 64, 64);
      }
      return sprite;
    };

    const hubGlow = makeGlowSprite('0, 255, 102');
    const sourceGlows = SOURCES.map((s) => makeGlowSprite(s.color));
    const laneGlows = LANES.map((l) => makeGlowSprite(l.color));

    let width = canvas.clientWidth || 1200;
    let height = canvas.clientHeight || 720;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let viewScale = 1;
    let ox = 0;
    let oy = 0;

    const resize = () => {
      width = canvas.clientWidth || window.innerWidth;
      height = canvas.clientHeight || 720;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      viewScale = clamp(Math.min(width / 1360, height / 760), 0.28, 1.15);
      ox = width * 0.5;
      oy = height * 0.58;
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(stage);

    let progress = reducedMotionRef.current ? CHAPTERS[0].stop : 0.08;
    let targetProgress = progress;
    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
    const gravity = { x: 0, y: 0, tx: 0, ty: 0, strength: 0, target: 0 };
    let isVisible = true;
    let rafId = 0;
    let startTime = performance.now();
    let shownChapter = 0;

    const syncScroll = () => {
      if (reducedMotionRef.current) {
        targetProgress = manualStopRef.current ?? CHAPTERS[shownChapter].stop;
        return;
      }
      const rect = section.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      const travel = Math.max(1, section.offsetHeight - vh);
      const raw = clamp(-rect.top / travel, 0, 1);
      targetProgress = manualStopRef.current !== null ? manualStopRef.current : raw;

      const ch = raw < 0.34 ? 0 : raw < 0.68 ? 1 : 2;
      if (manualStopRef.current === null && ch !== shownChapter) {
        shownChapter = ch;
        setActiveChapter(ch);
      }
    };

    const onScroll = () => {
      manualStopRef.current = null;
      syncScroll();
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointer.tx = clamp((e.clientX - rect.left) / Math.max(1, width) - 0.5, -0.5, 0.5);
      pointer.ty = clamp((e.clientY - rect.top) / Math.max(1, height) - 0.5, -0.5, 0.5);
      if (e.pointerType !== 'touch') {
        gravity.tx = e.clientX - rect.left;
        gravity.ty = e.clientY - rect.top;
        gravity.target = 1;
      }

      const px = e.clientX - rect.left;
      const py = e.clientY - rect.top;
      if (progress < 0.36) {
        let bestThread: FiberThread | null = null;
        let bestDist = 18;
        for (let i = 0; i < threads.length; i++) {
          const th = threads[i];
          if (!th.title) continue;
          const d = Math.hypot(px - th.sx, py - th.sy);
          if (d < bestDist) {
            bestDist = d;
            bestThread = th;
          }
        }
        if (bestThread && bestThread.title) {
          canvas.style.cursor = 'pointer';
          setHoverInfo({
            title: bestThread.title,
            tag: bestThread.name,
            color: `rgb(${SOURCES[bestThread.srcIdx].color})`,
            left: Math.min(px + 14, width - 270),
            top: Math.max(72, py - 46),
          });
          return;
        }
      } else {
        let bestBead: CohortBead | null = null;
        let bestDist = 15;
        for (let i = 0; i < beads.length; i++) {
          const b = beads[i];
          if (b.sa < 0.25) continue;
          const d = Math.hypot(px - b.sx, py - b.sy);
          if (d < bestDist) {
            bestDist = d;
            bestBead = b;
          }
        }
        if (bestBead) {
          canvas.style.cursor = 'pointer';
          setHoverInfo({
            title: bestBead.label,
            tag: LANES[bestBead.laneIdx].name,
            color: `rgb(${LANES[bestBead.laneIdx].color})`,
            left: Math.min(px + 14, width - 270),
            top: Math.max(72, py - 46),
          });
          return;
        }
      }
      canvas.style.cursor = '';
      setHoverInfo(null);
    };

    const onPointerLeave = () => {
      pointer.tx = 0;
      pointer.ty = 0;
      gravity.target = 0;
      canvas.style.cursor = '';
      setHoverInfo(null);
    };

    const projectPoint = (
      x: number,
      y: number,
      z: number,
      cam: {
        tx: number;
        ty: number;
        tz: number;
        yaw: number;
        pitch: number;
        d: number;
        scale: number;
        ax: number;
        ay: number;
      }
    ) => {
      const cy = Math.cos(cam.yaw);
      const sy = Math.sin(cam.yaw);
      const cp = Math.cos(cam.pitch);
      const sp = Math.sin(cam.pitch);
      const vx = x - cam.tx;
      const vy = y - cam.ty;
      const vz = z - cam.tz;
      const x1 = vx * cy - vz * sy;
      const z1 = vx * sy + vz * cy;
      const y2 = vy * cp + z1 * sp;
      const depth = Math.max(80, cam.d - vy * sp + z1 * cp);
      const f = cam.scale * cam.d;
      return {
        x: cam.ax + ((f * x1) / depth) * viewScale,
        y: cam.ay - ((f * y2) / depth) * viewScale,
        k: cam.d / depth,
      };
    };

    const applyGravity = (sx: number, sy: number, weight = 1) => {
      if (gravity.strength < 0.01 || weight <= 0) return { x: sx, y: sy };
      const dx = gravity.x - sx;
      const dy = gravity.y - sy;
      const dist = Math.hypot(dx, dy);
      const rad = 165 * viewScale;
      if (dist >= rad) return { x: sx, y: sy };
      const pull = 0.55 * gravity.strength * weight * Math.pow(1 - dist / rad, 2);
      return { x: sx + dx * pull, y: sy + dy * pull };
    };

    const drawFrame = (now: number) => {
      if (!isVisible) return;
      const elapsed = reducedMotionRef.current ? 0 : now - startTime;

      const stepFactor = reducedMotionRef.current ? 1 : 0.085;
      progress = mix(progress, targetProgress, stepFactor);
      pointer.x = mix(pointer.x, pointer.tx, 0.08);
      pointer.y = mix(pointer.y, pointer.ty, 0.08);
      gravity.x = mix(gravity.x, gravity.tx, 0.14);
      gravity.y = mix(gravity.y, gravity.ty, 0.14);
      gravity.strength = mix(gravity.strength, gravity.target, 0.12);

      const tBuildToObs = smoother(span(progress, 0.24, 0.44));
      const tObsToImp = smoother(span(progress, 0.58, 0.78));

      const camBuild = {
        tx: -260,
        ty: 45,
        tz: 0,
        yaw: -0.2 + pointer.x * 0.28,
        pitch: 0.16 - pointer.y * 0.18,
        d: 2400,
        scale: 0.84,
        ax: ox - (width < 640 ? 12 : 30 * viewScale),
        ay: oy + 26 * viewScale,
      };
      const camObserve = {
        tx: TODAY * 0.5,
        ty: 45,
        tz: 0,
        yaw: -0.08 + Math.sin(elapsed * 0.00025) * 0.1 + pointer.x * 0.2,
        pitch: 0.16 - pointer.y * 0.15,
        d: 2300,
        scale: 0.58,
        ax: ox,
        ay: oy + 36 * viewScale,
      };
      const camImprove = {
        tx: END * 0.45,
        ty: 165,
        tz: 0,
        yaw: pointer.x * 0.08,
        pitch: 0.04 - pointer.y * 0.06,
        d: 5200,
        scale: 0.36,
        ax: ox,
        ay: oy + 58 * viewScale,
      };

      const cam = {
        tx: mix(mix(camBuild.tx, camObserve.tx, tBuildToObs), camImprove.tx, tObsToImp),
        ty: mix(mix(camBuild.ty, camObserve.ty, tBuildToObs), camImprove.ty, tObsToImp),
        tz: 0,
        yaw: mix(mix(camBuild.yaw, camObserve.yaw, tBuildToObs), camImprove.yaw, tObsToImp),
        pitch: mix(mix(camBuild.pitch, camObserve.pitch, tBuildToObs), camImprove.pitch, tObsToImp),
        d: mix(mix(camBuild.d, camObserve.d, tBuildToObs), camImprove.d, tObsToImp),
        scale: mix(mix(camBuild.scale, camObserve.scale, tBuildToObs), camImprove.scale, tObsToImp),
        ax: mix(mix(camBuild.ax, camObserve.ax, tBuildToObs), camImprove.ax, tObsToImp),
        ay: mix(mix(camBuild.ay, camObserve.ay, tBuildToObs), camImprove.ay, tObsToImp),
      };

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      // LAYER 1: CONVERGING FIBER OPTIC STREAMS (Chapter 1: Build.)
      const buildAlpha = 1 - smooth(span(progress, 0.28, 0.44));
      if (buildAlpha > 0.01) {
        const rightTargetX = 240;
        const hubPt = projectPoint(rightTargetX, 0, 0, cam);
        const waveCycle = (elapsed % 5200) / 5200;

        const STEPS = 28;
        threads.forEach((th) => {
          const pts: number[] = [];
          for (let s = 0; s <= STEPS; s++) {
            const u = s / STEPS;
            const gather = smooth(clamp(u / 0.52));
            const merge = smoother(clamp((u - 0.26) / 0.74));
            const wx = mix(th.x, rightTargetX, u);
            const wy = mix(th.y, mix(th.srcY, 0, merge), gather);
            const wz = th.z * (1 - gather);
            const proj = projectPoint(wx, wy, wz, cam);
            const pulled = applyGravity(proj.x, proj.y, (1 - Math.abs(u - 0.5) * 1.4) * buildAlpha);
            pts.push(pulled.x, pulled.y);
            if (s === 0) {
              th.sx = pulled.x;
              th.sy = pulled.y;
            }
          }

          ctx.beginPath();
          ctx.moveTo(pts[0], pts[1]);
          for (let k = 2; k < pts.length; k += 2) {
            ctx.lineTo(pts[k], pts[k + 1]);
          }
          const rgb = SOURCES[th.srcIdx].color;
          ctx.strokeStyle = `rgba(${th.column === 0 ? '236,242,240' : rgb}, ${
            th.alpha * buildAlpha * (th.column === 0 ? 1.45 : 0.72)
          })`;
          ctx.lineWidth = th.column === 0 ? 1.15 : 0.75;
          ctx.stroke();

          if (!reducedMotionRef.current && th.column <= 1 && (th.srcIdx + th.delay) % 2 === 0) {
            const localT = (waveCycle - (th.delay % 1400) / 5200 + 1) % 1;
            if (localT < 0.65) {
              const segPos = clamp(localT / 0.65) * STEPS;
              const segIdx = Math.min(STEPS - 1, Math.floor(segPos));
              const frac = segPos - segIdx;
              const px = mix(pts[segIdx * 2], pts[(segIdx + 1) * 2], frac);
              const py = mix(pts[segIdx * 2 + 1], pts[(segIdx + 1) * 2 + 1], frac);
              const pulseAlpha =
                smooth(clamp(localT / 0.12)) * (1 - smooth(span(localT, 0.45, 0.65))) * buildAlpha;
              if (pulseAlpha > 0.02) {
                ctx.save();
                ctx.globalCompositeOperation = 'lighter';
                ctx.globalAlpha = pulseAlpha * 0.85;
                ctx.drawImage(sourceGlows[th.srcIdx], px - 12, py - 12, 24, 24);
                ctx.restore();
              }
            }
          }

          if (th.column === 0 || th.column === 1) {
            ctx.beginPath();
            ctx.arc(th.sx, th.sy, th.column === 0 ? 2.1 : 1.35, 0, TAU);
            ctx.fillStyle = `rgba(244, 244, 240, ${
              (th.column === 0 ? 0.88 : 0.45) * buildAlpha
            })`;
            ctx.fill();
          }
        });

        const fontSize = Math.max(10, Math.round(12 * viewScale));
        ctx.font = `500 ${fontSize}px "Geist Mono", monospace`;
        ctx.textAlign = 'left';
        SOURCES.forEach((src) => {
          const anchorProj = projectPoint(START_X, src.y + src.rows * 5 + 30, src.depth, cam);
          ctx.fillStyle = `rgba(244, 244, 240, ${0.75 * buildAlpha})`;
          ctx.fillText(src.name.toUpperCase(), Math.max(16, anchorProj.x), anchorProj.y);
        });

        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = 0.72 * buildAlpha;
        ctx.drawImage(hubGlow, hubPt.x - 42, hubPt.y - 42, 84, 84);
        ctx.restore();

        ctx.beginPath();
        ctx.arc(hubPt.x, hubPt.y, 6, 0, TAU);
        ctx.fillStyle = `rgba(244, 244, 240, ${buildAlpha})`;
        ctx.fill();

        ctx.beginPath();
        ctx.arc(hubPt.x, hubPt.y, 11.5, 0, TAU);
        ctx.strokeStyle = `rgba(0, 255, 102, ${0.42 * buildAlpha})`;
        ctx.lineWidth = 1;
        ctx.stroke();

        ctx.font = `500 ${Math.max(11, Math.round(13 * viewScale))}px "Geist", sans-serif`;
        const hubRightClipped = hubPt.x > width - 170;
        ctx.textAlign = hubRightClipped ? 'right' : 'left';
        ctx.lineJoin = 'round';
        ctx.strokeStyle = 'rgba(9, 10, 13, 0.9)';
        ctx.lineWidth = 4;
        const hubLabelX = hubRightClipped ? hubPt.x - 14 : hubPt.x + 16;
        const hubLabelY = hubRightClipped ? hubPt.y + 26 : hubPt.y + 4;
        ctx.strokeText('FOSS Contributor', hubLabelX, hubLabelY);
        ctx.fillStyle = `rgba(244, 244, 240, ${0.92 * buildAlpha})`;
        ctx.fillText('FOSS Contributor', hubLabelX, hubLabelY);
      }

      // LAYER 2 & 3: CLUSTER CONSTELLATIONS & COHORT GROWTH TRAJECTORY
      const clusterAlpha = smooth(span(progress, 0.25, 0.42));
      const trajectoryMorph = smoother(span(progress, 0.6, 0.8));

      if (clusterAlpha > 0.01) {
        beads.forEach((b, idx) => {
          const lane = LANES[b.laneIdx];

          const driftAngle = reducedMotionRef.current ? 0 : elapsed * 0.00025 + idx * 0.01;
          const cx = b.cloudPos[0] + Math.cos(driftAngle) * 14;
          const cy = b.cloudPos[1] + Math.sin(driftAngle * 1.15) * 12;
          const cz = b.cloudPos[2];

          let armY = historyCurve();
          if (b.armKey === 'baseline') armY = baselineCurve(b.x);
          if (b.armKey === 'improved') armY = improvedCurve(b.x);

          const wx = mix(cx, b.x - 160, trajectoryMorph);
          const wy = mix(cy, armY, trajectoryMorph);
          const wz = mix(cz, b.rowZ * 0.45, trajectoryMorph);

          const proj = projectPoint(wx, wy, wz, cam);
          const pulled = applyGravity(proj.x, proj.y, clusterAlpha * 0.75);
          b.sx = pulled.x;
          b.sy = pulled.y;

          const dimBaseline = b.armKey === 'baseline' ? mix(1, 0.32, trajectoryMorph) : 1;
          const alpha =
            clusterAlpha *
            dimBaseline *
            (b.highlighted ? 0.92 : 0.42) *
            clamp(proj.k * 0.95, 0.35, 1.2);
          b.sa = alpha;

          const r = b.size * (b.highlighted ? 2.1 : 1.55) * viewScale * clamp(proj.k, 0.75, 1.35);

          if (b.highlighted && idx % 6 === 0 && alpha > 0.35) {
            ctx.save();
            ctx.globalCompositeOperation = 'lighter';
            ctx.globalAlpha = alpha * 0.22;
            ctx.drawImage(laneGlows[b.laneIdx], b.sx - r * 5, b.sy - r * 5, r * 10, r * 10);
            ctx.restore();
          }

          ctx.beginPath();
          ctx.arc(b.sx, b.sy, Math.max(1.1, r), 0, TAU);
          ctx.fillStyle = `rgba(${b.highlighted ? lane.color : '160, 166, 174'}, ${alpha})`;
          ctx.fill();
        });

        const obsLabelAlpha = clusterAlpha * (1 - smooth(span(progress, 0.62, 0.76)));
        if (obsLabelAlpha > 0.02) {
          ctx.font = `500 ${Math.max(10, Math.round(12 * viewScale))}px "Geist Mono", monospace`;
          ctx.textAlign = 'center';
          ctx.lineJoin = 'round';
          LANES.forEach((lane) => {
            const p = projectPoint(
              TODAY * 0.5 + lane.cloud[0],
              lane.cloud[1] - 195,
              lane.cloud[2],
              cam
            );
            const lx = clamp(p.x, 70, width - 70);
            const ly = clamp(p.y, 240, height - 135);
            ctx.strokeStyle = `rgba(9, 10, 13, ${0.92 * obsLabelAlpha})`;
            ctx.lineWidth = 4;
            ctx.strokeText(lane.name.toUpperCase(), lx, ly);
            ctx.fillStyle = `rgba(${lane.color}, ${0.94 * obsLabelAlpha})`;
            ctx.fillText(lane.name.toUpperCase(), lx, ly);
          });
        }

        if (trajectoryMorph > 0.05) {
          ctx.beginPath();
          for (let x = TODAY; x <= END; x += 50) {
            const p = projectPoint(x - 160, baselineCurve(x), 0, cam);
            if (x === TODAY) ctx.moveTo(p.x, p.y);
            else ctx.lineTo(p.x, p.y);
          }
          ctx.strokeStyle = `rgba(160, 166, 174, ${0.42 * trajectoryMorph})`;
          ctx.setLineDash([4, 5]);
          ctx.lineWidth = 1.25;
          ctx.stroke();
          ctx.setLineDash([]);

          ctx.beginPath();
          for (let x = 0; x <= END; x += 50) {
            const p = projectPoint(x - 160, improvedCurve(x), 0, cam);
            if (x === 0) ctx.moveTo(p.x, p.y);
            else ctx.lineTo(p.x, p.y);
          }
          ctx.strokeStyle = `rgba(0, 255, 102, ${0.88 * trajectoryMorph})`;
          ctx.lineWidth = 2;
          ctx.stroke();

          if (!reducedMotionRef.current && trajectoryMorph > 0.6) {
            const returnAlpha = span(trajectoryMorph, 0.6, 1);
            for (let i = 0; i < 6; i++) {
              const t = (elapsed * 0.00024 + i / 6) % 1;
              const rx = mix(END - 160, -160, smooth(t));
              const ry =
                mix(improvedCurve(END), historyCurve(), smooth(t)) +
                Math.sin(t * Math.PI) * 190;
              const rp = projectPoint(rx, ry, 0, cam);
              ctx.save();
              ctx.globalCompositeOperation = 'lighter';
              ctx.globalAlpha = Math.sin(t * Math.PI) * returnAlpha * 0.85;
              ctx.drawImage(hubGlow, rp.x - 16, rp.y - 16, 32, 32);
              ctx.restore();
            }
          }

          const endTop = projectPoint(END - 160, improvedCurve(END) + 80, 0, cam);
          const endBase = projectPoint(END - 160, baselineCurve(END) - 105, 0, cam);
          const forkPt = projectPoint(TODAY - 160, historyCurve() - 105, 0, cam);

          ctx.font = `500 ${Math.max(10, Math.round(12 * viewScale))}px "Geist Mono", monospace`;
          ctx.lineJoin = 'round';
          ctx.strokeStyle = `rgba(9, 10, 13, ${0.95 * trajectoryMorph})`;
          ctx.lineWidth = 4;

          ctx.textAlign = 'right';
          ctx.strokeText('FOSS COHORT + MENTORSHIP', Math.min(width - 20, endTop.x), endTop.y);
          ctx.fillStyle = `rgba(0, 255, 102, ${0.96 * trajectoryMorph})`;
          ctx.fillText('FOSS COHORT + MENTORSHIP', Math.min(width - 20, endTop.x), endTop.y);

          ctx.strokeText('ISOLATED LEARNING', Math.min(width - 20, endBase.x), endBase.y);
          ctx.fillStyle = `rgba(180, 184, 192, ${0.78 * trajectoryMorph})`;
          ctx.fillText('ISOLATED LEARNING', Math.min(width - 20, endBase.x), endBase.y);

          ctx.textAlign = 'center';
          ctx.strokeText('FIRST UPSTREAM PR', forkPt.x, forkPt.y);
          ctx.fillStyle = `rgba(0, 240, 255, ${0.9 * trajectoryMorph})`;
          ctx.fillText('FIRST UPSTREAM PR', forkPt.x, forkPt.y);
        }
      }

      if (!reducedMotionRef.current) {
        rafId = requestAnimationFrame(drawFrame);
      }
    };

    wakeRef.current = () => {
      syncScroll();
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(drawFrame);
    };

    const io = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
        if (isVisible) {
          startTime = performance.now();
          cancelAnimationFrame(rafId);
          rafId = requestAnimationFrame(drawFrame);
        } else {
          cancelAnimationFrame(rafId);
        }
      },
      { rootMargin: '120px' }
    );
    io.observe(section);

    syncScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerleave', onPointerLeave);
    rafId = requestAnimationFrame(drawFrame);

    return () => {
      cancelAnimationFrame(rafId);
      io.disconnect();
      ro.disconnect();
      window.removeEventListener('scroll', onScroll);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerleave', onPointerLeave);
    };
  }, []);

  const handleSelectChapter = (idx: number) => {
    setActiveChapter(idx);
    const section = sectionRef.current;
    if (!section) return;

    if (reducedMotion) {
      manualStopRef.current = CHAPTERS[idx].stop;
      wakeRef.current?.();
      return;
    }

    const vh = window.innerHeight || 800;
    const travel = Math.max(1, section.offsetHeight - vh);
    const targetTop = section.offsetTop + travel * CHAPTERS[idx].stop;
    window.scrollTo({ top: targetTop, behavior: 'smooth' });
  };

  const chapter = CHAPTERS[activeChapter];

  return (
    <section
      ref={sectionRef}
      id="foss-loop"
      aria-label="How FOSS Cell builds open engineering momentum"
      className="relative bg-[#090a0d] z-[2]"
      style={{ height: reducedMotion ? 'auto' : '240vh' }}
    >
      <div className="giga-hairline absolute top-0 left-0 right-0 z-10" />

      <div
        ref={stageRef}
        className={`${
          reducedMotion ? 'relative min-h-[640px]' : 'sticky top-0 h-screen min-h-[620px]'
        } w-full overflow-hidden flex flex-col justify-between bg-[#090a0d]`}
      >
        {/* Ambient depth glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_75%_55%_at_50%_52%,rgba(0,255,102,0.06)_0%,rgba(0,240,255,0.035)_45%,transparent_80%)]"
        />

        {/* Interactive 3D Fiber & Particle Canvas */}
        <canvas
          ref={canvasRef}
          aria-label="Interactive visualization of FOSS Cell knowledge, tools, sprints, and cohort mentorship"
          className="absolute inset-0 w-full h-full"
        />

        {/* Centered Editorial Title Overlay */}
        <div className="relative z-10 max-w-[1440px] w-full mx-auto px-4 sm:px-8 lg:px-14 pt-28 sm:pt-24 pointer-events-none flex flex-col items-center text-center">
          <div className="giga-eyebrow mb-2.5 text-white/60">
            <span>CONTINUOUS OPEN SOURCE LOOP</span>
          </div>

          <div className="space-y-2.5 max-w-lg">
            <h2
              key={chapter.key}
              className="giga-pixel text-4xl sm:text-6xl lg:text-[64px] lg:leading-[66px] text-white animate-fadeIn"
            >
              {chapter.title}
            </h2>
            <p className="text-sm sm:text-base text-neutral-300 leading-relaxed">
              {chapter.subtitle}
            </p>
          </div>

          {activeChapter === 1 && (
            <div className="mt-4 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 font-mono text-[10px] uppercase tracking-wider text-neutral-300 animate-fadeIn">
              {LANES.map((lane) => (
                <span key={lane.name} className="inline-flex items-center gap-1.5">
                  <span
                    className="w-2 h-2 rounded-full"
                    style={{ backgroundColor: `rgb(${lane.color})` }}
                  />
                  <span>{lane.name}</span>
                </span>
              ))}
            </div>
          )}

          {activeChapter === 2 && (
            <div className="mt-3 font-mono text-xs text-[#00ff66] animate-fadeIn">
              What you learn feeds directly into mentoring the next cohort.
            </div>
          )}
        </div>

        {/* Hover Tooltip for Strands & Particles */}
        {hoverInfo && (
          <div
            role="status"
            aria-live="polite"
            className="pointer-events-none absolute z-30 px-3 py-2 rounded-lg bg-[#0d0f14]/95 border border-white/15 shadow-xl backdrop-blur-md max-w-[260px]"
            style={{
              left: hoverInfo.left,
              top: hoverInfo.top,
            }}
          >
            <div
              className="font-mono text-[10px] uppercase tracking-wider"
              style={{ color: hoverInfo.color }}
            >
              {hoverInfo.tag}
            </div>
            <div className="text-xs text-white font-medium mt-0.5">{hoverInfo.title}</div>
          </div>
        )}

        {/* Bottom Floating Control Dock (BUILD | OBSERVE | IMPROVE | EXPLORE) */}
        <div className="relative z-20 pb-16 sm:pb-10 px-4 flex justify-center">
          <div className="inline-flex flex-wrap items-center justify-center gap-1.5 p-1.5 rounded-xl bg-[#101217]/90 border border-white/[0.12] backdrop-blur-xl shadow-[0_18px_44px_rgba(0,0,0,0.75)]">
            <nav aria-label="FOSS loop stages" className="flex items-center gap-1">
              {CHAPTERS.map((ch, idx) => {
                const isActive = activeChapter === idx;
                return (
                  <button
                    key={ch.key}
                    type="button"
                    onClick={() => handleSelectChapter(idx)}
                    aria-current={isActive ? 'step' : undefined}
                    className={`px-3.5 sm:px-4 h-9 rounded-lg font-mono text-[11px] uppercase tracking-wider transition-all cursor-pointer ${
                      isActive
                        ? 'bg-gradient-to-b from-[#2a2d35] to-[#191b20] text-white border border-white/15 shadow-inner'
                        : 'text-neutral-400 hover:text-white border border-transparent'
                    }`}
                  >
                    {ch.label}
                  </button>
                );
              })}
            </nav>

            <span aria-hidden="true" className="hidden sm:block w-px h-5 bg-white/15 mx-1" />

            <button
              type="button"
              onClick={() => onSelectTab('projects')}
              className="h-9 px-3.5 sm:px-4 rounded-lg bg-[#17191f] hover:bg-[#1e222b] border border-[#00ff66]/30 text-neutral-200 hover:text-[#00ff66] font-mono text-[11px] uppercase tracking-wider inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <span>Explore Repositories</span>
              <ArrowUpRight size={12} className="text-[#00ff66]" />
            </button>
          </div>
        </div>
      </div>

      <div className="giga-hairline absolute bottom-0 left-0 right-0 z-10" />
    </section>
  );
};
