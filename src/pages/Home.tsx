import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  ArrowUpRight,
  Calendar,
  ChevronRight,
  GitBranch,
  Code2,
  BookOpen,
  Clock,
  CheckCircle2,
  Users,
  Copy,
  Check,
  Terminal,
  ArrowUp,
} from 'lucide-react';
import {
  subscribeLiveEvents,
  subscribeLiveExecom,
  subscribeLiveProjects,
  subscribeLiveReports,
  getCachedProjects,
} from '../services/dataService';
import type { ExecomGroups } from '../services/dataService';
import type { FosEvent, FossProject, PostEventReport } from '../types';
import { PosterLightbox } from '../components/PosterLightbox';
import { EventDetailsModal } from '../components/EventDetailsModal';
import { HeroAuroraCanvas } from '../components/HeroAuroraCanvas';
import { ScrollLatticeLines } from '../components/ScrollLatticeLines';
import { ScrollReveal } from '../components/ScrollReveal';
import { FossLoopSection } from '../components/FossLoopSection';
import { isEventPast, formatEventDate } from '../utils/dateUtils';

interface HomeProps {
  onSelectTab: (tab: string) => void;
  onOpenTerminal: () => void;
}

type EventStatusTab = 'ALL' | 'UPCOMING' | 'COMPLETED';
type ResourceTab = 'PROJECTS' | 'RESOURCES';

