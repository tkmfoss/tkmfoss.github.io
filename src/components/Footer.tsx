import React from 'react';
import { Mail } from 'lucide-react';
import { GithubIcon, DiscordIcon, InstagramIcon, LinkedinIcon } from './Icons';

interface FooterProps {
  onSelectTab: (tab: string) => void;
  onOpenTerminal: () => void;
}

export const Footer: React.FC<FooterProps> = ({ onSelectTab, onOpenTerminal }) => {
  const seals = [
    {
      code: 'GPL',
      title: 'GNU GPL v3.0',
      desc: 'Copyleft licensing ensuring student public-good software stays permanently free to inspect and modify.',
    },
    {
      code: 'MIT',
      title: 'MIT Permissive',
      desc: 'Clean permissive licensing for lightweight starter templates, bots, and campus developer tooling.',
    },
    {
      code: '0%',
      title: 'Zero Telemetry',
      desc: 'No third-party ad trackers, behavioral cookies, or surveillance analytics across FOSS Cell platforms.',
    },
    {
      code: 'FSF',
      title: 'Four Freedoms',
      desc: 'Guided by Freedom 0 through 3: run, study, redistribute, and share modified software with peers.',
    },
  ];

  return (
    <footer className="relative z-10 bg-[#090a0c] text-[#e4e4e7] overflow-x-clip">
      <div className="giga-hairline" />

      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-14 pt-16 sm:pt-20 pb-20 sm:pb-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8">
          {/* Left Column: Brand + Status Lamps + Interactive Seals + Socials */}
          <div className="lg:col-span-4 flex flex-col items-start gap-7">
            <button
              onClick={() => onSelectTab('home')}
              className="flex items-center gap-2.5 text-left cursor-pointer group"
            >
              <div className="w-6 h-6 rounded-md bg-white/[0.08] border border-white/15 flex items-center justify-center">
                <img
                  src="/images/fosscell-logo.png"
                  alt="FOSS Cell Logo"
                  className="w-4 h-4 object-contain"
                  onError={(e) => {
                    (e.target as HTMLElement).style.display = 'none';
                  }}
                />
              </div>
              <span className="font-semibold text-[15px] tracking-tight text-white">FOSS Cell TKMCE</span>
            </button>

            <p className="text-sm text-[#e8edef]/60 leading-relaxed max-w-sm">
              Free and Open Source Software Cell at Thangal Kunju Musaliar College of Engineering, Kollam.
              Building open public-good software since 2012.
            </p>

            {/* Open Source Status + Hover Seals */}
            <div className="space-y-3.5">
              <div className="font-mono text-[11px] uppercase tracking-wider text-[#e8edef]/60">
                <span>OPEN SOURCE GUARANTEED</span>
              </div>

              <div className="flex items-center gap-2.5">
                {seals.map((seal) => (
                  <div key={seal.code} className="relative group">
                    <button
                      type="button"
                      className="w-10 h-10 rounded-full bg-[#121316] hover:bg-[#18191e] border border-[#27272a] hover:border-[#00ff66]/45 flex items-center justify-center font-mono text-[10px] font-medium text-[#00ff66] transition-colors cursor-default focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#00ff66]/60"
                      aria-label={seal.title}
                    >
                      {seal.code}
                    </button>

                    {/* Floating Tooltip */}
                    <div className="pointer-events-none opacity-0 translate-y-1 scale-95 group-hover:opacity-100 group-hover:translate-y-0 group-hover:scale-100 group-focus-within:opacity-100 group-focus-within:translate-y-0 group-focus-within:scale-100 transition-all duration-200 absolute left-0 bottom-[calc(100%+10px)] z-30 w-52 p-3 rounded-xl giga-well shadow-[0_14px_34px_rgba(0,0,0,0.75)] text-left">
                      <div className="pb-2 mb-2 text-xs font-medium text-[#00ff66] border-b border-white/10">
                        {seal.title}
                      </div>
                      <p className="text-[11px] leading-relaxed text-[#e4e4e7]/70">
                        {seal.desc}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Social Row */}
            <div className="flex items-center gap-4 pt-1">
              <a
                href="https://github.com/tkmfoss"
                target="_blank"
                rel="noreferrer"
                aria-label="GitHub"
                className="text-[#e8edef]/65 hover:text-white transition-colors p-1"
              >
                <GithubIcon size={18} />
              </a>
              <a
                href="https://discord.gg/uXrWyWqvWx"
                target="_blank"
                rel="noreferrer"
                aria-label="Discord"
                className="text-[#e8edef]/65 hover:text-white transition-colors p-1"
              >
                <DiscordIcon size={18} />
              </a>
              <a
                href="https://instagram.com/tkmcefosscell"
                target="_blank"
                rel="noreferrer"
                aria-label="Instagram"
                className="text-[#e8edef]/65 hover:text-white transition-colors p-1"
              >
                <InstagramIcon size={18} />
              </a>
              <a
                href="https://www.linkedin.com/company/foss-tkmce"
                target="_blank"
                rel="noreferrer"
                aria-label="LinkedIn"
                className="text-[#e8edef]/65 hover:text-white transition-colors p-1"
              >
                <LinkedinIcon size={18} />
              </a>
              <span className="w-px h-4 bg-white/15" aria-hidden="true" />
              <a
                href="mailto:fosscelltkmce@gmail.com"
                aria-label="Email"
                className="text-[#e8edef]/65 hover:text-white transition-colors p-1"
              >
                <Mail size={18} />
              </a>
            </div>
          </div>

          {/* Right 4 Columns Navigation */}
          <div className="lg:col-span-8 grid grid-cols-2 sm:grid-cols-4 gap-8">
            <div>
              <p className="font-mono text-[11px] uppercase text-[#e8edef]/55 mb-3">Platform</p>
              <ul className="space-y-1.5 text-sm">
                <li>
                  <button
                    onClick={() => onSelectTab('home')}
                    className="py-1 text-[#e8edef]/70 hover:text-white transition-colors cursor-pointer text-left"
                  >
                    Overview
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => onSelectTab('manifesto')}
                    className="py-1 text-[#e8edef]/70 hover:text-white transition-colors cursor-pointer text-left"
                  >
                    FOSS Manifesto
                  </button>
                </li>
                <li>
                  <button
                    onClick={onOpenTerminal}
                    className="py-1 text-[#e8edef]/70 hover:text-white transition-colors cursor-pointer text-left"
                  >
                    Interactive CLI
                  </button>
                </li>
                <li className="py-1">
                  <div className="h-px bg-gradient-to-r from-white/15 to-transparent" />
                </li>
                <li>
                  <button
                    onClick={() => onSelectTab('projects')}
                    className="py-1 text-[#e8edef]/70 hover:text-white transition-colors cursor-pointer text-left"
                  >
                    Repositories
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <p className="font-mono text-[11px] uppercase text-[#e8edef]/55 mb-3">Programs</p>
              <ul className="space-y-1.5 text-sm">
                <li>
                  <a
                    href="https://tkmfoss.github.io/FOSSSoC-S1/"
                    target="_blank"
                    rel="noreferrer"
                    className="block py-1 text-[#e8edef]/70 hover:text-white transition-colors"
                  >
                    FOSSSoC (Season of Commits)
                  </a>
                </li>
                <li>
                  <button
                    onClick={() => onSelectTab('events')}
                    className="py-1 text-[#e8edef]/70 hover:text-white transition-colors cursor-pointer text-left"
                  >
                    Events &amp; Workshops
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => onSelectTab('events')}
                    className="py-1 text-[#e8edef]/70 hover:text-white transition-colors cursor-pointer text-left"
                  >
                    Post-Event Reports
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => onSelectTab('manifesto')}
                    className="py-1 text-[#e8edef]/70 hover:text-white transition-colors cursor-pointer text-left"
                  >
                    Four Freedoms
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <p className="font-mono text-[11px] uppercase text-[#e8edef]/55 mb-3">Resources</p>
              <ul className="space-y-1.5 text-sm">
                <li>
                  <a
                    href="https://wiki.archlinux.org/title/Installation_guide"
                    target="_blank"
                    rel="noreferrer"
                    className="block py-1 text-[#e8edef]/70 hover:text-white transition-colors"
                  >
                    Linux Install Guide
                  </a>
                </li>
                <li>
                  <a
                    href="https://ohshitgit.com/"
                    target="_blank"
                    rel="noreferrer"
                    className="block py-1 text-[#e8edef]/70 hover:text-white transition-colors"
                  >
                    Git Cheatsheet
                  </a>
                </li>
                <li>
                  <a
                    href="https://www.osalt.com/"
                    target="_blank"
                    rel="noreferrer"
                    className="block py-1 text-[#e8edef]/70 hover:text-white transition-colors"
                  >
                    Libre Alternatives
                  </a>
                </li>
                <li>
                  <a
                    href="https://choosealicense.com/"
                    target="_blank"
                    rel="noreferrer"
                    className="block py-1 text-[#e8edef]/70 hover:text-white transition-colors"
                  >
                    License Matrix
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <p className="font-mono text-[11px] uppercase text-[#e8edef]/55 mb-3">Community</p>
              <ul className="space-y-1.5 text-sm">
                <li>
                  <button
                    onClick={() => onSelectTab('execom')}
                    className="py-1 text-[#e8edef]/70 hover:text-white transition-colors cursor-pointer text-left"
                  >
                    Execom Roster
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => onSelectTab('community')}
                    className="py-1 text-[#e8edef]/70 hover:text-white transition-colors cursor-pointer text-left"
                  >
                    Campus Channels
                  </button>
                </li>
                <li>
                  <a
                    href="https://github.com/tkmfoss"
                    target="_blank"
                    rel="noreferrer"
                    className="block py-1 text-[#e8edef]/70 hover:text-white transition-colors"
                  >
                    GitHub Org
                  </a>
                </li>
                <li>
                  <a
                    href="mailto:fosscelltkmce@gmail.com"
                    className="block py-1 text-[#e8edef]/70 hover:text-white transition-colors"
                  >
                    Contact
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Bottom Legal & Meta Hairline Bar */}
        <div className="mt-14 pt-6 relative">
          <div className="giga-hairline absolute top-0 left-0 right-0" />
          <div className="flex flex-wrap items-center justify-between gap-4 text-xs text-[#e8edef]/50 sm:pr-24">
            <div className="flex flex-wrap items-center gap-5">
              <span>Hosted on GitHub Pages</span>
              <span>Zero Cookies</span>
              <span>No Trackers</span>
              <span>GNU GPL v3.0 / MIT</span>
            </div>
            <div>&copy; {new Date().getFullYear()} FOSS Cell TKMCE. All software freed.</div>
          </div>
        </div>
      </div>
    </footer>
  );
};
