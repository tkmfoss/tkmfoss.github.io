import React, { useState, useEffect, useMemo } from 'react';
import { Terminal, Users, CheckCircle2, Lock, History, ChevronDown, Mail } from 'lucide-react';
import { GithubIcon, LinkedinIcon } from '../components/Icons';
import { subscribeLiveExecom, getCachedExecom } from '../services/dataService';
import type { ExecomGroups } from '../services/dataService';

export const Execom: React.FC = () => {
  const [showArchive, setShowArchive] = useState(false);
  const [emailInput, setEmailInput] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const [execomData, setExecomData] = useState<ExecomGroups>(getCachedExecom());

  useEffect(() => {
    const unsub = subscribeLiveExecom((data) => setExecomData(data));
    return () => unsub();
  }, []);

  const hasCurrentTeam = execomData.current.length > 0;

  const pipelineSteps = [
    { name: 'general_assembly_charter.sh', status: 'PASS', time: '0.04s' },
    { name: 'nomination_audit_and_scrutiny', status: 'PASS', time: '0.12s' },
    {
      name: 'role_allocation_matrix.bin',
      status: hasCurrentTeam ? 'PASS' : 'RUNNING',
      time: hasCurrentTeam ? '0.08s' : 'ACTIVE',
    },
    {
      name: 'gpg_signature_verification',
      status: hasCurrentTeam ? 'PASS' : 'PENDING',
      time: hasCurrentTeam ? '0.02s' : 'QUEUED',
    },
    {
      name: 'official_announcement_dispatch',
      status: hasCurrentTeam ? 'PASS' : 'PENDING',
      time: hasCurrentTeam ? 'DONE' : 'QUEUED',
    },
  ];

  const pendingRoles = [
    { title: 'CHAIRPERSON', id: 'ROLE_01', hash: 'sha256:e3b0c44298fc1c149afbf4c8996fb924' },
    { title: 'TECHNICAL HEAD', id: 'ROLE_02', hash: 'sha256:88d4266fd4e6338d13b845fcf289579d' },
    { title: 'PROGRAM COMMITTEE HEAD', id: 'ROLE_03', hash: 'sha256:5994471abb01112afcc18159f6cc74b4' },
    { title: 'WEB & PLATFORM HEAD', id: 'ROLE_04', hash: 'sha256:ca978112ca1bbdcafac231b39a23dc4d' },
    { title: 'DESIGN & MEDIA LEAD', id: 'ROLE_05', hash: 'sha256:3f79bb7b435b05321651daefd374cd6b' },
    { title: 'OUTREACH & RELATIONS', id: 'ROLE_06', hash: 'sha256:fb8e20fc2e4c3f248c60c39bd652f3c1' },
    { title: 'DOCUMENTATION LEAD', id: 'ROLE_07', hash: 'sha256:b10a8db164e0754105b7a99be72e3fe5' },
    { title: 'FACULTY COORDINATOR', id: 'ROLE_00', hash: 'FACULTY_ADVISOR // TKMCE CSE' },
  ];

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (emailInput.trim()) setSubscribed(true);
  };

  const pastByTenure = useMemo(() => {
    const groups: Record<string, typeof execomData.past> = {};
    execomData.past.forEach((m) => {
      const tenure = m.tenure || 'Archive';
      if (!groups[tenure]) groups[tenure] = [];
      groups[tenure].push(m);
    });
    const sortedTenures = Object.keys(groups).sort((a, b) => b.localeCompare(a));
    return sortedTenures.map((tenure) => ({
      tenure,
      members: groups[tenure],
    }));
  }, [execomData.past]);

  return (
    <div className="bg-[#090a0d] text-[#e4e4e7] pb-20">
      {/* Header */}
      <section className="giga-subhero-backdrop relative pt-28 sm:pt-36 pb-12 sm:pb-14">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-14 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 font-mono text-xs">
            <div className="giga-eyebrow">
              <span className={hasCurrentTeam ? 'text-[#00ff66]' : 'text-[#f59e0b]'}>
                {hasCurrentTeam
                  ? 'TRANSMISSION: ACTIVE EXECOM ROSTER'
                  : 'TRANSMISSION: COMPILING 2026-2027'}
              </span>
            </div>
            <span className="text-neutral-400">
              STATUS: {hasCurrentTeam ? 'RATIFIED & DEPLOYED' : 'PENDING RATIFICATION'}
            </span>
          </div>

          <h1 className="giga-pixel text-4xl sm:text-5xl lg:text-6xl text-white leading-[1.06]">
            Executive Committee{' '}
            {hasCurrentTeam ? execomData.current[0]?.tenure || '2025-2026' : '2026-2027'}.
          </h1>

          <p className="text-sm sm:text-base lg:text-lg text-neutral-300 max-w-2xl leading-relaxed">
            {hasCurrentTeam
              ? 'Meet the student engineers and organizers driving open-source advocacy, technical workshops, and platform initiatives at TKM College of Engineering.'
              : 'The annual executive body transition of FOSS Cell TKMCE is undergoing constitutional review, GPG key exchange, and general body confirmation.'}
          </p>

          {!hasCurrentTeam && (
            <div className="max-w-2xl pt-2 space-y-2 font-mono">
              <div className="flex justify-between text-xs text-neutral-400">
                <span>PIPELINE PROGRESS: COMPILE_ROSTER_STAGE</span>
                <span className="text-[#00ff66] font-bold">78%</span>
              </div>
              <div className="h-2.5 w-full rounded-full bg-[#121317] border border-[#3f3f46] overflow-hidden p-0.5">
                <div className="h-full rounded-full bg-gradient-to-r from-[#00ff66] to-[#00f0ff] w-[78%]" />
              </div>
              <div className="text-[10px] text-neutral-500 text-right">
                78 / 100 BLOCKS VERIFIED
              </div>
            </div>
          )}
        </div>
        <div className="giga-hairline mt-12" />
      </section>

      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-14 space-y-14 pt-10">
        {hasCurrentTeam ? (
          <div className="space-y-6">
            <div className="flex items-center justify-between border-b border-white/[0.1] pb-3 font-mono text-xs">
              <span className="text-[#00ff66]">ACTIVE LEADERSHIP SQUAD</span>
              <span className="text-neutral-400">
                {execomData.current.length} RATIFIED OFFICERS
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              {execomData.current.map((member, idx) => (
                <div
                  key={member.id || idx}
                  className="giga-card p-5 flex flex-col justify-between space-y-4 group"
                >
                  <div className="space-y-3.5">
                    <div className="relative aspect-square rounded-lg bg-black border border-[#27272a] group-hover:border-[#00ff66]/55 overflow-hidden transition-colors">
                      {member.photo ? (
                        <img
                          src={member.photo}
                          alt={member.name}
                          className="w-full h-full object-cover grayscale contrast-125 group-hover:grayscale-0 group-hover:contrast-100 transition-all duration-300 group-hover:scale-105"
                          onError={(e) => {
                            (e.target as HTMLElement).style.display = 'none';
                          }}
                        />
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center text-neutral-500">
                          <Users size={30} />
                          <span className="font-mono text-[10px] mt-2">NO_IMAGE</span>
                        </div>
                      )}
                      <div className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded bg-black/85 border border-white/15 font-mono text-[10px] text-[#00ff66]">
                        #{String(idx + 1).padStart(2, '0')}
                      </div>
                    </div>

                    <div>
                      <h3 className="text-lg font-semibold text-white group-hover:text-[#00ff66] transition-colors">
                        {member.name}
                      </h3>
                      <div className="font-mono text-xs text-[#00ff66] mt-0.5">{member.role}</div>
                      {member.department && (
                        <div className="text-xs text-neutral-400 mt-1 truncate">
                          {member.department}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="pt-3 border-t border-white/[0.08] flex items-center justify-between">
                    <span className="font-mono text-[10px] text-neutral-500">
                      {member.tenure || 'ACTIVE'}
                    </span>
                    <div className="flex items-center gap-2">
                      {member.github && (
                        <a
                          href={
                            member.github.startsWith('http')
                              ? member.github
                              : `https://github.com/${member.github}`
                          }
                          target="_blank"
                          rel="noreferrer"
                          className="p-1 text-neutral-400 hover:text-white transition-colors"
                          title="GitHub"
                        >
                          <GithubIcon size={14} />
                        </a>
                      )}
                      {member.linkedin && (
                        <a
                          href={
                            member.linkedin.startsWith('http')
                              ? member.linkedin
                              : `https://linkedin.com/in/${member.linkedin}`
                          }
                          target="_blank"
                          rel="noreferrer"
                          className="p-1 text-neutral-400 hover:text-[#00f0ff] transition-colors"
                          title="LinkedIn"
                        >
                          <LinkedinIcon size={14} />
                        </a>
                      )}
                      {member.email && (
                        <a
                          href={`mailto:${member.email}`}
                          className="p-1 text-neutral-400 hover:text-[#f59e0b] transition-colors"
                          title="Email"
                        >
                          <Mail size={14} />
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          /* Build Pipeline Console when pending */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8">
            <div className="lg:col-span-6 space-y-6">
              <div className="giga-well p-5 sm:p-6 space-y-4">
                <div className="flex items-center justify-between border-b border-white/[0.08] pb-3 font-mono text-xs">
                  <span className="text-white flex items-center gap-2">
                    <Terminal size={14} className="text-[#00ff66]" />
                    <span>build_pipeline.yml</span>
                  </span>
                  <span className="text-[#00ff66] text-[11px]">ACTIVE</span>
                </div>

                <div className="space-y-2 font-mono text-xs">
                  {pipelineSteps.map((step, idx) => (
                    <div
                      key={idx}
                      className="p-3 rounded-lg bg-black/60 border border-[#222329] flex items-center justify-between gap-2"
                    >
                      <div className="flex items-center gap-2.5 min-w-0 flex-1">
                        <span className="text-neutral-500 shrink-0">0{idx + 1}</span>
                        <span className="text-neutral-200 truncate">{step.name}</span>
                      </div>
                      <div className="flex items-center gap-2.5 shrink-0">
                        <span className="text-[10px] text-neutral-500">{step.time}</span>
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            step.status === 'PASS'
                              ? 'bg-[#00ff66]/10 text-[#00ff66] border border-[#00ff66]/40'
                              : step.status === 'RUNNING'
                              ? 'bg-[#f59e0b]/10 text-[#f59e0b] border border-[#f59e0b]/40 animate-pulse'
                              : 'bg-neutral-800 text-neutral-500 border border-neutral-700'
                          }`}
                        >
                          {step.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Notify Protocol */}
              <div className="giga-card p-5 sm:p-6 space-y-3.5">
                <div className="font-mono text-xs text-[#00f0ff] uppercase font-bold">
                  Notify Protocol
                </div>
                <p className="text-sm text-neutral-300">
                  Receive the GPG-signed public announcement when the new roster is verified.
                </p>
                {subscribed ? (
                  <div className="p-3.5 rounded-lg bg-[#112415] border border-[#00ff66]/50 text-[#00ff66] font-mono text-xs flex items-center gap-2">
                    <CheckCircle2 size={16} />
                    <span>ACK: Email subscribed to dispatch queue.</span>
                  </div>
                ) : (
                  <form onSubmit={handleSubscribe} className="giga-beam-wrap">
                    <div className="giga-well h-12 pl-3.5 pr-1.5 flex items-center gap-2">
                      <input
                        type="email"
                        required
                        value={emailInput}
                        onChange={(e) => setEmailInput(e.target.value)}
                        placeholder="user@tkmce.ac.in"
                        className="flex-1 min-w-0 bg-transparent font-mono text-xs text-white placeholder:text-neutral-500 caret-[#00ff66] outline-none"
                      />
                      <button type="submit" className="giga-okey h-9 px-4 shrink-0">
                        SUBSCRIBE
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </div>

            <div className="lg:col-span-6 space-y-4">
              <div className="flex items-center justify-between border-b border-white/[0.1] pb-2.5 font-mono text-xs">
                <span className="text-white uppercase font-bold">Pending Role Allocations</span>
                <span className="text-[#f59e0b]">LOCKED</span>
              </div>

              <div className="space-y-2">
                {pendingRoles.map((role) => (
                  <div
                    key={role.id}
                    className="p-3.5 rounded-xl bg-[#0d0e12] border border-[#222329] flex items-center justify-between gap-3"
                  >
                    <div className="space-y-0.5 min-w-0">
                      <div className="text-white font-semibold text-xs font-mono truncate">
                        {role.title}
                      </div>
                      <div className="text-[10px] text-neutral-500 font-mono truncate">
                        {role.hash}
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#1b1509] border border-[#f59e0b]/40 font-mono text-[10px] text-[#f59e0b] shrink-0">
                      <Lock size={10} />
                      <span>LOCKED</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Historical Alumni Archive */}
        <div className="pt-8 border-t border-white/[0.1] space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="font-mono text-xs text-neutral-400 uppercase">
                Historical Data Logs
              </div>
              <h2 className="giga-pixel text-2xl sm:text-4xl text-white">
                Executive Committee Archive
              </h2>
            </div>

            <button
              type="button"
              onClick={() => setShowArchive(!showArchive)}
              className="giga-key h-11 px-5 self-start sm:self-auto"
            >
              <History size={14} className="text-[#00ff66]" />
              <span>
                {showArchive
                  ? 'HIDE ARCHIVE'
                  : `VIEW ARCHIVED ROSTER (${execomData.past.length})`}
              </span>
              <ChevronDown
                size={14}
                className={`transition-transform duration-200 ${showArchive ? 'rotate-180' : ''}`}
              />
            </button>
          </div>

          {showArchive && (
            <div className="space-y-10 pt-4 animate-fadeIn">
              {pastByTenure.map(({ tenure, members }) => (
                <div key={tenure} className="space-y-4">
                  <div className="relative flex items-center py-2">
                    <div className="flex-grow border-t border-white/[0.1]" />
                    <div className="flex-shrink mx-4 flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#14151a] border border-[#3b3d4a] text-xs font-mono">
                      <span className="text-[#00ff66] font-bold">EXECOM {tenure}</span>
                      <span className="text-neutral-500 text-[10px]">
                        ({members.length} MEMBERS)
                      </span>
                    </div>
                    <div className="flex-grow border-t border-white/[0.1]" />
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                    {members.map((member, idx) => (
                      <div
                        key={member.id || idx}
                        className="giga-card p-3.5 space-y-2.5 text-center flex flex-col items-center group"
                      >
                        <div className="w-16 h-16 rounded-xl bg-[#1f2026] border border-[#3f3f46] group-hover:border-[#00ff66] overflow-hidden transition-colors">
                          {member.photo ? (
                            <img
                              src={member.photo}
                              alt={member.name}
                              className="w-full h-full object-cover grayscale contrast-125 group-hover:grayscale-0 group-hover:contrast-100 transition-all duration-300"
                              onError={(e) => {
                                (e.target as HTMLElement).style.display = 'none';
                              }}
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-neutral-500 group-hover:text-[#00ff66]">
                              <Users size={20} />
                            </div>
                          )}
                        </div>

                        <div className="space-y-0.5 w-full">
                          <div
                            className="font-semibold text-white text-xs truncate w-full group-hover:text-[#00ff66] transition-colors"
                            title={member.name}
                          >
                            {member.name}
                          </div>
                          <div className="font-mono text-[10px] text-[#00ff66] truncate w-full">
                            {member.role}
                          </div>
                          {member.tenure && (
                            <div className="text-[9px] text-neutral-400 font-mono">
                              {member.tenure}
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
