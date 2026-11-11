import React, { useEffect } from 'react';
import { Calendar, Clock, MapPin, Users, ArrowUpRight, Maximize2, FileText, X } from 'lucide-react';
import type { FosEvent, PostEventReport } from '../types';
import { isEventPast, formatEventDate } from '../utils/dateUtils';

interface EventDetailsModalProps {
  event: FosEvent | null;
  report?: PostEventReport | null;
  onClose: () => void;
  onExpandPoster: (poster: { url: string; title: string; date?: string; category?: string }) => void;
}

/**
 * Shared recessed-glass event dispatch detail modal used across Home and Events pages.
 */
export const EventDetailsModal: React.FC<EventDetailsModalProps> = ({
  event,
  report,
  onClose,
  onExpandPoster,
}) => {
  useEffect(() => {
    if (!event) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [event, onClose]);

  if (!event) return null;

  const isPast = isEventPast(event.date, event.status);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md animate-fadeIn"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl rounded-xl border border-white/15 bg-[#0c0d10]/95 shadow-[0_24px_64px_rgba(0,0,0,0.8)] p-5 sm:p-7 space-y-5 max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Metadata Header */}
        <div className="flex items-center justify-between border-b border-white/10 pb-3.5 text-xs font-mono">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[#00ff66] font-medium uppercase">
              {event.category} // {event.year}
            </span>
            {isPast ? (
              <>
                <span className="px-2 py-0.5 rounded-md bg-white/[0.06] border border-white/10 text-[#e4e4e7]/60 text-[10px]">
                  CONCLUDED
                </span>
                {event.registrationOpen && event.registrationUrl && (
                  <span className="px-2 py-0.5 rounded-md bg-[#00ff66] text-black font-bold text-[10px] animate-pulse">
                    SPOT REG OPEN
                  </span>
                )}
              </>
            ) : event.registrationOpen ? (
              <span className="px-2 py-0.5 rounded-md bg-[#00ff66]/15 border border-[#00ff66]/40 text-[#00ff66] font-medium text-[10px]">
                REGISTRATION ACTIVE
              </span>
            ) : (
              <span className="px-2 py-0.5 rounded-md bg-white/[0.06] border border-white/10 text-[#e4e4e7]/60 text-[10px]">
                REG CLOSED
              </span>
            )}
          </div>
          <button
            onClick={onClose}
            aria-label="Close dispatch"
            className="p-1.5 rounded-lg text-[#e8edef]/60 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X size={16} />
          </button>
        </div>

        {/* Title & Schedule */}
        <div className="space-y-4">
          <h2 className="text-xl sm:text-2xl lg:text-3xl font-semibold text-white tracking-tight leading-snug">
            {event.title}
          </h2>

          <div className="flex flex-wrap gap-4 text-xs text-[#e4e4e7]/75 font-mono">
            <div className="flex items-center gap-1.5">
              <Calendar size={14} className="text-[#00f0ff]" />
              <span>{formatEventDate(event.date)}</span>
            </div>
            {event.time && (
              <div className="flex items-center gap-1.5">
                <Clock size={14} className="text-[#e4e4e7]/55" />
                <span>{event.time}</span>
              </div>
            )}
            {event.location && (
              <div className="flex items-center gap-1.5">
                <MapPin size={14} className="text-[#f59e0b]" />
                <span className="truncate">{event.location}</span>
              </div>
            )}
            {event.maxSeats && (
              <div className="flex items-center gap-1.5">
                <Users size={14} className="text-[#e4e4e7]/55" />
                <span>CAPACITY: {event.maxSeats}</span>
              </div>
            )}
          </div>

          {/* Clickable Poster Preview */}
          {event.coverImage && (
            <div className="space-y-2">
              <div
                onClick={() =>
                  onExpandPoster({
                    url: event.coverImage,
                    title: event.title,
                    date: event.date,
                    category: event.category,
                  })
                }
                className="giga-well overflow-hidden flex items-center justify-center p-2.5 relative group/modalPoster cursor-pointer"
                title="Click to view full size original poster"
              >
                <img
                  src={event.coverImage}
                  alt={event.title}
                  className="max-h-[440px] w-auto max-w-full object-contain mx-auto rounded-lg"
                  onError={(e) => {
                    (e.target as HTMLElement).style.display = 'none';
                  }}
                />
                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover/modalPoster:opacity-100 transition-opacity flex items-center justify-center pointer-events-none">
                  <span className="giga-key px-3 py-1.5 text-[11px]">
                    <Maximize2 size={13} /> VIEW FULL POSTER
                  </span>
                </div>
              </div>
              <div className="flex items-center justify-between text-[11px] font-mono text-[#e8edef]/50 px-1">
                <span>Click poster to inspect full resolution</span>
                <button
                  onClick={() =>
                    onExpandPoster({
                      url: event.coverImage,
                      title: event.title,
                      date: event.date,
                      category: event.category,
                    })
                  }
                  className="text-[#00ff66] hover:text-white flex items-center gap-1 cursor-pointer transition-colors"
                >
                  <Maximize2 size={11} />
                  <span>FULL SIZE</span>
                </button>
              </div>
            </div>
          )}

          {/* Registration Callout */}
          {isPast && event.registrationOpen && event.registrationUrl ? (
            <div className="p-3.5 rounded-xl bg-[#102416] border border-[#00ff66]/45 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div>
                <div className="text-[#00ff66] font-mono font-medium text-xs">
                  <span>SPOT REGISTRATION OPEN</span>
                </div>
                <div className="text-[#e4e4e7]/75 text-xs mt-0.5">
                  {event.contactPerson
                    ? `Contact: ${event.contactPerson}`
                    : 'Spot registration is currently open for walk-in participants.'}
                </div>
              </div>
              <a
                href={event.registrationUrl}
                target="_blank"
                rel="noreferrer"
                className="giga-okey px-4 py-2.5 shrink-0"
              >
                <span>SPOT REGISTER</span>
                <ArrowUpRight size={14} />
              </a>
            </div>
          ) : !isPast && event.registrationOpen && event.registrationUrl ? (
            <div className="p-3.5 rounded-xl bg-[#102416] border border-[#00ff66]/45 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div>
                <div className="text-[#00ff66] font-mono font-medium text-xs">
                  <span>REGISTRATION OPEN</span>
                </div>
                <div className="text-[#e8edef]/75 text-xs mt-0.5">
                  {event.contactPerson
                    ? `Contact: ${event.contactPerson}`
                    : 'Reserve your slot before capacity fills up.'}
                </div>
              </div>
              <a
                href={event.registrationUrl}
                target="_blank"
                rel="noreferrer"
                className="giga-okey px-4 py-2.5 shrink-0"
              >
                <span>REGISTER NOW</span>
                <ArrowUpRight size={14} />
              </a>
            </div>
          ) : isPast ? (
            <div className="p-3.5 rounded-xl bg-white/[0.03] border border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div>
                <div className="text-[#e8edef]/65 font-mono text-xs uppercase">Registration concluded</div>
                <div className="text-[#e8edef]/45 text-xs mt-0.5">
                  Held on {formatEventDate(event.date)}. Admissions for this session are closed.
                </div>
              </div>
              <span className="px-3 py-1.5 rounded-lg bg-white/[0.04] border border-white/10 text-[#e8edef]/45 font-mono text-[11px] shrink-0">
                CLOSED
              </span>
            </div>
          ) : null}

          {/* Description */}
          <div className="space-y-2 pt-2 border-t border-white/10">
            <h4 className="font-mono text-[11px] text-[#e8edef]/55 uppercase tracking-wider">
              Overview &amp; Syllabus
            </h4>
            <p className="text-sm text-[#e8edef]/80 leading-relaxed whitespace-pre-line">
              {event.description}
            </p>
          </div>

          {/* Highlights */}
          {event.highlights && event.highlights.length > 0 && (
            <div className="space-y-2 pt-2 border-t border-white/10">
              <h4 className="font-mono text-[11px] text-[#e8edef]/55 uppercase tracking-wider">
                Modules &amp; Highlights
              </h4>
              <div className="flex flex-wrap gap-1.5">
                {event.highlights.map((h, i) => (
                  <span
                    key={i}
                    className="text-xs px-2.5 py-1 rounded-md bg-white/[0.05] border border-white/10 text-[#e8edef]/80 font-mono"
                  >
                    #{h}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Linked Post-Event Report */}
          {report && (
            <div className="p-4 rounded-xl bg-[#09212b]/45 border border-[#00f0ff]/35 space-y-2">
              <div className="text-[#00f0ff] font-mono text-xs flex items-center gap-1.5">
                <FileText size={13} />
                <span>POST-EVENT REPORT ATTACHED</span>
              </div>
              <p className="text-xs text-[#e4e4e7]/75 leading-relaxed">{report.summary}</p>
              {report.driveFolderUrl && (
                <a
                  href={report.driveFolderUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-mono text-[#00f0ff] hover:text-[#00ff66] transition-colors"
                >
                  <span>View Photo Archive</span>
                  <ArrowUpRight size={12} />
                </a>
              )}
            </div>
          )}
        </div>

        <div className="pt-3 border-t border-white/10 flex justify-end">
          <button onClick={onClose} className="giga-key px-5 py-2.5">
            CLOSE DISPATCH
          </button>
        </div>
      </div>
    </div>
  );
};

