import React, { useState } from 'react';
import { Mail, MapPin, ArrowUpRight, Send, CheckCircle2 } from 'lucide-react';
import { GithubIcon, DiscordIcon, InstagramIcon, LinkedinIcon } from '../components/Icons';

export const Community: React.FC = () => {
  const [sent, setSent] = useState(false);
  const [form, setForm] = useState({ name: '', department: '', email: '', message: '' });

  const channels = [
    {
      name: 'Discord Community Server',
      desc: 'Active chat, dev discussions, live voice rooms, and event voice stages.',
      link: 'https://discord.gg/uXrWyWqvWx',
      badge: 'REALTIME CHAT',
      icon: DiscordIcon,
      accent: '#00f0ff',
    },
    {
      name: 'GitHub Organization',
      desc: 'Explore repositories, fork code, submit PRs, and review peer commits.',
      link: 'https://github.com/tkmfoss',
      badge: 'CODE HOSTING',
      icon: GithubIcon,
      accent: '#00ff66',
    },
    {
      name: 'Instagram Dispatch',
      desc: 'Visual announcements, event teasers, and community highlights.',
      link: 'https://instagram.com/tkmcefosscell',
      badge: 'UPDATES',
      icon: InstagramIcon,
      accent: '#ff5599',
    },
    {
      name: 'LinkedIn Network',
      desc: 'Alumni connections, industry talks, and open-source career updates.',
      link: 'https://www.linkedin.com/company/foss-tkmce',
      badge: 'CAREERS',
      icon: LinkedinIcon,
      accent: '#00a0dc',
    },
  ];

  const faqs = [
    {
      q: 'Do I need to be a Computer Science student to join?',
      a: 'Absolutely not. FOSS Cell is open to all engineering departments: Mechanical, Civil, Electrical, Electronics, Chemical, Architecture, and Computer Science. Software freedom affects all human disciplines.',
    },
    {
      q: 'I am a beginner and do not use Linux yet. Can I still participate?',
      a: 'Yes! We host dedicated dual-boot clinics and introductory Linux terminal sessions at the start of every academic year to help everyone get set up comfortably.',
    },
    {
      q: 'Are there membership fees or paid certifications?',
      a: 'Zero. FOSS Cell is 100% free software in spirit and practice. All workshops, code reviews, and mentorship sessions are community-driven and free of charge.',
    },
    {
      q: 'Where do we meet on campus?',
      a: 'We hold offline workshops, coding sprints, and hackathons primarily at the APJ Abdul Kalam Computer Centre and Department Seminar Halls at TKMCE.',
    },
  ];

  const [openFaqs, setOpenFaqs] = useState<boolean[]>(() => faqs.map(() => false));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (form.name && form.email) {
      setSent(true);
    }
  };

  return (
    <div className="bg-[#090a0d] text-[#e4e4e7] pb-20">
      {/* Header */}
      <section className="giga-subhero-backdrop relative pt-28 sm:pt-36 pb-12 sm:pb-14">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-14 space-y-5">
          <div className="giga-eyebrow">
            <span>CONNECT &amp; CONTRIBUTE • TKM COLLEGE OF ENGINEERING</span>
          </div>

          <h1 className="giga-pixel text-4xl sm:text-5xl lg:text-6xl text-white leading-[1.06]">
            Join the FOSS Community.
          </h1>

          <p className="text-sm sm:text-base lg:text-lg text-neutral-300 max-w-2xl leading-relaxed">
            No sign-up barriers, no proprietary gates. Step into our communication channels, attend
            weekly hack meets, and write code that belongs to everyone.
          </p>
        </div>
        <div className="giga-hairline mt-12" />
      </section>

      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-14 space-y-16 pt-10">
        {/* Channel Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {channels.map((chan, idx) => {
            const Icon = chan.icon;
            return (
              <a
                key={idx}
                href={chan.link}
                target="_blank"
                rel="noreferrer"
                className="giga-card p-5 sm:p-6 flex flex-col justify-between space-y-4 group cursor-pointer"
              >
                <div>
                  <div className="flex items-center justify-between pb-3 border-b border-white/[0.08]">
                    <span className="flex items-center gap-2.5 text-white font-semibold min-w-0">
                      <Icon size={17} style={{ color: chan.accent }} className="shrink-0" />
                      <span className="text-sm sm:text-base truncate">{chan.name}</span>
                    </span>
                    <span
                      className="px-2 py-0.5 rounded bg-[#17181c] border border-[#27272a] font-mono text-[10px] shrink-0 ml-2"
                      style={{ color: chan.accent }}
                    >
                      {chan.badge}
                    </span>
                  </div>

                  <p className="mt-3 text-sm text-neutral-300 leading-relaxed line-clamp-2">
                    {chan.desc}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-white/[0.08] font-mono text-xs text-neutral-400 gap-2">
                  <span className="text-[11px] truncate min-w-0">{chan.link}</span>
                  <span className="text-[#00ff66] group-hover:underline flex items-center gap-1 shrink-0 font-bold">
                    <span>ENTER</span>
                    <ArrowUpRight size={13} />
                  </span>
                </div>
              </a>
            );
          })}
        </div>

        {/* Campus Location & Contact Form */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-start">
          <div className="lg:col-span-5">
            <div className="giga-card p-6 space-y-5">
              <div className="giga-eyebrow">
                <span>PHYSICAL LOCATION</span>
              </div>

              <div className="space-y-4 text-sm text-neutral-300">
                <div className="flex items-start gap-3">
                  <MapPin size={17} className="text-[#00ff66] shrink-0 mt-0.5" />
                  <div>
                    <div className="text-white font-semibold">TKM College of Engineering</div>
                    <div className="text-neutral-400 text-xs mt-0.5">
                      Karicode, Kollam - 691005, Kerala, India
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-3 pt-4 border-t border-white/[0.08]">
                  <Mail size={17} className="text-[#00f0ff] shrink-0 mt-0.5" />
                  <div>
                    <div className="text-white font-semibold">Direct Email</div>
                    <a
                      href="mailto:fosscelltkmce@gmail.com"
                      className="text-neutral-400 hover:text-[#00ff66] underline underline-offset-4 text-xs mt-0.5 inline-block transition-colors"
                    >
                      fosscelltkmce@gmail.com
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Direct Message Form */}
          <div className="lg:col-span-7">
            <div className="giga-well p-6 sm:p-8 space-y-5">
              <div className="flex items-center justify-between border-b border-white/[0.08] pb-3.5 font-mono text-xs text-neutral-400">
                <span className="text-white font-bold">
                  <span>SEND DISPATCH PACKET</span>
                </span>
                <span className="text-[10px]">DIRECT_TRANSMISSION</span>
              </div>

              {sent ? (
                <div className="p-5 rounded-xl bg-[#112417] border border-[#00ff66] text-[#00ff66] space-y-3 text-sm">
                  <div className="flex items-center gap-2 font-mono font-bold">
                    <CheckCircle2 size={18} className="shrink-0" />
                    <span>PACKET TRANSMITTED SUCCESSFULLY</span>
                  </div>
                  <p className="text-neutral-300 text-xs leading-relaxed">
                    Thank you, {form.name}. A representative from FOSS Cell TKMCE will respond via{' '}
                    {form.email}.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSent(false);
                      setForm({ name: '', department: '', email: '', message: '' });
                    }}
                    className="giga-key px-4 py-2 mt-1"
                  >
                    SEND ANOTHER PACKET
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="font-mono text-[11px] text-neutral-400 uppercase">
                        Your Name
                      </label>
                      <input
                        type="text"
                        required
                        value={form.name}
                        onChange={(e) => setForm({ ...form, name: e.target.value })}
                        placeholder="Ada Lovelace"
                        className="w-full h-10 rounded-lg bg-black/70 border border-[#3f3f46] focus:border-[#00ff66] px-3.5 text-sm text-white placeholder:text-neutral-600 outline-none transition-colors"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="font-mono text-[11px] text-neutral-400 uppercase">
                        Email Address
                      </label>
                      <input
                        type="email"
                        required
                        value={form.email}
                        onChange={(e) => setForm({ ...form, email: e.target.value })}
                        placeholder="ada@tkmce.ac.in"
                        className="w-full h-10 rounded-lg bg-black/70 border border-[#3f3f46] focus:border-[#00ff66] px-3.5 text-sm text-white placeholder:text-neutral-600 outline-none transition-colors"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="font-mono text-[11px] text-neutral-400 uppercase">
                      Branch &amp; Year (Optional)
                    </label>
                    <input
                      type="text"
                      value={form.department}
                      onChange={(e) => setForm({ ...form, department: e.target.value })}
                      placeholder="CSE / S4 or ME / S2"
                      className="w-full h-10 rounded-lg bg-black/70 border border-[#3f3f46] focus:border-[#00ff66] px-3.5 text-sm text-white placeholder:text-neutral-600 outline-none transition-colors"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="font-mono text-[11px] text-neutral-400 uppercase">
                      Inquiry or Message
                    </label>
                    <textarea
                      rows={4}
                      required
                      value={form.message}
                      onChange={(e) => setForm({ ...form, message: e.target.value })}
                      placeholder="Tell us what you'd like to build, learn, or propose..."
                      className="w-full rounded-lg bg-black/70 border border-[#3f3f46] focus:border-[#00ff66] p-3.5 text-sm text-white placeholder:text-neutral-600 outline-none transition-colors"
                    />
                  </div>

                  <button type="submit" className="giga-okey w-full h-11">
                    <Send size={13} />
                    <span>TRANSMIT DISPATCH PACKET</span>
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>

        {/* FAQ Accordion */}
        <section className="space-y-6">
          <div className="flex items-center justify-between border-b border-white/[0.1] pb-3">
            <h2 className="giga-pixel text-2xl sm:text-4xl text-white">
              Frequently Asked Questions
            </h2>
            <span className="font-mono text-xs text-neutral-400">FAQ_DATABASE</span>
          </div>

          <div className="flex flex-col gap-2.5">
            {faqs.map((faq, idx) => {
              const isOpen = openFaqs[idx];
              return (
                <div key={idx} className="giga-card overflow-hidden">
                  <button
                    type="button"
                    onClick={() =>
                      setOpenFaqs((prev) => {
                        const next = [...prev];
                        next[idx] = !next[idx];
                        return next;
                      })
                    }
                    aria-expanded={isOpen}
                    aria-controls={`faq-answer-${idx}`}
                    id={`faq-question-${idx}`}
                    className="w-full flex items-start justify-between gap-3 px-4 sm:px-5 py-4 text-left min-h-[44px] cursor-pointer hover:bg-white/[0.03] transition-colors"
                  >
                    <span className="flex items-start gap-3 min-w-0">
                      <span className="text-[#00ff66] font-mono text-xs mt-0.5 shrink-0 font-bold">
                        [0{idx + 1}]
                      </span>
                      <span className="text-white font-semibold text-sm sm:text-base">{faq.q}</span>
                    </span>
                    <span
                      className="text-[#00ff66] font-mono text-base shrink-0 leading-none mt-0.5 transition-transform duration-200 motion-reduce:transition-none"
                      aria-hidden="true"
                    >
                      {isOpen ? '−' : '+'}
                    </span>
                  </button>

                  <div
                    id={`faq-answer-${idx}`}
                    role="region"
                    aria-labelledby={`faq-question-${idx}`}
                    className={`grid transition-all duration-250 ease-in-out motion-reduce:transition-none ${
                      isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                    }`}
                  >
                    <div className="overflow-hidden">
                      <p className="text-sm text-neutral-300 leading-relaxed px-4 sm:px-5 pb-4 pt-0.5 pl-10 sm:pl-12">
                        {faq.a}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
};
