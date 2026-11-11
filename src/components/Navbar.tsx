import React, { useState, useEffect, useRef } from 'react';
import { Terminal, ArrowUpRight, Shield, Code2, Users, Calendar, Layers, Home as HomeIcon } from 'lucide-react';
import { AnnouncementBanner } from './AnnouncementBanner';
import type { Announcement } from '../types';

interface NavbarProps {
  currentTab: string;
  onSelectTab: (tab: string) => void;
  onOpenTerminal: () => void;
  announcements: Announcement[];
  eventsCount?: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentTab,
  onSelectTab,
  onOpenTerminal,
  announcements,
  eventsCount,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [hoverRect, setHoverRect] = useState<{ left: number; width: number; visible: boolean }>({
    left: 0,
    width: 0,
    visible: false,
  });
  const navContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    document.addEventListener('keydown', handleEsc);
    return () => document.removeEventListener('keydown', handleEsc);
  }, [mobileMenuOpen]);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1024) setMobileMenuOpen(false);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    if (mobileMenuOpen) {
      const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;
      document.body.style.overflow = 'hidden';
      if (scrollbarWidth > 0) {
        document.body.style.paddingRight = `${scrollbarWidth}px`;
      }
    } else {
      document.body.style.overflow = '';
      document.body.style.paddingRight = '';
    }
    return () => {
      document.body.style.overflow = '';
      document.body.style.paddingRight = '';
    };
  }, [mobileMenuOpen]);

  const handleNavigate = (tab: string) => {
    onSelectTab(tab);
    setMobileMenuOpen(false);
  };

  const navItems = [
    { id: 'home', label: 'Overview', icon: HomeIcon },
    { id: 'manifesto', label: 'Manifesto', icon: Shield },
    { id: 'events', label: 'Events', icon: Calendar, count: eventsCount },
    { id: 'projects', label: 'Projects', icon: Code2 },
    { id: 'execom', label: 'Execom', icon: Users },
    { id: 'community', label: 'Community', icon: Layers },
  ];

  const handleItemHover = (e: React.MouseEvent<HTMLButtonElement>) => {
    const container = navContainerRef.current;
    if (!container) return;
    const cRect = container.getBoundingClientRect();
    const bRect = e.currentTarget.getBoundingClientRect();
    setHoverRect({
      left: bRect.left - cRect.left,
      width: bRect.width,
      visible: true,
    });
  };

  return (
    <>
      <header className="fixed top-0 left-0 right-0 z-40 w-full">
        <AnnouncementBanner announcements={announcements} />

        {/* Frosted Glass Navigation Bar */}
        <div
          className={`w-full transition-colors duration-300 border-b ${
            scrolled || currentTab !== 'home'
              ? 'bg-[#090a0d]/85 backdrop-blur-2xl backdrop-saturate-150 border-[#27272a]'
              : 'bg-[#090a0d]/35 backdrop-blur-xl backdrop-saturate-150 border-white/[0.08]'
          }`}
        >
          <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-14 h-[54px] flex items-center justify-between gap-4">
            {/* Brand Mark + Wordmark */}
            <button
              onClick={() => handleNavigate('home')}
              className="flex items-center gap-2.5 text-left cursor-pointer group shrink-0 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white/60 rounded-lg py-1 pr-2"
            >
              <div className="w-6 h-6 rounded-md bg-white/[0.08] border border-white/15 flex items-center justify-center overflow-hidden transition-transform group-hover:scale-105">
                <img
                  src="/images/fosscell-logo.png"
                  alt="FOSS Cell Logo"
                  className="w-4 h-4 object-contain"
                  onError={(e) => {
                    (e.target as HTMLElement).style.display = 'none';
                  }}
                />
              </div>
              <div className="flex items-center gap-2">
                <span className="font-semibold text-[15px] tracking-tight text-white">FOSS Cell</span>
                <span className="hidden sm:inline-block font-mono text-[10px] px-1.5 py-0.5 rounded bg-[#18181b] border border-[#3f3f46] text-[#00ff66]">
                  TKMCE
                </span>
              </div>
            </button>

            {/* Centered Desktop Navigation with Sliding Hover Highlight */}
            <nav
              ref={navContainerRef}
              onMouseLeave={() => setHoverRect((prev) => ({ ...prev, visible: false }))}
              className="hidden lg:flex items-center relative h-10"
              aria-label="Primary navigation"
            >
              {/* Floating Sliding Pill Highlight */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-0.5 h-9 rounded-lg bg-white/[0.08] transition-all duration-200 ease-out"
                style={{
                  transform: `translateX(${hoverRect.left}px)`,
                  width: `${hoverRect.width}px`,
                  opacity: hoverRect.visible ? 1 : 0,
                }}
              />

              {navItems.map((item) => {
                const isActive = currentTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => handleNavigate(item.id)}
                    onMouseEnter={handleItemHover}
                    className={`relative z-10 h-9 px-3.5 rounded-lg text-[13.5px] flex items-center gap-1.5 cursor-pointer transition-opacity whitespace-nowrap ${
                      isActive ? 'text-white font-medium opacity-100' : 'text-white opacity-65 hover:opacity-100'
                    }`}
                  >
                    <span>{item.label}</span>
                    {typeof item.count === 'number' && item.count > 0 && (
                      <span className="font-mono text-[10px] px-1.5 py-0.2 rounded-full bg-white/[0.09] text-white/80">
                        {item.count}
                      </span>
                    )}
                    {isActive && (
                      <span
                        aria-hidden="true"
                        className="absolute bottom-0.5 left-3.5 right-3.5 h-[1.5px] rounded-full bg-[#00ff66]"
                      />
                    )}
                  </button>
                );
              })}
            </nav>

            {/* Right Actions: Terminal + Orange CTA Keycap */}
            <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
              <button
                onClick={onOpenTerminal}
                className="hidden sm:inline-flex items-center gap-1.5 h-9 px-3 rounded-lg text-[13px] text-white/80 hover:text-[#00ff66] hover:bg-white/[0.08] transition-colors cursor-pointer"
                title="Open Interactive Shell (Ctrl+K)"
              >
                <Terminal size={13} className="text-[#00ff66]" />
                <span>CLI</span>
                <kbd className="hidden xl:inline-block ml-1 px-1 py-0.2 rounded bg-white/[0.07] border border-white/10 font-mono text-[10px] text-white/55">
                  ⌘K
                </kbd>
              </button>

              <a
                href="https://discord.gg/uXrWyWqvWx"
                target="_blank"
                rel="noreferrer"
                className="giga-okey h-9 px-3.5 sm:px-4"
              >
                <span>JOIN DISCORD</span>
                <ArrowUpRight size={12} />
              </a>

              {/* Mobile Hamburger Toggle */}
              <button
                onClick={() => setMobileMenuOpen((open) => !open)}
                className="lg:hidden relative h-9 w-9 rounded-lg flex items-center justify-center text-white hover:bg-white/[0.08] transition-colors cursor-pointer shrink-0"
                aria-label="Toggle Navigation Menu"
                aria-expanded={mobileMenuOpen}
                aria-controls="mobile-nav-menu"
              >
                <span className="relative block w-4 h-3" aria-hidden="true">
                  <span
                    className="absolute left-0 w-full h-[1.75px] bg-current rounded-full transition-all duration-300 ease-out"
                    style={{
                      top: mobileMenuOpen ? '5px' : '1px',
                      transform: mobileMenuOpen ? 'rotate(45deg)' : 'rotate(0deg)',
                    }}
                  />
                  <span
                    className="absolute left-0 w-full h-[1.75px] bg-current rounded-full transition-all duration-300 ease-out"
                    style={{
                      top: mobileMenuOpen ? '5px' : '9px',
                      transform: mobileMenuOpen ? 'rotate(-45deg)' : 'rotate(0deg)',
                    }}
                  />
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Sheet Drawer */}
        <div
          id="mobile-nav-menu"
          inert={!mobileMenuOpen}
          aria-hidden={!mobileMenuOpen}
          className={`lg:hidden absolute left-2 right-2 top-[calc(100%+6px)] z-50 rounded-xl bg-[#0e0f12]/98 border border-[#27272a] shadow-[0_24px_60px_rgba(0,0,0,0.75)] backdrop-blur-2xl transition-all duration-250 ease-out origin-top ${
            mobileMenuOpen
              ? 'opacity-100 translate-y-0 pointer-events-auto'
              : 'opacity-0 -translate-y-2 pointer-events-none'
          }`}
        >
          <div className="p-4 space-y-4">
            <div className="flex items-center justify-between text-[11px] font-mono text-white/45 uppercase px-1">
              <span>Navigation</span>
              <span>TKMCE</span>
            </div>

            <div className="grid grid-cols-2 gap-1.5">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = currentTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => handleNavigate(item.id)}
                    tabIndex={mobileMenuOpen ? 0 : -1}
                    className={`p-3 rounded-lg text-left flex items-center justify-between border transition-colors cursor-pointer min-h-[44px] ${
                      isActive
                        ? 'bg-[#00ff66]/10 border-[#00ff66]/45 text-white font-medium'
                        : 'bg-white/[0.02] border-white/[0.06] text-white/70 hover:text-white hover:bg-white/[0.05]'
                    }`}
                  >
                    <span className="flex items-center gap-2.5 text-sm">
                      <Icon size={15} className={isActive ? 'text-[#00ff66]' : 'text-white/45'} />
                      <span>{item.label}</span>
                    </span>
                    {typeof item.count === 'number' && item.count > 0 && (
                      <span className="font-mono text-[10px] text-[#00f0ff]">{item.count}</span>
                    )}
                  </button>
                );
              })}
            </div>

            <div className="pt-2 border-t border-white/[0.08] flex gap-2">
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenTerminal();
                }}
                tabIndex={mobileMenuOpen ? 0 : -1}
                className="giga-key flex-1 h-11"
              >
                <Terminal size={13} className="text-[#00ff66]" />
                <span>OPEN SHELL</span>
              </button>
              <a
                href="https://discord.gg/uXrWyWqvWx"
                target="_blank"
                rel="noreferrer"
                tabIndex={mobileMenuOpen ? 0 : -1}
                className="giga-okey flex-1 h-11"
              >
                <span>JOIN DISCORD</span>
                <ArrowUpRight size={13} />
              </a>
            </div>
          </div>
        </div>
      </header>

      {/* Blurred Mobile Backdrop */}
      <div
        onClick={() => setMobileMenuOpen(false)}
        aria-hidden="true"
        className={`lg:hidden fixed inset-0 z-[35] bg-black/50 backdrop-blur-sm transition-opacity duration-250 ${
          mobileMenuOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
      />
    </>
  );
};
