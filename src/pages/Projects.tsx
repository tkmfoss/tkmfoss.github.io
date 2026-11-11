import React, { useState, useEffect } from 'react';
import { GitBranch, Star, GitFork, Code2, ArrowUpRight, Copy, Check, FolderGit2 } from 'lucide-react';
import { subscribeLiveProjects, getCachedProjects } from '../services/dataService';
import type { FossProject } from '../types';

export const Projects: React.FC = () => {
  const [projects, setProjects] = useState<FossProject[]>(getCachedProjects());
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    const unsub = subscribeLiveProjects((liveProjects) => setProjects(liveProjects));
    return () => unsub();
  }, []);

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="bg-[#090a0d] text-[#e4e4e7] pb-20">
      {/* Header */}
      <section className="giga-subhero-backdrop relative pt-28 sm:pt-36 pb-12 sm:pb-14">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-14 space-y-5">
          <div className="giga-eyebrow">
            <span>OPEN SOURCE ECOSYSTEM • REPOSITORIES ({projects.length})</span>
          </div>

          <h1 className="giga-pixel text-4xl sm:text-5xl lg:text-6xl text-white leading-[1.06]">
            Software &amp; Repositories.
          </h1>

          <p className="text-sm sm:text-base lg:text-lg text-neutral-300 max-w-2xl leading-relaxed">
            Explore codebases authored and maintained by TKMCE students. All projects are public,
            reproducible, and licensed under permissive or copyleft licenses.
          </p>
        </div>
        <div className="giga-hairline mt-12" />
      </section>

      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-14 space-y-14 pt-10">
        {projects.length === 0 ? (
          <div className="giga-well p-10 sm:p-14 text-center space-y-4">
            <div className="w-12 h-12 mx-auto rounded-xl bg-[#16171d] border border-[#2e2f38] flex items-center justify-center text-[#00ff66]">
              <FolderGit2 size={22} />
            </div>
            <div className="font-mono text-sm text-white uppercase">
              No public repositories cataloged yet
            </div>
            <p className="text-sm text-neutral-400 max-w-md mx-auto leading-relaxed">
              Repositories will appear here dynamically as they are verified and published through
              the Admin Portal.
            </p>
            <a
              href="https://github.com/tkmfoss"
              target="_blank"
              rel="noreferrer"
              className="giga-okey px-5 py-2.5 mt-2"
            >
              <span>EXPLORE TKMFOSS ON GITHUB</span>
              <ArrowUpRight size={14} />
            </a>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {projects.map((project) => {
              const cloneCmd = `git clone ${project.url}.git`;
              return (
                <div
                  key={project.id}
                  className="giga-card p-6 flex flex-col justify-between space-y-5"
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between pb-3 border-b border-white/[0.08] font-mono text-xs">
                      <span className="text-[#00ff66] font-bold flex items-center gap-2 truncate pr-2">
                        <GitBranch size={14} className="shrink-0" />
                        <span className="truncate">{project.repoName}</span>
                      </span>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <span className="px-2 py-0.5 rounded bg-[#17181c] border border-[#27272a] text-[10px] text-neutral-300">
                          {project.license}
                        </span>
                        <span className="px-2 py-0.5 rounded bg-[#122416] border border-[#00ff66]/40 text-[10px] text-[#00ff66]">
                          {project.status}
                        </span>
                      </div>
                    </div>

                    <div>
                      <h3 className="text-xl font-semibold text-white">{project.name}</h3>
                      <p className="mt-2 text-sm text-neutral-300 leading-relaxed">
                        {project.description}
                      </p>
                    </div>

                    {project.tags && project.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {project.tags.map((t, idx) => (
                          <span
                            key={idx}
                            className="text-[11px] font-mono px-2 py-0.5 rounded bg-[#18191e] border border-[#27272a] text-neutral-300"
                          >
                            #{t}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* CLI Clone Well & Meta */}
                  <div className="space-y-3.5 pt-3 border-t border-white/[0.08]">
                    <div className="giga-well px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs">
                      <span className="truncate font-mono text-[11px] text-[#00f0ff] min-w-0">
                        {cloneCmd}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleCopy(project.id, cloneCmd)}
                        aria-label="Copy clone command"
                        className="p-1 text-neutral-400 hover:text-white transition-colors shrink-0 cursor-pointer"
                      >
                        {copiedId === project.id ? (
                          <Check size={14} className="text-[#00ff66]" />
                        ) : (
                          <Copy size={14} />
                        )}
                      </button>
                    </div>

                    <div className="flex items-center justify-between text-xs font-mono text-neutral-400">
                      <div className="flex items-center gap-4">
                        <span className="flex items-center gap-1.5 text-white font-bold">
                          <Code2 size={12} className="text-[#00ff66]" />
                          <span>{project.language}</span>
                        </span>
                        <span className="flex items-center gap-1">
                          <Star size={12} className="text-[#f59e0b]" />
                          <span>{project.stars}</span>
                        </span>
                        <span className="flex items-center gap-1">
                          <GitFork size={12} className="text-neutral-400" />
                          <span>{project.forks}</span>
                        </span>
                      </div>

                      <a
                        href={project.url}
                        target="_blank"
                        rel="noreferrer"
                        className="text-[#00ff66] hover:underline flex items-center gap-1 font-bold"
                      >
                        <span>GITHUB</span>
                        <ArrowUpRight size={12} />
                      </a>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Contribution Guide */}
        <div className="giga-card p-6 sm:p-10 space-y-6">
          <div className="space-y-2">
            <div className="giga-eyebrow">
              <span>WORKFLOW STANDARD</span>
            </div>
            <h2 className="giga-pixel text-2xl sm:text-4xl text-white">
              How to Contribute to TKM FOSS
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-2">
            {[
              {
                step: '01',
                title: 'Fork Repository',
                desc: 'Fork the project to your personal GitHub namespace and clone locally.',
              },
              {
                step: '02',
                title: 'Branch & Code',
                desc: 'Create a feature branch: git checkout -b feat/your-feature.',
              },
              {
                step: '03',
                title: 'Sign-off Commits',
                desc: 'Sign commits with git commit -s adhering to the Developer Certificate of Origin.',
              },
              {
                step: '04',
                title: 'Submit Pull Request',
                desc: 'Submit a clean PR for collaborative peer review by student maintainers.',
              },
            ].map((item) => (
              <div key={item.step} className="giga-well p-5 space-y-2">
                <div className="font-mono text-xs text-[#00ff66] font-bold">STEP {item.step}</div>
                <div className="text-sm font-semibold text-white">{item.title}</div>
                <p className="text-xs text-neutral-400 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
