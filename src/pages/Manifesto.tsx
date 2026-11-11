import React, { useState, useRef } from 'react';
import { Copy, Check } from 'lucide-react';
import { FOUR_FREEDOMS } from '../data/freedoms';

export const Manifesto: React.FC = () => {
  const [activeFreedom, setActiveFreedom] = useState(0);
  const [copiedNum, setCopiedNum] = useState<number | null>(null);
  const freedomCarouselRef = useRef<HTMLDivElement | null>(null);

  const scrollFreedomTo = (index: number) => {
    const container = freedomCarouselRef.current;
    if (!container) return;
    container.scrollTo({
      left: index * container.clientWidth,
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
    });
  };

  const handleFreedomScroll = () => {
    const container = freedomCarouselRef.current;
    if (!container || container.clientWidth === 0) return;
    const index = Math.round(container.scrollLeft / container.clientWidth);
    const clamped = Math.min(Math.max(index, 0), FOUR_FREEDOMS.length - 1);
    if (clamped !== activeFreedom) {
      setActiveFreedom(clamped);
    }
  };

  const handleCopyCmd = (num: number, cmd: string) => {
    navigator.clipboard.writeText(cmd.replace(/^\$\s*/, ''));
    setCopiedNum(num);
    setTimeout(() => setCopiedNum(null), 1800);
  };

  const comparisonRows = [
    {
      feature: 'Source Code Availability',
      foss: 'Full transparent access. Inspectable and auditable.',
      proprietary: 'Locked binary. Obfuscated and guarded by NDAs.',
    },
    {
      feature: 'Telemetric Surveillance',
      foss: 'Zero unsolicited tracking. User has total authority.',
      proprietary: 'Pervasive telemetry, behavioral fingerprinting.',
    },
    {
      feature: 'Vendor Lock-in',
      foss: 'Open standard formats (ODF, POSIX, SQL, Markdown).',
      proprietary: 'Proprietary binary blobs and subscription gates.',
    },
    {
      feature: 'Right to Repair & Modify',
      foss: 'Unconditional freedom to patch, compile, and improve.',
      proprietary: 'EULAs criminalize reverse engineering and repairs.',
    },
    {
      feature: 'Long-term Longevity',
      foss: 'Can be maintained by community indefinitely.',
      proprietary: 'Killed at company discretion or sunset notice.',
    },
  ];

  return (
    <div className="bg-[#090a0d] text-[#e4e4e7] pb-20">
      {/* Page Hero */}
      <section className="giga-subhero-backdrop relative pt-28 sm:pt-36 pb-12 sm:pb-16">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-14 space-y-5">
          <div className="giga-eyebrow">
            <span>DECLARATION 001 • FREE SOFTWARE FOUNDATION PRINCIPLES</span>
          </div>

          <h1 className="giga-pixel text-4xl sm:text-5xl lg:text-6xl text-white leading-[1.06]">
            The FOSS Cell Manifesto.
          </h1>

          <p className="text-sm sm:text-base lg:text-lg text-neutral-300 max-w-3xl leading-relaxed">
            At Thangal Kunju Musaliar College of Engineering, we believe software is not merely a
            consumable product; it is an intellectual medium that shapes how humans communicate,
            learn, and govern themselves. When software is chained by proprietary restrictions, human
            inquiry is compromised.
          </p>
        </div>
        <div className="giga-hairline mt-12 sm:mt-14" />
      </section>

      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-14 space-y-16 sm:space-y-24 pt-12">
        {/* The 4 Freedoms Breakdown */}
        <section className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div className="space-y-2">
              <div className="giga-eyebrow">
                <span>CORE TENET</span>
              </div>
              <h2 className="giga-pixel text-2xl sm:text-4xl text-white">
                The Four Fundamental Freedoms
              </h2>
            </div>
            <span className="font-mono text-xs text-[#00ff66]">FREEDOM 0 THROUGH 3</span>
          </div>

          {/* Mobile swipe carousel */}
          <div className="md:hidden">
            <div
              ref={freedomCarouselRef}
              onScroll={handleFreedomScroll}
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'ArrowRight') {
                  e.preventDefault();
                  scrollFreedomTo(Math.min(activeFreedom + 1, FOUR_FREEDOMS.length - 1));
                } else if (e.key === 'ArrowLeft') {
                  e.preventDefault();
                  scrollFreedomTo(Math.max(activeFreedom - 1, 0));
                }
              }}
              className="flex overflow-x-auto snap-x snap-mandatory scroll-smooth outline-none [&::-webkit-scrollbar]:hidden"
              style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
              role="region"
              aria-label="The Four Fundamental Freedoms"
              aria-roledescription="carousel"
            >
              {FOUR_FREEDOMS.map((freedom) => (
                <div key={freedom.number} className="w-full shrink-0 snap-start px-0.5">
                  <div className="giga-card p-5 flex flex-col justify-between space-y-4">
                    <div>
                      <div className="flex items-center justify-between pb-3 border-b border-white/[0.08] font-mono text-xs">
                        <span className="text-[#00ff66] font-bold">{freedom.label}</span>
                        <span className="text-neutral-500">FREEDOM_0{freedom.number}</span>
                      </div>

                      <div className="mt-4 space-y-2">
                        <h3 className="text-lg font-semibold text-white">{freedom.tagline}</h3>
                        <p className="text-xs text-neutral-300 leading-relaxed">
                          {freedom.detailed}
                        </p>
                      </div>
                    </div>

                    <div className="giga-well p-3 font-mono text-[11px] space-y-1.5">
                      <div className="flex items-center justify-between text-[9px] text-neutral-500">
                        <span>SYSTEM EXECUTION</span>
                        <button
                          type="button"
                          onClick={() => handleCopyCmd(freedom.number, freedom.shellCmd)}
                          aria-label="Copy shell command"
                          className="text-neutral-400 hover:text-white cursor-pointer"
                        >
                          {copiedNum === freedom.number ? (
                            <Check size={12} className="text-[#00ff66]" />
                          ) : (
                            <Copy size={12} />
                          )}
                        </button>
                      </div>
                      <div className="overflow-x-auto whitespace-nowrap text-[#00f0ff]">
                        {freedom.shellCmd}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-3 flex items-center justify-center gap-1.5" aria-hidden="true">
              {FOUR_FREEDOMS.map((freedom, idx) => (
                <button
                  key={freedom.number}
                  type="button"
                  tabIndex={-1}
                  onClick={() => scrollFreedomTo(idx)}
                  className={`h-1.5 rounded-full cursor-pointer transition-all duration-300 motion-reduce:transition-none ${
                    idx === activeFreedom
                      ? 'w-6 bg-[#00ff66]'
                      : 'w-1.5 bg-white/20 hover:bg-[#00ff66]/60'
                  }`}
                  aria-label={`Go to freedom ${idx + 1}`}
                />
              ))}
            </div>

            <div className="mt-2 flex items-center justify-center text-[10px] font-mono text-neutral-500 uppercase">
              <span>Swipe to explore →</span>
            </div>
          </div>

          {/* Desktop 2x2 grid */}
          <div className="hidden md:grid grid-cols-2 gap-5">
            {FOUR_FREEDOMS.map((freedom) => (
              <div
                key={freedom.number}
                className="giga-card p-6 flex flex-col justify-between space-y-5"
              >
                <div>
                  <div className="flex items-center justify-between pb-3 border-b border-white/[0.08] font-mono text-xs">
                    <span className="text-[#00ff66] font-bold">{freedom.label}</span>
                    <span className="text-neutral-500">0{freedom.number} / 03</span>
                  </div>

                  <div className="mt-4 space-y-2">
                    <h3 className="text-xl font-semibold text-white">{freedom.tagline}</h3>
                    <p className="text-sm text-neutral-300 leading-relaxed">{freedom.detailed}</p>
                  </div>
                </div>

                <div className="giga-well p-3.5 font-mono text-xs space-y-1.5">
                  <div className="flex items-center justify-between text-[10px] text-neutral-500">
                    <span>SYSTEM EXECUTION</span>
                    <button
                      type="button"
                      onClick={() => handleCopyCmd(freedom.number, freedom.shellCmd)}
                      aria-label="Copy shell command"
                      className="text-neutral-400 hover:text-white cursor-pointer transition-colors"
                    >
                      {copiedNum === freedom.number ? (
                        <Check size={13} className="text-[#00ff66]" />
                      ) : (
                        <Copy size={13} />
                      )}
                    </button>
                  </div>
                  <div className="overflow-x-auto whitespace-nowrap text-[#00f0ff]">
                    {freedom.shellCmd}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Comparison: Free vs Proprietary */}
        <section className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div className="space-y-2">
              <div className="giga-eyebrow">
                <span>ARCHITECTURAL MATRIX</span>
              </div>
              <h2 className="giga-pixel text-2xl sm:text-4xl text-white">
                Free Software vs Proprietary Enclosure
              </h2>
            </div>
            <div className="font-mono text-xs text-neutral-400">
              <span className="md:hidden text-[#00f0ff]">FIELD COMPARISON</span>
              <span className="hidden md:inline">SIDE-BY-SIDE AUDIT</span>
            </div>
          </div>

          {/* Desktop side-by-side matrix */}
          <div className="hidden md:block giga-card overflow-hidden">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="border-b border-white/[0.08] bg-white/[0.02] font-mono text-xs uppercase">
                  <th className="p-4 font-bold text-neutral-300 w-1/3">Dimension</th>
                  <th className="p-4 font-bold text-[#00ff66] w-1/3">Free Software (FOSS)</th>
                  <th className="p-4 font-bold text-[#ff5555] w-1/3">Proprietary Software</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {comparisonRows.map((row, idx) => (
                  <tr key={idx} className="hover:bg-white/[0.02] transition-colors">
                    <td className="p-4 font-semibold text-white align-top">{row.feature}</td>
                    <td className="p-4 text-neutral-300 align-top">
                      <span className="font-mono font-bold text-[#00ff66] mr-2">[+]</span>
                      {row.foss}
                    </td>
                    <td className="p-4 text-neutral-400 align-top">
                      <span className="font-mono font-bold text-[#ff5555] mr-2">[-]</span>
                      {row.proprietary}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile compact comparison list */}
          <div className="md:hidden giga-card divide-y divide-white/[0.08]">
            {comparisonRows.map((row, idx) => (
              <div key={idx} className="p-4 space-y-2">
                <div className="text-sm font-semibold text-white">{row.feature}</div>
                <div className="flex items-start gap-2 text-xs">
                  <span className="text-[#00ff66] font-mono font-bold shrink-0">+</span>
                  <span className="text-neutral-300 leading-snug">
                    <span className="text-[#00ff66] font-semibold">Free software:</span> {row.foss}
                  </span>
                </div>
                <div className="flex items-start gap-2 text-xs">
                  <span className="text-[#ff5555] font-mono font-bold shrink-0">−</span>
                  <span className="text-neutral-400 leading-snug">
                    <span className="text-[#ff5555] font-semibold">Proprietary:</span>{' '}
                    {row.proprietary}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* TKMCE Student Pledge */}
        <section className="giga-card p-6 sm:p-10 space-y-6">
          <div className="space-y-2">
            <div className="giga-eyebrow">
              <span>THE TKMCE STUDENT PLEDGE</span>
            </div>
            <h2 className="giga-pixel text-2xl sm:text-4xl text-white">
              Building Sovereign Engineers
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 pt-2">
            <div className="giga-well p-5 space-y-2">
              <div className="font-mono text-xs text-[#00ff66] font-bold">01 • OPEN LABS</div>
              <p className="text-sm text-neutral-300 leading-relaxed">
                We insist on running Linux distributions and open toolchains across student
                workstations, ensuring zero license encumbrances.
              </p>
            </div>
            <div className="giga-well p-5 space-y-2">
              <div className="font-mono text-xs text-[#00f0ff] font-bold">02 • PUBLIC GOOD</div>
              <p className="text-sm text-neutral-300 leading-relaxed">
                Projects developed under the club banner are licensed under recognized open source
                licenses (GPL, MIT, AGPL) for community reuse.
              </p>
            </div>
            <div className="giga-well p-5 space-y-2">
              <div className="font-mono text-xs text-[#f59e0b] font-bold">03 • MENTORSHIP</div>
              <p className="text-sm text-neutral-300 leading-relaxed">
                We mentor juniors without gatekeeping, introducing them to Git, code review
                etiquette, and international open source sprints.
              </p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
