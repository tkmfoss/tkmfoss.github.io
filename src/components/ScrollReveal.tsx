import React, { useEffect, useRef, useState } from 'react';

type RevealVariant = 'up' | 'fade' | 'scale' | 'line';

interface ScrollRevealProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  duration?: number;
  variant?: RevealVariant;
}

/**
 * Scroll-driven reveal wrapper that unveils sections and cards smoothly
 * as the user scrolls down past the minimal hero viewport.
 */
export const ScrollReveal: React.FC<ScrollRevealProps> = ({
  children,
  className = '',
  delay = 0,
  duration = 700,
  variant = 'up',
}) => {
  const [reducedMotion] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  );
  const [revealed, setRevealed] = useState(reducedMotion);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (reducedMotion || revealed) return;
    const node = ref.current;
    if (!node) return;

    const revealIfScrolledInto = () => {
      const rect = node.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      if (window.scrollY > 4 && rect.top <= vh - 36) {
        setRevealed(true);
        return true;
      }
      return false;
    };

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setRevealed(true);
            observer.disconnect();
            break;
          }
        }
      },
      { threshold: 0.06, rootMargin: '0px 0px -40px 0px' }
    );

    observer.observe(node);

    const onScroll = () => {
      if (revealIfScrolledInto()) {
        observer.disconnect();
        window.removeEventListener('scroll', onScroll);
      }
    };

    // Handle restored scroll position or dynamically mounted tab panels already in view
    const rafId = requestAnimationFrame(() => {
      if (revealIfScrolledInto()) {
        observer.disconnect();
      }
    });

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
      window.removeEventListener('scroll', onScroll);
    };
  }, [reducedMotion, revealed]);

  const hiddenStyle = (): React.CSSProperties => {
    switch (variant) {
      case 'fade':
        return { opacity: 0, transform: 'none' };
      case 'scale':
        return { opacity: 0, transform: 'translateY(18px) scale(0.975)' };
      case 'line':
        return { opacity: 0, transform: 'scaleX(0)', transformOrigin: 'center' };
      case 'up':
      default:
        return { opacity: 0, transform: 'translateY(24px)' };
    }
  };

  const visibleStyle = (): React.CSSProperties => {
    switch (variant) {
      case 'line':
        return { opacity: 1, transform: 'scaleX(1)', transformOrigin: 'center' };
      case 'fade':
        return { opacity: 1, transform: 'none' };
      case 'scale':
        return { opacity: 1, transform: 'translateY(0) scale(1)' };
      case 'up':
      default:
        return { opacity: 1, transform: 'translateY(0)' };
    }
  };

  const motionStyle: React.CSSProperties = reducedMotion
    ? {}
    : {
        ...(revealed ? visibleStyle() : hiddenStyle()),
        transitionProperty: 'opacity, transform',
        transitionDuration: `${duration}ms`,
        transitionTimingFunction: 'cubic-bezier(0.16, 1, 0.3, 1)',
        transitionDelay: revealed ? `${delay}ms` : '0ms',
        willChange: revealed ? 'auto' : 'opacity, transform',
      };

  return (
    <div ref={ref} style={motionStyle} className={className}>
      {children}
    </div>
  );
};

