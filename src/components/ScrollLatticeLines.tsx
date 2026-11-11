import React, { useEffect, useState } from 'react';

/**
 * Vertical architectural lattice lines that grow downward as the user scrolls past the hero,
 * matching giga.ai's `#lines` vertical column guides.
 */
export const ScrollLatticeLines: React.FC = () => {
  const [lineProgress, setLineProgress] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
      ? 1
      : 0
  );

  useEffect(() => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion) return;

    let raf = 0;
    const update = () => {
      const y = window.scrollY;
      const vh = window.innerHeight || 800;
      // Start growing as the hero leaves viewport; fully extended by 1.15x viewport scroll
      const p = Math.min(1, Math.max(0, (y - vh * 0.12) / (vh * 0.85)));
      setLineProgress(p);
      raf = 0;
    };

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  const positions = [10, 26, 42, 50, 58, 74, 90];

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[1] overflow-hidden hidden lg:block [mask-image:linear-gradient(180deg,transparent_12%,rgba(0,0,0,0.9)_28%,rgba(0,0,0,0.9)_82%,transparent_98%)]"
    >
      <div className="max-w-[1440px] mx-auto h-full relative">
        {positions.map((pct, idx) => (
          <i
            key={pct}
            className="absolute top-0 h-full w-px origin-top transition-transform duration-150 ease-out"
            style={{
              left: `${pct}%`,
              background:
                idx === 3
                  ? 'linear-gradient(180deg, rgba(0,255,102,0.14), rgba(0,240,255,0.08), transparent)'
                  : 'rgba(228, 228, 231, 0.055)',
              transform: `scaleY(${lineProgress.toFixed(4)})`,
              opacity: lineProgress > 0.02 ? 1 : 0,
            }}
          />
        ))}
      </div>
    </div>
  );
};