export const Home: React.FC<HomeProps> = ({ onSelectTab, onOpenTerminal }) => {
  const [events, setEvents] = useState<FosEvent[]>([]);
  const [reports, setReports] = useState<PostEventReport[]>([]);
  const [execomState, setExecomState] = useState<ExecomGroups>({ current: [], past: [] });
  const [projects, setProjects] = useState<FossProject[]>(getCachedProjects());
  const [eventTab, setEventTab] = useState<EventStatusTab>('ALL');
  const [resourceTab, setResourceTab] = useState<ResourceTab>('PROJECTS');
  const [activePillar, setActivePillar] = useState<number>(0);
  const [activeJourneyStep, setActiveJourneyStep] = useState<number>(0);
  const [copiedRepoId, setCopiedRepoId] = useState<string | null>(null);
  const [notifyEmail, setNotifyEmail] = useState('');
  const [notifySent, setNotifySent] = useState(false);

  // Scroll & Intro Choreography State
  const [reducedMotion] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  );
  const [nightProgress, setNightProgress] = useState(0);
  const [storyParallax, setStoryParallax] = useState({ offset: 0, zoom: 1, opacity: 1 });
  const [storyDrawn, setStoryDrawn] = useState(reducedMotion);
  const [manualJourneyLock, setManualJourneyLock] = useState(false);

  const heroRef = useRef<HTMLElement>(null);
  const introRef = useRef<HTMLElement>(null);
  const journeyRef = useRef<HTMLElement>(null);
  const storyRef = useRef<HTMLElement>(null);

  const [posterPreview, setPosterPreview] = useState<{
    url: string;
    title: string;
    date?: string;
    category?: string;
  } | null>(null);
  const [selectedEvent, setSelectedEvent] = useState<FosEvent | null>(null);

  useEffect(() => {
    const unsubEvents = subscribeLiveEvents((liveList) => setEvents(liveList));
    const unsubExecom = subscribeLiveExecom((data) => setExecomState(data));
    const unsubProjects = subscribeLiveProjects((liveProjects) => setProjects(liveProjects));
    const unsubReports = subscribeLiveReports((liveReports) => setReports(liveReports));

    return () => {
      unsubEvents();
      unsubExecom();
      unsubProjects();
      unsubReports();
    };
  }, []);

  // Scroll choreography: hero night fade, story lens zoom/parallax, journey step sync
  useEffect(() => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion) return;

    let raf = 0;
    const updateScroll = () => {
      const y = window.scrollY;
      const vh = window.innerHeight || 800;

      // 1. Hero aurora dim as user scrolls out of hero
      const heroH = heroRef.current?.offsetHeight || vh;
      const night = Math.min(1, Math.max(0, y / (heroH * 0.72)));
      setNightProgress(night);

      // 2. Story lens zoom & parallax
      if (storyRef.current) {
        const rect = storyRef.current.getBoundingClientRect();
        const prog = Math.min(1, Math.max(0, (vh - rect.top) / (vh + rect.height)));
        setStoryParallax({
          offset: (prog - 0.5) * -36,
          zoom: 1 + prog * 0.08,
          opacity: Math.min(1, 0.45 + prog * 1.15),
        });
        if (rect.top < vh * 0.78) {
          setStoryDrawn(true);
        }
      }

      // 3. Auto-advance growth loop step gently while scrolling through #how (unless manually clicked)
      if (!manualJourneyLock && journeyRef.current) {
        const jRect = journeyRef.current.getBoundingClientRect();
        if (jRect.top < vh * 0.65 && jRect.bottom > vh * 0.25) {
          const jProg = Math.min(0.999, Math.max(0, (vh * 0.65 - jRect.top) / (jRect.height * 0.72)));
          const stepIdx = Math.min(4, Math.floor(jProg * 5));
          setActiveJourneyStep(stepIdx);
        }
      }

      raf = 0;
    };

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(updateScroll);
    };

    updateScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
    };
  }, [manualJourneyLock]);

  const { upcomingEvents, completedEvents } = useMemo(() => {
    const upcoming: FosEvent[] = [];
    const completed: FosEvent[] = [];
    events.forEach((ev) => {
      if (isEventPast(ev.date, ev.status)) completed.push(ev);
      else upcoming.push(ev);
    });
    return { upcomingEvents: upcoming, completedEvents: completed };
  }, [events]);

  const displayedEvents = useMemo(() => {
    switch (eventTab) {
      case 'UPCOMING':
        return upcomingEvents;
      case 'COMPLETED':
        return completedEvents;
      default:
        return events;
    }
  }, [eventTab, events, upcomingEvents, completedEvents]);

  const selectedEventReport = useMemo(() => {
    if (!selectedEvent) return null;
    return (
      reports.find(
        (r) =>
          r.eventId === selectedEvent.id ||
          r.title.toLowerCase() === selectedEvent.title.toLowerCase()
      ) || null
    );
  }, [selectedEvent, reports]);

  const pillars = [
    {
      num: '01',
      title: 'GNU/Linux & CLI Productivity',
      summary:
        'Hands-on dual-boot clinics, shell scripting, Neovim configurations, and demystifying the Linux kernel for day-to-day engineering workflows.',
      stack: 'ARCH • DEBIAN • FEDORA',
      command: '$ sudo pacman -Syu && nvim ~/.config/init.lua',
      diagramLabel: 'KERNEL // WORKSTATION_STACK',
      diagramNodes: ['UEFI / Dual-Boot', 'Linux Kernel 6.x', 'Shell + Neovim'],
      accentColor: '#00ff66',
    },
    {
      num: '02',
      title: 'Open Source Sprints',
      summary:
        'Structured mentorship during FOSSSoC (Season of Commits) and Hacktoberfest, taking students from git init to merged upstream pull requests.',
      stack: 'GIT • GITHUB • CODE REVIEWS',
      command: '$ git checkout -b feat/patch && git commit -s',
      diagramLabel: 'WORKFLOW // UPSTREAM_PR_PIPELINE',
      diagramNodes: ['Fork & Clone', 'Signed Commit (-s)', 'Upstream Merge'],
      accentColor: '#00f0ff',
    },
    {
      num: '03',
      title: 'Digital Freedom & Autonomy',
      summary:
        'Championing decentralized software, self-hosting, open data formats, and ethical technology free from corporate vendor lock-in.',
      stack: 'FOUR FREEDOMS • PRIVACY',
      command: '$ cat /etc/foss-charter --license=GPL-3.0',
      diagramLabel: 'CHARTER // FREEDOM_0_TO_3',
      diagramNodes: ['Inspect Source', 'Modify Locally', 'Share Freely'],
      accentColor: '#f59e0b',
    },
  ];

  const journeySteps = [
    {
      num: '01',
      label: 'Student attends Linux clinic',
      tag: 'DUAL-BOOT & SETUP',
      title: 'Zero-fear GNU/Linux onboarding',
      log: [
        '$ lsblk -f /dev/nvme0n1',
        '[ok] EFI partition verified (512M)',
        '[ok] Fedora / Arch base system installed',
        '[ok] Wi-Fi, audio & dev toolchains ready',
      ],
      note: 'APJ Computer Centre · Bring your laptop, leave with a clean dual-boot.',
    },
    {
      num: '02',
      label: 'Masters Git & terminal tools',
      tag: 'CLI FLUENCY',
      title: 'From GUI reliance to keyboard-first craft',
      log: [
        '$ git config --global user.signoff true',
        '$ tmux new -s foss-sprint',
        '[ok] Branching, rebasing & conflict resolution',
        '[ok] SSH keys + GPG commit signing configured',
      ],
      note: 'Weekly peer-led shell & Git workshops across all engineering departments.',
    },
    {
      num: '03',
      label: 'Ships first upstream PR',
      tag: 'FOSSSOC // SEASON OF COMMITS',
      title: 'Real contributions to live repositories',
      log: [
        '$ git push origin fix/issue-142',
        '[ci] Build & lint checks passed (0 errors)',
        '[review] Maintainer approved PR #148',
        '[merged] Commit landed in main branch',
      ],
      note: 'Mentors guide issue triage, clean commits, and code review etiquette.',
    },
    {
      num: '04',
      label: 'Builds in campus hackathons',
      tag: 'FOSSMEET & SPRINTS',
      title: 'Collaborative shipping under open licenses',
      log: [
        '$ license-check --require="GPL-3.0 OR MIT"',
        '[ok] Public repository initialized on github.com/tkmfoss',
        '[ok] Hardware + software prototypes demoed live',
        '[ok] Documentation & README published openly',
      ],
      note: 'Open hardware, campus utilities, bots, and reproducible student builds.',
    },
    {
      num: '05',
      label: 'Mentors the next cohort',
      tag: 'CONTINUOUS LOOP',
      title: 'Knowledge passes forward without gatekeeping',
      log: [
        '$ foss-cell cohort --status',
        '[info] 500+ community commits merged',
        '[info] 35+ alumni stewards across cohorts',
        '[ready] Next batch onboarding open',
      ],
      note: 'Every contributor becomes a mentor for incoming first-year students.',
    },
  ];

  const curatedResources = [
    {
      title: 'GNU/Linux Dual-Boot & Distro Guide',
      category: 'Operating Systems',
      description:
        'Step-by-step walkthrough for safely partitioning and installing Fedora, Ubuntu, or Arch Linux alongside Windows on modern UEFI laptops.',
      link: 'https://wiki.archlinux.org/title/Installation_guide',
      badge: 'ESSENTIAL',
    },
    {
      title: 'Interactive Git & GitHub Workflow Cheatsheet',
      category: 'Developer Tools',
      description:
        'Master branch strategies, rebasing, resolving merge conflicts, and writing clean semantic commit messages for upstream contributions.',
      link: 'https://ohshitgit.com/',
      badge: 'CLI SKILLS',
    },
    {
      title: 'FOSS Software Alternatives Matrix',
      category: 'Libre Applications',
      description:
        'Replace proprietary lock-in with libre tools: Blender for 3D, Krita/GIMP for graphics, LibreOffice for documents, and VS Code OSS.',
      link: 'https://www.osalt.com/',
      badge: 'TOOLKIT',
    },
    {
      title: 'Open Source Licensing Simplified (GPL vs MIT)',
      category: 'Legal & Ethics',
      description:
        'Understand copyleft vs permissive licenses, patent grants, and how to choose the right software license for your college projects.',
      link: 'https://choosealicense.com/',
      badge: 'LEGAL',
    },
  ];

  const marqueeItems = [
    'GNU/LINUX',
    'ARCH LINUX',
    'DEBIAN',
    'FEDORA',
    'GIT',
    'NEOVIM',
    'PYTHON',
    'RUST',
    'GNU GPL v3',
    'FOSSMEET',
    'FOSSSoC',
    'SEASON OF COMMITS',
    'TKMCE KOLLAM',
  ];

  const handleCopyClone = (id: string, url: string) => {
    navigator.clipboard.writeText(`git clone ${url}.git`);
    setCopiedRepoId(id);
    setTimeout(() => setCopiedRepoId(null), 2000);
  };

  const handleNotifySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (notifyEmail.trim()) {
      setNotifySent(true);
    }
  };

  const activeStep = journeySteps[activeJourneyStep];
  const currentPillar = pillars[activePillar];

  return (
    <div className="bg-[#090a0d] text-[#e4e4e7] relative">
      {/* Scroll-driven vertical lattice guide lines */}
      <ScrollLatticeLines />

      {/* 1. MINIMAL FULL-VIEWPORT HERO: WebGL Aurora + Lattice Sweep + FOSS Cell Identity */}
      <section
        ref={heroRef}
        className="relative overflow-hidden giga-hero-backdrop min-h-[100svh] flex flex-col justify-between pt-24 sm:pt-28 pb-8 sm:pb-10"
      >
        {/* Live WebGL Fluted Glass / Domain-Warped Aurora Backdrop */}
        <HeroAuroraCanvas nightProgress={nightProgress} />

        {/* Subtle Film Grain */}
        <div aria-hidden="true" className="absolute inset-0 giga-grain pointer-events-none opacity-65" />

        {/* Intro Animated SVG Lattice Grid (draws across hero on load) */}
        <svg
          viewBox="0 0 1440 900"
          preserveAspectRatio="none"
          aria-hidden="true"
          className="absolute inset-0 w-full h-full pointer-events-none"
        >
          {[169, 353, 536, 720, 904, 1087, 1271].map((x, idx) => (
            <line
              key={x}
              x1={x}
              y1="0"
              x2={x}
              y2="900"
              pathLength={900}
              stroke="rgba(255,255,255,0.22)"
              strokeWidth="1"
              className="giga-grid-line-anim"
              style={{ animationDelay: `${idx * 35}ms` }}
            />
          ))}
          {[160, 360, 560, 740].map((y, idx) => (
            <line
              key={y}
              x1="0"
              y1={y}
              x2="1440"
              y2={y}
              pathLength={900}
              stroke="rgba(255,255,255,0.16)"
              strokeWidth="1"
              className="giga-grid-line-anim"
              style={{ animationDelay: `${120 + idx * 45}ms` }}
            />
          ))}
        </svg>

        {/* Top optical balance spacer for fixed header */}
        <div aria-hidden="true" className="h-4 sm:h-8 shrink-0" />

        {/* Centered Wordmark Lockup */}
        <div className="relative z-10 max-w-[1440px] w-full mx-auto px-4 sm:px-8 lg:px-14 my-auto">
          <div
            className="flex flex-col items-center text-center space-y-5 sm:space-y-6 will-change-transform"
            style={
              reducedMotion
                ? undefined
                : {
                    transform: `translateY(${-(nightProgress * 44).toFixed(1)}px) scale(${(
                      1 -
                      nightProgress * 0.035
                    ).toFixed(4)})`,
                    opacity: Math.max(0, 1 - nightProgress * 1.3),
                  }
            }
          >
            <div className="giga-eyebrow giga-cue-1 text-white/80">
              <span>FREE &amp; OPEN SOURCE SOFTWARE CELL</span>
            </div>

            <h1 className="giga-pixel giga-cue-2 text-[clamp(3.2rem,11vw,8.5rem)] leading-[0.94] text-white select-none">
              FOSS CELL
              <span className="block mt-2 sm:mt-3 text-transparent bg-clip-text bg-gradient-to-r from-[#00ff66] via-[#00f0ff] to-white">
                TKMCE.
              </span>
            </h1>

            <p className="giga-cue-3 font-mono text-[11px] sm:text-xs tracking-[0.2em] uppercase text-white/65">
              TKM COLLEGE OF ENGINEERING · EST. 2012
            </p>
          </div>
        </div>

        {/* Bottom Scroll Reveal Trigger */}
        <div
          className="relative z-10 flex justify-center pt-6 shrink-0"
          style={
            reducedMotion
              ? undefined
              : {
                  opacity: Math.max(0, 1 - nightProgress * 4),
                  pointerEvents: nightProgress > 0.25 ? 'none' : 'auto',
                }
          }
        >
          <button
            type="button"
            onClick={() => introRef.current?.scrollIntoView({ behavior: 'smooth' })}
            aria-label="Scroll down to explore FOSS Cell"
            className="group p-2 flex flex-col items-center cursor-pointer"
          >
            <span
              aria-hidden="true"
              className="relative w-px h-9 bg-white/15 overflow-hidden block"
            >
              <span className="giga-scroll-pulse absolute inset-x-0 top-0 h-4 bg-gradient-to-b from-transparent via-[#00ff66] to-[#00f0ff]" />
            </span>
          </button>
        </div>
      </section>

      {/* 2. OVERVIEW & METRICS: Revealed on Scroll Down */}
      <section ref={introRef} className="py-20 sm:py-28 bg-[#090a0d] relative">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-14 space-y-12 sm:space-y-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-end">
            <ScrollReveal className="lg:col-span-7 space-y-4 sm:space-y-5">
              <div className="giga-eyebrow">
                <span>OPEN ENGINEERING // KARICODE</span>
              </div>

              <h2 className="giga-pixel text-[40px] leading-[42px] sm:text-[56px] sm:leading-[54px] lg:text-[64px] lg:leading-[60px] text-white">
                Build in{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#00ff66] via-[#00f0ff] to-white">
                  the open.
                </span>
              </h2>
            </ScrollReveal>

            <ScrollReveal delay={120} className="lg:col-span-5 space-y-5 lg:pb-1">
              <p className="text-[16px] sm:text-[18px] leading-[1.55] text-white/85 max-w-md">
                Student-run collective at TKM College of Engineering advocating for GNU/Linux,
                hands-on engineering sprints, and software freedom since 2012.
              </p>

              <div className="flex flex-wrap items-center gap-3">
                <a
                  href="https://discord.gg/uXrWyWqvWx"
                  target="_blank"
                  rel="noreferrer"
                  className="giga-okey h-10 px-4"
                >
                  <span>JOIN COMMUNITY</span>
                  <ArrowUpRight size={13} />
                </a>
                <button
                  type="button"
                  onClick={() => onSelectTab('events')}
                  className="giga-key h-10 px-4"
                >
                  <Calendar size={13} className="text-[#00f0ff]" />
                  <span>EXPLORE EVENTS</span>
                </button>
              </div>
            </ScrollReveal>
          </div>

          <ScrollReveal variant="line" delay={80}>
            <div className="giga-hairline" />
          </ScrollReveal>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 font-mono">
            <ScrollReveal delay={80}>
              <div className="text-2xl sm:text-3xl font-semibold text-[#00ff66] tabular-nums">
                500+
              </div>
              <div className="text-[11px] uppercase text-white/60 mt-1">Commits merged</div>
            </ScrollReveal>
            <ScrollReveal delay={150}>
              <div className="text-2xl sm:text-3xl font-semibold text-[#00f0ff] tabular-nums">
                100%
              </div>
              <div className="text-[11px] uppercase text-white/60 mt-1">Free &amp; open source</div>
            </ScrollReveal>
            <ScrollReveal delay={220}>
              <div className="text-2xl sm:text-3xl font-semibold text-white tabular-nums">
                {events.length > 0 ? events.length : '20+'}
              </div>
              <div className="text-[11px] uppercase text-white/60 mt-1">Events &amp; workshops</div>
            </ScrollReveal>
            <ScrollReveal delay={290}>
              <div className="text-2xl sm:text-3xl font-semibold text-[#f59e0b] tabular-nums">
                2012
              </div>
              <div className="text-[11px] uppercase text-white/60 mt-1">Established at TKMCE</div>
            </ScrollReveal>
          </div>

          {/* Flagship Initiative: FOSSSoC (Season of Commits) */}
          <ScrollReveal delay={180}>
            <div className="giga-well p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-[#00ff66]/25">
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] uppercase tracking-wider">
                  <span className="px-2 py-0.5 rounded bg-[#00ff66]/15 text-[#00ff66] border border-[#00ff66]/35 font-bold">
                    FLAGSHIP SPRINT
                  </span>
                  <span className="text-[#00f0ff]">FOSSSoC // SEASON OF COMMITS</span>
                </div>
                <p className="text-xs sm:text-sm text-neutral-300 leading-relaxed max-w-3xl">
                  Competitive multi-week open-source contribution sprint at TKMCE featuring Git and
                  GitHub onboarding, hands-on mentoring, and a live weekly commit leaderboard.
                </p>
              </div>
              <a
                href="https://tkmfoss.github.io/FOSSSoC-S1/"
                target="_blank"
                rel="noreferrer"
                className="giga-key h-9 px-4 shrink-0 self-start sm:self-center text-[#00ff66] border-[#00ff66]/35"
              >
                <span>VISIT FOSSSOC S1</span>
                <ArrowUpRight size={12} />
              </a>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* 3. PROOF / ECOSYSTEM MARQUEE */}
      <section className="py-7 sm:py-9 bg-[#090a0d] relative">
        <ScrollReveal variant="line" className="mb-7 sm:mb-9">
          <div className="giga-hairline" />
        </ScrollReveal>
        <ScrollReveal variant="fade">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-14">
            <div className="overflow-hidden giga-marquee-mask">
              <div className="giga-marquee-track items-center">
                {[...marqueeItems, ...marqueeItems].map((item, idx) => (
                  <div
                    key={`${item}-${idx}`}
                    className="flex items-center gap-10 sm:gap-16 pr-10 sm:pr-16 font-mono text-xs sm:text-[13px] tracking-[0.14em] text-[#e4e4e7]/50 hover:text-[#00ff66] transition-colors whitespace-nowrap select-none"
                  >
                    <span>{item}</span>
                    <span className="w-1 h-1 rounded-full bg-[#00ff66]/70" />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </ScrollReveal>
        <ScrollReveal variant="line" className="mt-7 sm:mt-9">
          <div className="giga-hairline" />
        </ScrollReveal>
      </section>

      {/* 4. MISSION ARCHITECTURE (01 / 02 / 03 Platform Showcase + Fine-Line Blueprint) */}
      <section className="py-16 sm:py-24 bg-[#090a0d]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-14 space-y-10 sm:space-y-14">
          <ScrollReveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-3">
              <div className="giga-eyebrow">
                <span>MISSION ARCHITECTURE</span>
              </div>
              <h2 className="giga-pixel text-3xl sm:text-5xl text-white leading-tight">
                What we build at FOSS Cell.
              </h2>
            </div>

            <button
              type="button"
              onClick={() => onSelectTab('manifesto')}
              className="giga-key h-10 px-4 self-start sm:self-auto"
            >
              <span>READ MANIFESTO</span>
              <ChevronRight size={14} className="text-[#00ff66]" />
            </button>
          </ScrollReveal>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
            {/* Left 01-03 Selectable Stack */}
            <div className="lg:col-span-5 flex flex-col justify-between gap-3">
              {pillars.map((pillar, idx) => {
                const isSelected = activePillar === idx;
                return (
                  <ScrollReveal key={pillar.num} delay={idx * 90}>
                    <button
                      type="button"
                      onClick={() => setActivePillar(idx)}
                      className={`w-full text-left p-5 rounded-xl border transition-all cursor-pointer ${
                        isSelected
                          ? 'bg-gradient-to-br from-[#12141a] to-[#0b0c10] border-[#00ff66]/40 shadow-[0_12px_32px_rgba(0,0,0,0.6)]'
                          : 'bg-[#0e1014] border-[#27272a] hover:border-[#3f3f46]'
                      }`}
                    >
                      <div className="flex items-start gap-4">
                        <span
                          className="font-mono text-xs pt-0.5 font-semibold"
                          style={{ color: isSelected ? pillar.accentColor : 'rgba(228,228,231,0.4)' }}
                        >
                          {pillar.num}
                        </span>
                        <div className="space-y-1.5 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <h3 className="text-base sm:text-lg font-medium text-white">
                              {pillar.title}
                            </h3>
                          </div>
                          <p className="text-xs sm:text-sm text-neutral-400 leading-relaxed">
                            {pillar.summary}
                          </p>
                          <div
                            className="pt-2 font-mono text-[10px] tracking-wider"
                            style={{ color: isSelected ? pillar.accentColor : 'rgba(228,228,231,0.45)' }}
                          >
                            {pillar.stack}
                          </div>
                        </div>
                      </div>
                    </button>
                  </ScrollReveal>
                );
              })}
            </div>

            {/* Right Recessed Fine-Line Engineering Blueprint Panel */}
            <ScrollReveal variant="scale" delay={140} className="lg:col-span-7">
              <div className="giga-well h-full p-6 sm:p-8 flex flex-col justify-between gap-6 overflow-hidden">
                <div className="flex items-center justify-between border-b border-white/[0.08] pb-3.5 font-mono text-[11px] text-neutral-400">
                  <span className="text-white">
                    <span>{currentPillar.diagramLabel}</span>
                  </span>
                  <span style={{ color: currentPillar.accentColor }}>PILLAR_{currentPillar.num}</span>
                </div>

                {/* Fine-line Technical SVG Blueprint */}
                <div className="relative py-4 flex items-center justify-center">
                  <svg
                    viewBox="0 0 640 220"
                    className="w-full h-auto max-h-[220px]"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    aria-hidden="true"
                  >
                    <line
                      x1="20"
                      y1="110"
                      x2="620"
                      y2="110"
                      stroke="rgba(228,228,231,0.12)"
                      strokeDasharray="3 4"
                    />
                    <line x1="120" y1="20" x2="120" y2="200" stroke="rgba(228,228,231,0.08)" />
                    <line x1="320" y1="20" x2="320" y2="200" stroke="rgba(228,228,231,0.08)" />
                    <line x1="520" y1="20" x2="520" y2="200" stroke="rgba(228,228,231,0.08)" />

                    <path
                      d="M168 110 H248 M392 110 H472"
                      stroke={currentPillar.accentColor}
                      strokeOpacity="0.8"
                      strokeWidth="1.4"
                      className="giga-signal-dash"
                    />

                    <rect
                      x="44"
                      y="68"
                      width="124"
                      height="84"
                      rx="10"
                      fill="rgba(255,255,255,0.025)"
                      stroke="rgba(228,228,231,0.28)"
                    />
                    <circle cx="58" cy="82" r="2.5" fill="#00ff66" />
                    <text x="58" y="106" fill="#f4f4f0" fontSize="11" fontFamily="Geist Mono, monospace">
                      01 // INPUT
                    </text>
                    <text x="58" y="128" fill="rgba(228,228,231,0.65)" fontSize="11" fontFamily="Geist, sans-serif">
                      {currentPillar.diagramNodes[0]}
                    </text>

                    <rect
                      x="248"
                      y="54"
                      width="144"
                      height="112"
                      rx="12"
                      fill="rgba(0,255,102,0.06)"
                      stroke={currentPillar.accentColor}
                      strokeOpacity="0.65"
                    />
                    <circle cx="264" cy="72" r="3" fill={currentPillar.accentColor} />
                    <text
                      x="264"
                      y="100"
                      fill={currentPillar.accentColor}
                      fontSize="11"
                      fontFamily="Geist Mono, monospace"
                    >
                      02 // CORE
                    </text>
                    <text x="264" y="124" fill="#ffffff" fontSize="12" fontFamily="Geist, sans-serif">
                      {currentPillar.diagramNodes[1]}
                    </text>
                    <text
                      x="264"
                      y="144"
                      fill="rgba(228,228,231,0.5)"
                      fontSize="10"
                      fontFamily="Geist Mono, monospace"
                    >
                      TKMCE_OPEN_LAB
                    </text>

                    <rect
                      x="472"
                      y="68"
                      width="124"
                      height="84"
                      rx="10"
                      fill="rgba(255,255,255,0.025)"
                      stroke="rgba(228,228,231,0.28)"
                    />
                    <circle cx="486" cy="82" r="2.5" fill="#00f0ff" />
                    <text x="486" y="106" fill="#f4f4f0" fontSize="11" fontFamily="Geist Mono, monospace">
                      03 // OUTPUT
                    </text>
                    <text x="486" y="128" fill="rgba(228,228,231,0.65)" fontSize="11" fontFamily="Geist, sans-serif">
                      {currentPillar.diagramNodes[2]}
                    </text>
                  </svg>
                </div>

                {/* Command Strip */}
                <div className="rounded-lg bg-black/70 border border-[#27272a] px-4 py-3 flex items-center justify-between gap-3 font-mono text-xs">
                  <span className="text-[#00f0ff] truncate">{currentPillar.command}</span>
                  <span className="text-[10px] text-[#00ff66] shrink-0">VERIFIED</span>
                </div>
              </div>
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* 4B. STICKY 3-STAGE FIBER & CLUSTER LOOP (Build / Observe / Improve) */}
      <FossLoopSection onSelectTab={onSelectTab} />

      {/* 5. INTERACTIVE JOURNEY CONSOLE */}
      <section
        ref={journeyRef}
        className="py-20 sm:py-28 relative overflow-hidden bg-[radial-gradient(ellipse_90%_70%_at_50%_50%,rgba(0,115,72,0.2)_0%,rgba(12,24,30,0.48)_48%,#090a0d_100%)]"
      >
        <div className="absolute top-0 left-0 right-0">
          <ScrollReveal variant="line">
            <div className="giga-hairline" />
          </ScrollReveal>
        </div>

        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-14 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Column */}
          <ScrollReveal className="lg:col-span-6 space-y-8">
            <div className="space-y-4">
              <div className="giga-eyebrow">
                <span>STUDENT GROWTH LOOP</span>
              </div>
              <h2 className="giga-pixel text-3xl sm:text-5xl text-white leading-[1.08]">
                Contributors that keep
                <br />
                leveling up.
              </h2>
              <p className="text-sm sm:text-base text-neutral-300 max-w-md leading-relaxed">
                Linux installations, Git fluency, upstream PRs, and campus sprints, built step by
                step alongside student mentors.
              </p>
            </div>

            <div className="relative border-t border-white/[0.1] divide-y divide-white/[0.1]">
              {/* Sliding Left Active Indicator Rail */}
              <div
                aria-hidden="true"
                className="hidden sm:block absolute left-0 top-0 w-[2px] h-[52px] bg-[#00ff66] shadow-[0_0_12px_rgba(0,255,102,0.7)] transition-transform duration-300 ease-out pointer-events-none"
                style={{ transform: `translateY(${activeJourneyStep * 52}px)` }}
              />
              {journeySteps.map((step, idx) => {
                const isSelected = activeJourneyStep === idx;
                return (
                  <button
                    key={step.num}
                    type="button"
                    onClick={() => {
                      setManualJourneyLock(true);
                      setActiveJourneyStep(idx);
                    }}
                    className={`w-full h-[52px] px-3 flex items-center justify-between gap-4 text-left transition-colors cursor-pointer ${
                      isSelected ? 'text-white bg-white/[0.02]' : 'text-neutral-400 hover:text-neutral-200'
                    }`}
                  >
                    <div className="flex items-center gap-5 min-w-0">
                      <span
                        className={`font-mono text-xs shrink-0 ${
                          isSelected ? 'text-[#00ff66]' : 'text-neutral-500'
                        }`}
                      >
                        {step.num}
                      </span>
                      <span className="text-sm sm:text-[15px] font-normal truncate">
                        {step.label}
                      </span>
                    </div>
                    {isSelected && (
                      <span className="font-mono text-[10px] uppercase text-[#00ff66] shrink-0">
                        ACTIVE
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </ScrollReveal>

          {/* Right Column: Tall OLED Device + Brushed Metal Bottom Bezel */}
          <ScrollReveal variant="scale" delay={140} className="lg:col-span-6">
            <div className="max-w-[520px] mx-auto rounded-xl overflow-hidden border border-[#27272a] shadow-[0_32px_80px_rgba(0,0,0,0.75)] bg-[#090a0d]">
              <div className="p-5 sm:p-6 min-h-[340px] sm:min-h-[380px] flex flex-col justify-between bg-gradient-to-b from-[#0e1015] to-[#08090c]">
                <div className="space-y-4">
                  <div className="flex items-center justify-between pb-3 border-b border-white/[0.08]">
                    <span className="font-mono text-sm text-neutral-300">
                      step_{activeStep.num} · {activeStep.tag.toLowerCase()}
                    </span>
                    <span className="font-mono text-[10px] text-[#00ff66] uppercase">running</span>
                  </div>

                  <div className="space-y-2 pt-1">
                    <h3 className="text-lg font-medium text-white">{activeStep.title}</h3>
                    <p className="text-xs sm:text-sm text-neutral-400 leading-relaxed">
                      {activeStep.note}
                    </p>
                  </div>

                  <div className="rounded-lg bg-black/75 border border-[#27272a] p-4 font-mono text-xs space-y-2">
                    {activeStep.log.map((line, i) => (
                      <div
                        key={i}
                        className={
                          line.startsWith('$')
                            ? 'text-white'
                            : line.startsWith('[ok]') || line.startsWith('[merged]')
                            ? 'text-[#00ff66]'
                            : 'text-[#00f0ff]'
                        }
                      >
                        {line}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-4">
                  <button
                    type="button"
                    onClick={onOpenTerminal}
                    className="w-full h-11 rounded-lg border border-white/15 hover:border-[#00ff66]/45 bg-white/[0.03] px-4 flex items-center justify-between text-xs font-mono text-neutral-300 hover:text-[#00ff66] transition-colors cursor-pointer"
                  >
                    <span className="flex items-center gap-2">
                      <Terminal size={13} className="text-[#00ff66]" />
                      <span>Run interactive FOSS shell</span>
                    </span>
                    <ArrowUp size={13} />
                  </button>
                </div>
              </div>

              {/* Signature Brushed Dark-Steel Bottom Hardware Bezel */}
              <div className="px-5 py-3 bg-gradient-to-b from-[#232429] to-[#16171b] border-t border-white/10 flex items-center justify-between font-mono text-[10px] uppercase tracking-wider text-neutral-400 select-none">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-black/50 border border-white/15" />
                  <span>FOSS CELL</span>
                </div>
                <div className="flex items-center gap-2 text-neutral-200">
                  <span className="w-2 h-2 rounded-full bg-[#00ff66] shadow-[0_0_8px_2px_rgba(0,255,102,0.6)]" />
                  <span>TKMCE · {activeStep.num}/05</span>
                </div>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* 6. DISPATCH LOGS: LIVE EVENTS & WORKSHOPS */}
      <section className="py-16 sm:py-24 bg-[#090a0d] relative">
        <div className="absolute top-0 left-0 right-0">
          <ScrollReveal variant="line">
            <div className="giga-hairline" />
          </ScrollReveal>
        </div>

        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-14 space-y-8 sm:space-y-10">
          <ScrollReveal className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-3">
              <div className="giga-eyebrow">
                <span>DISPATCH LOGS</span>
              </div>
              <h2 className="giga-pixel text-3xl sm:text-5xl text-white">
                Events &amp; Workshops.
              </h2>
            </div>

            <div className="flex items-center gap-1.5 font-mono text-xs flex-wrap">
              <button
                type="button"
                onClick={() => setEventTab('ALL')}
                className={`px-3.5 py-2 rounded-lg border transition-colors cursor-pointer ${
                  eventTab === 'ALL'
                    ? 'bg-white text-black border-white font-bold'
                    : 'bg-[#14151a] text-neutral-400 border-[#2b2c31] hover:text-white'
                }`}
              >
                ALL ({events.length})
              </button>
              <button
                type="button"
                onClick={() => setEventTab('UPCOMING')}
                className={`px-3.5 py-2 rounded-lg border transition-colors cursor-pointer flex items-center gap-1.5 ${
                  eventTab === 'UPCOMING'
                    ? 'bg-[#00f0ff] text-black border-[#00f0ff] font-bold'
                    : 'bg-[#14151a] text-neutral-400 border-[#2b2c31] hover:text-white'
                }`}
              >
                <span>UPCOMING</span>
                <span className="text-[10px] px-1.5 py-0.2 rounded bg-black/25">
                  {upcomingEvents.length}
                </span>
              </button>
              <button
                type="button"
                onClick={() => setEventTab('COMPLETED')}
                className={`px-3.5 py-2 rounded-lg border transition-colors cursor-pointer ${
                  eventTab === 'COMPLETED'
                    ? 'bg-neutral-300 text-black border-neutral-300 font-bold'
                    : 'bg-[#14151a] text-neutral-400 border-[#2b2c31] hover:text-white'
                }`}
              >
                COMPLETED ({completedEvents.length})
              </button>
            </div>
          </ScrollReveal>

          {displayedEvents.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {displayedEvents.slice(0, 3).map((event, idx) => {
                const isPast = isEventPast(event.date, event.status);
                const isUpcoming = !isPast;

                return (
                  <ScrollReveal key={event.id} delay={idx * 100} className="h-full">
                    <div className="giga-card h-full flex flex-col justify-between overflow-hidden group">
                      {/* Uncropped Poster Showcase */}
                      <div
                        onClick={() => setSelectedEvent(event)}
                        className="relative aspect-square bg-[#07080a] border-b border-[#27272a] overflow-hidden flex items-center justify-center cursor-pointer"
                        title="Click to view event details"
                      >
                        <img
                          src={event.coverImage}
                          alt={event.title}
                          className="w-full h-full object-contain transition-transform duration-300 group-hover:scale-[1.02]"
                          onError={(e) => {
                            (e.target as HTMLElement).style.display = 'none';
                          }}
                        />

                        <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center pointer-events-none">
                          <span className="giga-key px-3.5 py-2 border-[#00ff66]/50 text-[#00ff66]">
                            <span>VIEW DETAILS</span>
                            <ArrowUpRight size={13} />
                          </span>
                        </div>

                        <div className="absolute top-3 left-3 flex items-center gap-1.5 pointer-events-none font-mono text-[10px]">
                          {isUpcoming ? (
                            <span className="px-2 py-0.5 rounded bg-[#00f0ff] text-black font-bold">
                              UPCOMING
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 rounded bg-black/85 border border-white/15 text-neutral-400">
                              COMPLETED
                            </span>
                          )}
                          <span className="px-2 py-0.5 rounded bg-black/85 border border-white/15 text-[#00ff66]">
                            {event.category}
                          </span>
                        </div>

                        <div className="absolute bottom-3 right-3 px-2.5 py-0.5 rounded bg-black/85 border border-white/15 font-mono text-[10px] text-white pointer-events-none">
                          {formatEventDate(event.date)}
                        </div>
                      </div>

                      {/* Details */}
                      <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                        <div>
                          <h3
                            onClick={() => setSelectedEvent(event)}
                            className="font-semibold text-lg text-white hover:text-[#00ff66] transition-colors leading-snug cursor-pointer"
                          >
                            {event.title}
                          </h3>
                          <p className="mt-2 text-sm text-neutral-400 line-clamp-3 leading-relaxed">
                            {event.description}
                          </p>
                        </div>

                        <div className="pt-3.5 border-t border-white/[0.08] flex items-center justify-between gap-2 font-mono text-[11px] text-neutral-400">
                          <span className="truncate max-w-[130px]">
                            {event.location?.split(',')[0]}
                          </span>

                          <div className="flex items-center gap-2 shrink-0">
                            {event.registrationOpen && event.registrationUrl ? (
                              <a
                                href={event.registrationUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="giga-okey px-2.5 py-1 text-[10px]"
                              >
                                <span>{isPast ? 'SPOT REG' : 'REGISTER'}</span>
                                <ArrowUpRight size={11} />
                              </a>
                            ) : isPast ? (
                              <span className="px-2 py-0.5 rounded bg-white/[0.04] border border-white/10 text-neutral-500 text-[10px]">
                                CLOSED
                              </span>
                            ) : null}

                            <button
                              type="button"
                              onClick={() => setSelectedEvent(event)}
                              className="text-[#00ff66] hover:underline flex items-center gap-1 cursor-pointer"
                            >
                              <span>DETAILS</span>
                              <ArrowUpRight size={12} />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </ScrollReveal>
                );
              })}
            </div>
          ) : (
            <ScrollReveal>
              <div className="giga-well p-10 text-center space-y-3">
                <Clock size={22} className="mx-auto text-neutral-500" />
                <div className="font-mono text-sm text-white">NO EVENTS IN THIS CATEGORY</div>
                <p className="text-sm text-neutral-400 max-w-md mx-auto">
                  {eventTab === 'UPCOMING'
                    ? 'No upcoming workshops are open for registration right now. Our next sprint is currently being scheduled.'
                    : 'No dispatches recorded in this status filter.'}
                </p>
                <button
                  type="button"
                  onClick={() => setEventTab('ALL')}
                  className="giga-key px-4 py-2 mt-2"
                >
                  VIEW ALL {events.length} ARCHIVED EVENTS
                </button>
              </div>
            </ScrollReveal>
          )}

          <ScrollReveal delay={120} className="pt-2 flex justify-center">
            <button
              type="button"
              onClick={() => onSelectTab('events')}
              className="giga-key px-6 h-11"
            >
              <span>VIEW ALL {events.length} EVENTS &amp; REPORTS</span>
              <ChevronRight size={14} className="text-[#00ff66]" />
            </button>
          </ScrollReveal>
        </div>
      </section>

      {/* 7. ECOSYSTEM LABS: OPEN SOURCE PROJECTS & GUIDES */}
      <section className="py-16 sm:py-24 bg-[#090a0d] relative">
        <div className="absolute top-0 left-0 right-0">
          <ScrollReveal variant="line">
            <div className="giga-hairline" />
          </ScrollReveal>
        </div>

        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-14 space-y-8 sm:space-y-10">
          <ScrollReveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-3">
              <div className="giga-eyebrow">
                <span>ECOSYSTEM LABS</span>
              </div>
              <h2 className="giga-pixel text-3xl sm:text-5xl text-white">
                Projects &amp; Resources.
              </h2>
            </div>

            <div className="flex items-center gap-1.5 font-mono text-xs">
              <button
                type="button"
                onClick={() => setResourceTab('PROJECTS')}
                className={`px-3.5 py-2 rounded-lg border transition-colors cursor-pointer flex items-center gap-1.5 ${
                  resourceTab === 'PROJECTS'
                    ? 'bg-[#00ff66] text-black border-[#00ff66] font-bold'
                    : 'bg-[#14151a] text-neutral-400 border-[#2b2c31] hover:text-white'
                }`}
              >
                <Code2 size={13} />
                <span>PROJECTS ({projects.length})</span>
              </button>
              <button
                type="button"
                onClick={() => setResourceTab('RESOURCES')}
                className={`px-3.5 py-2 rounded-lg border transition-colors cursor-pointer flex items-center gap-1.5 ${
                  resourceTab === 'RESOURCES'
                    ? 'bg-[#00f0ff] text-black border-[#00f0ff] font-bold'
                    : 'bg-[#14151a] text-neutral-400 border-[#2b2c31] hover:text-white'
                }`}
              >
                <BookOpen size={13} />
                <span>GUIDES (4)</span>
              </button>
            </div>
          </ScrollReveal>

          {resourceTab === 'PROJECTS' ? (
            projects.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {projects.map((project, idx) => (
                  <ScrollReveal key={project.id} delay={(idx % 4) * 90} className="h-full">
                    <div className="giga-card h-full p-6 flex flex-col justify-between space-y-5">
                      <div className="space-y-3">
                        <div className="flex items-center justify-between pb-3 border-b border-white/[0.08] font-mono text-xs">
                          <span className="text-[#00ff66] font-bold flex items-center gap-2 truncate pr-2">
                            <GitBranch size={14} className="shrink-0" />
                            <span className="truncate">{project.repoName}</span>
                          </span>
                          <span className="px-2 py-0.5 rounded bg-[#17181c] border border-[#27272a] text-[10px] text-neutral-300 shrink-0">
                            {project.license}
                          </span>
                        </div>

                        <p className="text-sm text-neutral-300 leading-relaxed">
                          {project.description}
                        </p>
                      </div>

                      <div className="space-y-3">
                        {project.url && (
                          <div className="rounded-lg bg-black/75 border border-[#27272a] px-3 py-2 flex items-center justify-between gap-2 font-mono text-[11px] text-[#00f0ff]">
                            <span className="truncate">git clone {project.url}.git</span>
                            <button
                              type="button"
                              onClick={() => handleCopyClone(project.id, project.url)}
                              aria-label="Copy clone command"
                              className="p-1 text-neutral-400 hover:text-white cursor-pointer shrink-0 transition-colors"
                            >
                              {copiedRepoId === project.id ? (
                                <Check size={13} className="text-[#00ff66]" />
                              ) : (
                                <Copy size={13} />
                              )}
                            </button>
                          </div>
                        )}

                        <div className="flex items-center justify-between pt-2 border-t border-white/[0.08] font-mono text-xs text-neutral-400">
                          <div className="flex items-center gap-3">
                            <span className="text-white font-semibold">{project.language}</span>
                            <span>•</span>
                            <span>{project.stars ?? 0} stars</span>
                          </div>
                          {project.url && (
                            <a
                              href={project.url}
                              target="_blank"
                              rel="noreferrer"
                              className="text-[#00f0ff] hover:text-[#00ff66] flex items-center gap-1 transition-colors"
                            >
                              <span>SOURCE</span>
                              <ArrowUpRight size={12} />
                            </a>
                          )}
                        </div>
                      </div>
                    </div>
                  </ScrollReveal>
                ))}
              </div>
            ) : (
              <ScrollReveal>
                <div className="giga-well p-10 text-center space-y-2">
                  <div className="font-mono text-xs text-[#00ff66]">NO PROJECTS CATALOGED YET</div>
                  <p className="text-sm text-neutral-400 max-w-md mx-auto">
                    Open source repositories and student projects will appear here dynamically from
                    the Admin Portal.
                  </p>
                </div>
              </ScrollReveal>
            )
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {curatedResources.map((res, idx) => (
                <ScrollReveal key={idx} delay={idx * 90} className="h-full">
                  <a
                    href={res.link}
                    target="_blank"
                    rel="noreferrer"
                    className="giga-card h-full p-6 flex flex-col justify-between space-y-4 group cursor-pointer"
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between pb-3 border-b border-white/[0.08] font-mono text-xs">
                        <span className="text-neutral-400 text-[11px] uppercase">
                          {res.category}
                        </span>
                        <span className="px-2 py-0.5 rounded bg-[#09212b] border border-[#00f0ff]/40 text-[#00f0ff] text-[10px] font-bold">
                          {res.badge}
                        </span>
                      </div>

                      <h3 className="font-semibold text-lg text-white group-hover:text-[#00f0ff] transition-colors">
                        {res.title}
                      </h3>
                      <p className="text-sm text-neutral-300 leading-relaxed">{res.description}</p>
                    </div>

                    <div className="flex items-center justify-between pt-3 border-t border-white/[0.08] font-mono text-xs text-[#00f0ff] group-hover:text-[#00ff66]">
                      <span>OPEN GUIDE</span>
                      <ArrowUpRight size={13} />
                    </div>
                  </a>
                </ScrollReveal>
              ))}
            </div>
          )}

          <ScrollReveal delay={120} className="pt-2 flex justify-center">
            <button
              type="button"
              onClick={() => onSelectTab('projects')}
              className="giga-key px-6 h-11"
            >
              <span>OPEN REPOSITORY LABS</span>
              <ChevronRight size={14} className="text-[#00ff66]" />
            </button>
          </ScrollReveal>
        </div>
      </section>

      {/* 8. COMMUNITY STORY & EXECOM SPOTLIGHT */}
      <section ref={storyRef} className="py-20 sm:py-28 bg-[#090a0d] relative overflow-hidden">
        <div className="absolute top-0 left-0 right-0">
          <ScrollReveal variant="line">
            <div className="giga-hairline" />
          </ScrollReveal>
        </div>

        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-14 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Left Editorial Column */}
          <ScrollReveal className="lg:col-span-7 space-y-6">
            <div className="giga-eyebrow">
              <span>CAMPUS COLLECTIVE // EXECOM &amp; ALUMNI</span>
            </div>

            <h2 className="giga-pixel text-3xl sm:text-5xl text-white leading-[1.08]">
              Open engineering built by students, for everyone.
            </h2>

            <blockquote className="text-base sm:text-[17px] leading-[1.65] text-neutral-400 max-w-xl">
              “At FOSS Cell TKMCE, we treat software as a{' '}
              <strong className="font-normal text-white">shared craft</strong> rather than a black
              box. Through <strong className="font-normal text-white">Linux clinics</strong>,{' '}
              <strong className="font-normal text-white">peer code reviews</strong>, and{' '}
              <strong className="font-normal text-white">campus-wide open sprints</strong>,
              students learn how real infrastructure is built.”
            </blockquote>

            {/* Attribution + Vertical Hairline + Tabular Metrics */}
            <div className="flex flex-wrap items-center gap-6 pt-2">
              <div className="flex items-center gap-3.5">
                <div className="w-10 h-10 rounded-[10px] bg-[#16171d] border border-[#27272a] flex items-center justify-center overflow-hidden">
                  <img
                    src="/images/fosscell-logo.png"
                    alt="FOSS Cell"
                    className="w-6 h-6 object-contain"
                  />
                </div>
                <div>
                  <div className="text-[15px] text-white font-medium">
                    {execomState.current.length > 0
                      ? 'Active Executive Committee'
                      : 'Execom 2026-2027 Formation'}
                  </div>
                  <div className="text-xs text-neutral-400">
                    {execomState.current.length > 0
                      ? `${execomState.current.length} ratified student officers`
                      : `Compiling roster · ${execomState.past.length || 35} alumni stewards archived`}
                  </div>
                </div>
              </div>

              <div className="hidden sm:block w-px h-9 bg-white/15" aria-hidden="true" />

              <div>
                <div className="text-[15px] text-[#f59e0b] font-semibold tabular-nums">
                  {execomState.past.length > 0 ? `${execomState.past.length}+` : '35+'}
                </div>
                <div className="text-xs text-neutral-400">Alumni contributors</div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => onSelectTab('execom')}
                className="giga-key h-11 px-5 border-[#f59e0b]/45 text-[#f59e0b]"
              >
                <Users size={13} className="text-[#f59e0b]" />
                <span>
                  {execomState.current.length > 0 ? 'MEET EXECOM ROSTER' : 'VIEW ALUMNI & PIPELINE'}
                </span>
              </button>
              <button
                type="button"
                onClick={() => onSelectTab('manifesto')}
                className="h-11 px-4 rounded-lg text-xs font-mono uppercase text-neutral-300 hover:text-[#00ff66] hover:bg-white/[0.06] transition-colors cursor-pointer"
              >
                Read our manifesto →
              </button>
            </div>
          </ScrollReveal>

          {/* Right Blueprint + Scroll Parallax + Animated Telemetry Callout Lines */}
          <div
            className="lg:col-span-5 will-change-transform"
            style={
              reducedMotion
                ? undefined
                : { transform: `translateY(${storyParallax.offset.toFixed(1)}px)` }
            }
          >
            <ScrollReveal variant="scale" delay={120}>
              <div className="relative rounded-2xl border border-[#27272a] bg-gradient-to-br from-[#111318] via-[#0c0d10] to-[#090a0d] p-6 sm:p-8 overflow-hidden">
                <div
                  aria-hidden="true"
                  className="absolute -top-16 -right-16 w-64 h-64 rounded-full bg-[#00ff66]/12 blur-3xl pointer-events-none"
                />

                <div className="relative flex flex-col items-center justify-center py-4">
                  <div
                    className="relative w-full flex items-center justify-center will-change-transform transition-opacity duration-500"
                    style={
                      reducedMotion
                        ? undefined
                        : {
                            transform: `scale(${storyParallax.zoom.toFixed(4)})`,
                            opacity: storyParallax.opacity,
                          }
                    }
                  >
                    <img
                      src="/images/HeroImage.svg"
                      alt="FOSS Cell TKMCE Architecture"
                      className="w-full max-w-[340px] h-auto opacity-90"
                      onError={(e) => {
                        (e.target as HTMLElement).style.display = 'none';
                      }}
                    />

                    {/* Animated Dashed SVG Leader Callout Lines (positioned cleanly in dark margins) */}
                    <svg
                      viewBox="0 0 380 240"
                      aria-hidden="true"
                      className={`pointer-events-none absolute inset-0 w-full h-full ${
                        storyDrawn ? 'giga-lead-draw' : 'opacity-0'
                      }`}
                      fill="none"
                    >
                      <circle cx="130" cy="84" r="2.2" fill="#00ff66" />
                      <line
                        x1="130"
                        y1="84"
                        x2="68"
                        y2="34"
                        stroke="rgba(0,255,102,0.7)"
                        strokeWidth="0.9"
                        strokeDasharray="2 3"
                      />
                      <circle cx="68" cy="34" r="2.5" fill="#00ff66" />
                      <text
                        x="8"
                        y="24"
                        fill="rgba(244,244,240,0.9)"
                        fontSize="8.5"
                        fontFamily="Geist Mono, monospace"
                      >
                        OPEN KERNEL
                      </text>
                      <text
                        x="8"
                        y="35"
                        fill="rgba(0,255,102,0.8)"
                        fontSize="7.5"
                        fontFamily="Geist Mono, monospace"
                      >
                        FREEDOM 0..3
                      </text>

                      <circle cx="105" cy="158" r="2.2" fill="#00f0ff" />
                      <line
                        x1="105"
                        y1="158"
                        x2="58"
                        y2="206"
                        stroke="rgba(0,240,255,0.65)"
                        strokeWidth="0.9"
                        strokeDasharray="2 3"
                      />
                      <circle cx="58" cy="206" r="2.5" fill="#00f0ff" />
                      <text
                        x="8"
                        y="222"
                        fill="rgba(244,244,240,0.9)"
                        fontSize="8.5"
                        fontFamily="Geist Mono, monospace"
                      >
                        EST // 2012
                      </text>
                      <text
                        x="8"
                        y="233"
                        fill="rgba(0,240,255,0.8)"
                        fontSize="7.5"
                        fontFamily="Geist Mono, monospace"
                      >
                        TKMCE KOLLAM
                      </text>
                    </svg>
                  </div>

                  <div className="w-full pt-6 mt-4 border-t border-white/[0.08] grid grid-cols-2 gap-4 font-mono text-[10px] uppercase tracking-wider">
                    <div className="space-y-1">
                      <div className="flex items-center gap-1.5 text-white">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#00f0ff]" />
                        <span>NODE // TKMCE</span>
                      </div>
                      <div className="text-neutral-400 pl-3">KARICODE, KOLLAM</div>
                    </div>
                    <div className="space-y-1">
                      <div className="flex items-center gap-1.5 text-white">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#00ff66]" />
                        <span>LICENSE // GPL-3.0</span>
                      </div>
                      <div className="text-neutral-400 pl-3">FREEDOM 0 THROUGH 3</div>
                    </div>
                  </div>
                </div>
              </div>
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* 9. JOIN / ASK SECTION: Conic-Beam Illuminated Input Well */}
      <section className="py-24 sm:py-32 bg-[#090a0d] relative">
        <div className="absolute top-0 left-0 right-0">
          <ScrollReveal variant="line">
            <div className="giga-hairline" />
          </ScrollReveal>
        </div>

        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-14 flex flex-col items-center text-center space-y-5">
          <ScrollReveal className="flex flex-col items-center space-y-5">
            <div className="giga-eyebrow">
              <span>FREE SOFTWARE COLLECTIVE</span>
            </div>

            <h2 className="giga-pixel text-3xl sm:text-5xl lg:text-[54px] lg:leading-[58px] text-white max-w-3xl">
              See what FOSS Cell builds at TKMCE.
            </h2>

            <p className="text-base sm:text-lg text-neutral-300 max-w-xl leading-relaxed">
              No prior open-source experience needed. Enter your campus email for workshop alerts, or
              hop directly into Discord.
            </p>
          </ScrollReveal>

          {/* Animated Conic-Beam Input Well */}
          <ScrollReveal variant="scale" delay={120} className="w-full max-w-[540px] pt-3 relative z-10">
            <div className="giga-beam-halo" aria-hidden="true" />
            {notifySent ? (
              <div className="giga-well px-5 py-3.5 flex items-center justify-between gap-3 text-left border-[#00ff66]/45">
                <div className="flex items-center gap-2.5 text-sm text-[#00ff66] font-mono">
                  <CheckCircle2 size={16} className="shrink-0" />
                  <span>Subscribed {notifyEmail} for upcoming sprint alerts.</span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setNotifySent(false);
                    setNotifyEmail('');
                  }}
                  className="font-mono text-[11px] text-neutral-400 hover:text-white cursor-pointer shrink-0"
                >
                  RESET
                </button>
              </div>
            ) : (
              <form onSubmit={handleNotifySubmit} className="giga-beam-wrap">
                <div className="giga-well h-[54px] pl-4 pr-1.5 flex items-center gap-2">
                  <input
                    type="email"
                    required
                    value={notifyEmail}
                    onChange={(e) => setNotifyEmail(e.target.value)}
                    placeholder="you@tkmce.ac.in"
                    aria-label="Campus email for workshop updates"
                    className="flex-1 min-w-0 bg-transparent font-mono text-[13px] text-white placeholder:text-neutral-500 caret-[#00ff66] outline-none"
                  />
                  <button type="submit" className="giga-okey h-[42px] px-5 shrink-0">
                    NOTIFY ME
                  </button>
                </div>
              </form>
            )}
          </ScrollReveal>

          <ScrollReveal delay={200} className="flex flex-wrap items-center justify-center gap-3 pt-4">
            <a
              href="https://discord.gg/uXrWyWqvWx"
              target="_blank"
              rel="noreferrer"
              className="giga-key h-10 px-5"
            >
              <span>JOIN DISCORD SERVER</span>
              <ArrowUpRight size={13} className="text-[#00f0ff]" />
            </a>
            <button
              type="button"
              onClick={() => onSelectTab('community')}
              className="h-10 px-4 rounded-lg text-xs font-mono uppercase text-neutral-300 hover:text-[#00ff66] hover:bg-white/[0.06] transition-colors cursor-pointer"
            >
              Campus channels &amp; contact →
            </button>
          </ScrollReveal>
        </div>
      </section>

      {/* Shared Event Details Modal */}
      <EventDetailsModal
        event={selectedEvent}
        report={selectedEventReport}
        onClose={() => setSelectedEvent(null)}
        onExpandPoster={setPosterPreview}
      />

      {/* Full-Size Poster Lightbox */}
      {posterPreview && (
        <PosterLightbox
          imageUrl={posterPreview.url}
          title={posterPreview.title}
          date={posterPreview.date}
          category={posterPreview.category}
          onClose={() => setPosterPreview(null)}
        />
      )}
    </div>
  );
};
