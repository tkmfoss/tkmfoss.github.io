import React, { useState, useEffect, useMemo } from 'react';
import { Calendar, MapPin, ArrowUpRight, Search, X, FileText, CheckCircle2, Clock } from 'lucide-react';
import { subscribeLiveEvents, subscribeLiveReports } from '../services/dataService';
import type { FosEvent, PostEventReport } from '../types';
import { PosterLightbox } from '../components/PosterLightbox';
import { EventDetailsModal } from '../components/EventDetailsModal';
import { isEventPast, formatEventDate } from '../utils/dateUtils';

export const Events: React.FC = () => {
  const [events, setEvents] = useState<FosEvent[]>([]);
  const [reports, setReports] = useState<PostEventReport[]>([]);
  const [selectedYear, setSelectedYear] = useState<string>('ALL');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeEvent, setActiveEvent] = useState<FosEvent | null>(null);
  const [activeTab, setActiveTab] = useState<'events' | 'reports'>('events');
  const [posterLightbox, setPosterLightbox] = useState<{
    url: string;
    title: string;
    date?: string;
    category?: string;
  } | null>(null);

  useEffect(() => {
    const unsubEvents = subscribeLiveEvents((liveEvents) => setEvents(liveEvents));
    const unsubReports = subscribeLiveReports((liveReports) => setReports(liveReports));

    return () => {
      unsubEvents();
      unsubReports();
    };
  }, []);

  const { years, categories } = useMemo(() => {
    const yrSet = new Set<string>();
    const catSet = new Set<string>();

    events.forEach((ev) => {
      if (ev.year) yrSet.add(ev.year.toString());
      if (ev.category) catSet.add(ev.category);
    });

    const sortedYears = ['ALL', ...Array.from(yrSet).sort((a, b) => Number(b) - Number(a))];
    const defaultCats = ['WORKSHOP', 'HACKATHON', 'COMMUNITY', 'TALK'];
    defaultCats.forEach((c) => catSet.add(c));
    const sortedCats = ['ALL', ...Array.from(catSet)];

    return { years: sortedYears, categories: sortedCats };
  }, [events]);

  const filteredEvents = useMemo(() => {
    return events.filter((ev) => {
      const matchesYear = selectedYear === 'ALL' || ev.year.toString() === selectedYear;
      const matchesCategory = selectedCategory === 'ALL' || ev.category === selectedCategory;
      const matchesSearch =
        searchQuery === '' ||
        ev.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        ev.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (ev.highlights &&
          ev.highlights.some((h) => h.toLowerCase().includes(searchQuery.toLowerCase())));

      return matchesYear && matchesCategory && matchesSearch;
    });
  }, [events, selectedYear, selectedCategory, searchQuery]);

  const upcomingEvents = useMemo(
    () => filteredEvents.filter((ev) => !isEventPast(ev.date, ev.status)),
    [filteredEvents]
  );

  const pastEvents = useMemo(
    () => filteredEvents.filter((ev) => isEventPast(ev.date, ev.status)),
    [filteredEvents]
  );

  const eventReport = useMemo(() => {
    if (!activeEvent) return null;
    return (
      reports.find(
        (r) =>
          r.eventId === activeEvent.id ||
          r.title.toLowerCase() === activeEvent.title.toLowerCase()
      ) || null
    );
  }, [activeEvent, reports]);

  const renderEventCard = (event: FosEvent, isPast: boolean) => (
    <div
      key={event.id}
      onClick={() => setActiveEvent(event)}
      className="giga-card flex flex-col justify-between overflow-hidden cursor-pointer group"
    >
      {/* Uncropped 1:1 Poster Frame */}
      <div
        onClick={(e) => {
          e.stopPropagation();
          setActiveEvent(event);
        }}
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
          <span className="px-2 py-0.5 rounded bg-black/85 border border-white/15 text-[#00ff66]">
            {event.category}
          </span>
          {event.registrationOpen && event.registrationUrl && (
            <span className="px-2 py-0.5 rounded bg-[#00ff66] text-black font-bold animate-pulse">
              {isPast ? 'SPOT REG' : 'REG OPEN'}
            </span>
          )}
        </div>

        <div className="absolute top-3 right-3 px-2 py-0.5 rounded bg-black/85 border border-white/15 font-mono text-[10px] text-white pointer-events-none">
          {event.year}
        </div>
      </div>

      {/* Body */}
      <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs text-neutral-400 font-mono">
            <div className="flex items-center gap-1.5">
              <Calendar size={12} className={isPast ? 'text-neutral-400' : 'text-[#00f0ff]'} />
              <span className={isPast ? 'text-neutral-300' : 'text-white font-bold'}>
                {formatEventDate(event.date)}
              </span>
            </div>
            {event.time && (
              <div className="flex items-center gap-1 text-[11px]">
                <Clock size={11} className="text-neutral-500" />
                <span>{event.time}</span>
              </div>
            )}
          </div>

          <h3 className="text-lg font-semibold text-white group-hover:text-[#00ff66] transition-colors leading-snug">
            {event.title}
          </h3>

          <p className="text-xs sm:text-sm text-neutral-400 line-clamp-3 leading-relaxed">
            {event.description}
          </p>
        </div>

        <div className="space-y-3 pt-3.5 border-t border-white/[0.08]">
          {event.highlights && event.highlights.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {event.highlights.slice(0, 2).map((h, i) => (
                <span
                  key={i}
                  className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#17181d] border border-[#27272a] text-neutral-300"
                >
                  #{h}
                </span>
              ))}
            </div>
          )}

          <div className="flex items-center justify-between text-xs text-neutral-400 font-mono">
            <span className="flex items-center gap-1.5 text-[11px] truncate max-w-[150px]">
              <MapPin size={12} className="text-neutral-500 shrink-0" />
              <span className="truncate">{event.location?.split(',')[0]}</span>
            </span>

            <div className="flex items-center gap-2 shrink-0">
              {event.registrationOpen && event.registrationUrl ? (
                <a
                  href={event.registrationUrl}
                  target="_blank"
                  rel="noreferrer"
                  onClick={(e) => e.stopPropagation()}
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

              <span className="text-[#00ff66] font-bold text-[11px] flex items-center gap-1">
                <span>VIEW</span>
                <ArrowUpRight size={12} />
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="bg-[#090a0d] text-[#e4e4e7] pb-20">
      {/* Page Header */}
      <section className="giga-subhero-backdrop relative pt-28 sm:pt-36 pb-12 sm:pb-14">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-14 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="giga-eyebrow">
              <span>DISPATCH ARCHIVE • TKMCE FOSS CELL</span>
            </div>

            <div className="flex items-center gap-1.5 font-mono text-xs">
              <button
                type="button"
                onClick={() => setActiveTab('events')}
                className={`px-3.5 py-2 rounded-lg border transition-colors cursor-pointer ${
                  activeTab === 'events'
                    ? 'bg-[#00ff66] text-black border-[#00ff66] font-bold'
                    : 'bg-[#15161b] text-neutral-300 border-[#27272a] hover:border-neutral-400'
                }`}
              >
                DISPATCHES ({events.length})
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('reports')}
                className={`px-3.5 py-2 rounded-lg border transition-colors cursor-pointer ${
                  activeTab === 'reports'
                    ? 'bg-[#00f0ff] text-black border-[#00f0ff] font-bold'
                    : 'bg-[#15161b] text-neutral-300 border-[#27272a] hover:border-neutral-400'
                }`}
              >
                POST-EVENT REPORTS ({reports.length})
              </button>
            </div>
          </div>

          <h1 className="giga-pixel text-4xl sm:text-5xl lg:text-6xl text-white leading-[1.06]">
            {activeTab === 'events' ? 'Events & Workshops.' : 'Post-Event Reports.'}
          </h1>

          <p className="text-sm sm:text-base lg:text-lg text-neutral-300 max-w-2xl leading-relaxed">
            {activeTab === 'events'
              ? 'From hands-on Linux installation festivals to FOSSSoC (Season of Commits) coding sprints, we host regular open-source events built for genuine engineering competence.'
              : 'Detailed event recaps, attendee metrics, key outcomes, photo archives, and public documentation from our executed workshops and hackathons.'}
          </p>
        </div>
        <div className="giga-hairline mt-12" />
      </section>

      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-14 space-y-12 pt-10">
        {activeTab === 'events' ? (
          <>
            {/* Search & Filters Well */}
            <div className="giga-well p-4 sm:p-5 space-y-4">
              <div className="flex flex-col lg:flex-row gap-4 items-stretch lg:items-center justify-between">
                <div className="relative flex-1">
                  <Search
                    size={15}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-500"
                  />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search by title, topic, or keyword..."
                    className="w-full h-10 rounded-lg bg-black/60 border border-[#2b2c31] focus:border-[#00ff66] pl-10 pr-9 text-sm text-white placeholder:text-neutral-500 outline-none transition-colors"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      aria-label="Clear search"
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-white cursor-pointer"
                    >
                      <X size={14} />
                    </button>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-3 font-mono text-xs">
                  <div className="flex flex-wrap items-center gap-1">
                    <span className="text-neutral-500 mr-1 text-[11px]">YEAR:</span>
                    {years.map((yr) => (
                      <button
                        key={yr}
                        type="button"
                        onClick={() => setSelectedYear(yr)}
                        className={`px-2.5 py-1.5 rounded-md border text-[11px] font-bold transition-colors cursor-pointer ${
                          selectedYear === yr
                            ? 'bg-[#00ff66] text-black border-[#00ff66]'
                            : 'bg-[#15161b] text-neutral-300 border-[#27272a] hover:border-neutral-400'
                        }`}
                      >
                        {yr}
                      </button>
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center gap-1">
                    <span className="text-neutral-500 mr-1 text-[11px]">TAG:</span>
                    {categories.map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setSelectedCategory(cat)}
                        className={`px-2.5 py-1.5 rounded-md border text-[11px] font-bold transition-colors cursor-pointer ${
                          selectedCategory === cat
                            ? 'bg-[#00f0ff] text-black border-[#00f0ff]'
                            : 'bg-[#15161b] text-neutral-300 border-[#27272a] hover:border-neutral-400'
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-neutral-400 pt-3 border-t border-white/[0.08]">
                <span>FOUND: {filteredEvents.length} DISPATCH ENTRIES</span>
                <span>
                  FILTERS: YR={selectedYear} • TAG={selectedCategory}
                </span>
              </div>
            </div>

            {/* Upcoming & Past Sections */}
            <div className="space-y-14">
              <div className="space-y-5">
                <div className="flex items-center justify-between border-b border-white/[0.1] pb-3">
                  <h2 className="font-mono text-xs sm:text-sm uppercase tracking-wider text-white">
                    Upcoming Events &amp; Workshops
                  </h2>
                  <span className="font-mono text-xs text-[#00ff66]">
                    {upcomingEvents.length} SCHEDULED
                  </span>
                </div>

                {upcomingEvents.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {upcomingEvents.map((event) => renderEventCard(event, false))}
                  </div>
                ) : (
                  <div className="giga-well p-8 sm:p-10 text-center space-y-2.5">
                    <Calendar size={20} className="mx-auto text-neutral-500" />
                    <div className="font-mono text-xs text-white uppercase">
                      No upcoming events scheduled
                    </div>
                    <p className="text-sm text-neutral-400 max-w-md mx-auto">
                      Check back soon for announcements on our next Linux clinics, workshops, and
                      hackathons.
                    </p>
                  </div>
                )}
              </div>

              <div className="space-y-5">
                <div className="flex items-center justify-between border-b border-white/[0.1] pb-3">
                  <div className="flex items-center gap-2.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-neutral-500" />
                    <h2 className="font-mono text-xs sm:text-sm uppercase tracking-wider text-white">
                      Past Events &amp; Archive
                    </h2>
                  </div>
                  <span className="font-mono text-xs text-neutral-400">
                    {pastEvents.length} COMPLETED
                  </span>
                </div>

                {pastEvents.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {pastEvents.map((event) => renderEventCard(event, true))}
                  </div>
                ) : (
                  <div className="giga-well p-8 text-center text-sm text-neutral-400">
                    No past events match the active search or category filters.
                  </div>
                )}
              </div>
            </div>

            {filteredEvents.length === 0 && (
              <div className="giga-well p-10 text-center space-y-3">
                <div className="font-mono text-sm text-white">NO EVENT MATCHES FOUND</div>
                <p className="text-sm text-neutral-400">
                  Try adjusting your search criteria or resetting filters.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedYear('ALL');
                    setSelectedCategory('ALL');
                    setSearchQuery('');
                  }}
                  className="giga-key px-5 py-2.5 mt-1"
                >
                  RESET ALL FILTERS
                </button>
              </div>
            )}
          </>
        ) : (
          /* Post-Event Reports Tab */
          <div>
            {reports.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {reports.map((report) => (
                  <div key={report.id} className="giga-card p-6 space-y-5">
                    <div className="flex items-center justify-between border-b border-white/[0.08] pb-3 font-mono text-xs">
                      <span className="text-[#00f0ff]">
                        <span>REPORT FILE</span>
                      </span>
                      <span className="text-neutral-400">{report.eventDate}</span>
                    </div>

                    <h3 className="text-xl font-semibold text-white">{report.title}</h3>

                    {report.coverImage && (
                      <div className="aspect-video rounded-lg bg-black border border-[#27272a] overflow-hidden">
                        <img
                          src={report.coverImage}
                          alt={report.title}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}

                    <p className="text-sm text-neutral-300 leading-relaxed">{report.summary}</p>

                    <div className="grid grid-cols-2 gap-4 py-3 border-y border-white/[0.08] font-mono text-xs">
                      <div>
                        <div className="text-neutral-500 text-[10px]">ATTENDEES</div>
                        <div className="text-[#00ff66] font-bold text-lg mt-0.5 tabular-nums">
                          {report.attendeeCount}+
                        </div>
                      </div>
                      {report.speaker && (
                        <div>
                          <div className="text-neutral-500 text-[10px]">SPEAKER / LEAD</div>
                          <div className="text-white truncate mt-1">{report.speaker}</div>
                        </div>
                      )}
                    </div>

                    {report.outcomes && report.outcomes.length > 0 && (
                      <div className="space-y-2 text-xs">
                        <div className="font-mono text-neutral-400 uppercase">
                          Outcomes &amp; Impact
                        </div>
                        {report.outcomes.map((item, idx) => (
                          <div
                            key={idx}
                            className="flex items-start gap-2 text-neutral-300 leading-relaxed"
                          >
                            <CheckCircle2
                              size={13}
                              className="text-[#00ff66] shrink-0 mt-0.5"
                            />
                            <span>{item}</span>
                          </div>
                        ))}
                      </div>
                    )}

                    <div className="flex flex-wrap gap-2.5 pt-2">
                      {report.driveFolderUrl && (
                        <a
                          href={report.driveFolderUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="giga-key px-4 py-2 text-[#00f0ff]"
                        >
                          <FileText size={13} />
                          <span>PHOTO GALLERY</span>
                          <ArrowUpRight size={12} />
                        </a>
                      )}
                      {report.reportDocUrl && (
                        <a
                          href={report.reportDocUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="giga-okey px-4 py-2"
                        >
                          <FileText size={13} />
                          <span>OFFICIAL DOC</span>
                          <ArrowUpRight size={12} />
                        </a>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="giga-well p-12 text-center space-y-2.5">
                <div className="font-mono text-sm text-white">NO REPORTS SUBMITTED YET</div>
                <p className="text-sm text-neutral-400 max-w-md mx-auto">
                  Post-event reports and documentation are compiled after workshop completion.
                </p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Shared Event Details Modal */}
      <EventDetailsModal
        event={activeEvent}
        report={eventReport}
        onClose={() => setActiveEvent(null)}
        onExpandPoster={setPosterLightbox}
      />

      {/* Full-Size Poster Lightbox */}
      {posterLightbox && (
        <PosterLightbox
          imageUrl={posterLightbox.url}
          title={posterLightbox.title}
          date={posterLightbox.date}
          category={posterLightbox.category}
          onClose={() => setPosterLightbox(null)}
        />
      )}
    </div>
  );
};
