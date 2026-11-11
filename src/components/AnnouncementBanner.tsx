import React, { useState } from 'react';
import { ArrowUpRight, X } from 'lucide-react';
import type { Announcement } from '../types';

interface AnnouncementBannerProps {
  announcements: Announcement[];
}

export const AnnouncementBanner: React.FC<AnnouncementBannerProps> = ({ announcements }) => {
  const [dismissedIds, setDismissedIds] = useState<string[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);

  const activeItems = announcements.filter(
    (a) => a.isActive && !dismissedIds.includes(a.id)
  );

  if (activeItems.length === 0) return null;

  const current = activeItems[currentIndex % activeItems.length];

  const handleDismiss = (id: string) => {
    setDismissedIds((prev) => [...prev, id]);
  };

  return (
    <div className="w-full h-8 bg-black/60 backdrop-blur-xl border-b border-white/[0.08] px-3 sm:px-6 flex items-center justify-between text-xs text-white relative z-50">
      <div className="w-6 hidden sm:block shrink-0" aria-hidden="true" />

      <div className="flex items-center justify-center gap-2 min-w-0 flex-1 px-2">
        <span className="truncate font-normal text-white/90 text-[11px] sm:text-xs">
          <span className="font-medium text-white">{current.title}</span>
          {current.content && (
            <span className="hidden md:inline text-white/65">: {current.content}</span>
          )}
        </span>

        {current.actionUrl && (
          <a
            href={current.actionUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-0.5 text-[11px] sm:text-xs text-white underline underline-offset-4 hover:opacity-80 transition-opacity shrink-0 ml-1"
          >
            <span>{current.actionLabel || 'Learn more'}</span>
            <ArrowUpRight size={11} />
          </a>
        )}

        {activeItems.length > 1 && (
          <button
            type="button"
            onClick={() => setCurrentIndex((prev) => (prev + 1) % activeItems.length)}
            className="ml-1.5 px-1.5 py-0.5 rounded text-[10px] font-mono text-white/60 hover:text-white hover:bg-white/10 transition-colors cursor-pointer shrink-0"
          >
            {currentIndex + 1}/{activeItems.length}
          </button>
        )}
      </div>

      <button
        type="button"
        onClick={() => handleDismiss(current.id)}
        aria-label="Dismiss announcement"
        className="w-7 h-7 rounded-md flex items-center justify-center text-white/65 hover:text-white hover:bg-white/10 transition-colors cursor-pointer shrink-0"
      >
        <X size={13} />
      </button>
    </div>
  );
};
