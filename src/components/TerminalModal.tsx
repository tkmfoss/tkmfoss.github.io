import React, { useState, useEffect, useRef } from 'react';
import { X, CornerDownLeft } from 'lucide-react';
import { getCachedEvents, getCachedProjects } from '../services/dataService';
import { FOUR_FREEDOMS } from '../data/freedoms';

interface TerminalModalProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (tab: string) => void;
}

interface CommandHistory {
  cmd: string;
  output: React.ReactNode;
}

export const TerminalModal: React.FC<TerminalModalProps> = ({ isOpen, onClose, onNavigate }) => {
  const [input, setInput] = useState('');
  const [history, setHistory] = useState<CommandHistory[]>([
    {
      cmd: 'foss --version',
      output: (
        <div className="space-y-1 text-neutral-300">
          <div className="text-[#00ff66] font-bold">
            FOSS Cell TKMCE OS // Interactive Shell v2.4
          </div>
          <div className="text-neutral-400">
            GNU Coreutils &amp; Free Software Environment. Type{' '}
            <span className="text-[#00f0ff] font-bold">help</span> to view available operations.
          </div>
        </div>
      ),
    },
  ]);
  const inputRef = useRef<HTMLInputElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [isOpen]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [history]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleCommand = (rawCmd: string) => {
    const trimmed = rawCmd.trim();
    const cmd = trimmed.toLowerCase();

    if (!cmd) return;

    let output: React.ReactNode = null;

    switch (cmd) {
      case 'help':
        output = (
          <div className="space-y-2 text-neutral-300 text-xs sm:text-sm">
            <div className="text-white font-bold border-b border-white/10 pb-1">
              AVAILABLE FOSS COMMANDS
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1.5 text-xs">
              <div>
                <span className="text-[#00ff66] font-bold">events</span> - List recent workshops
              </div>
              <div>
                <span className="text-[#00ff66] font-bold">freedom</span> - The 4 Software Freedoms
              </div>
              <div>
                <span className="text-[#00ff66] font-bold">projects</span> - View active repos
              </div>
              <div>
                <span className="text-[#00ff66] font-bold">execom</span> - Check Execom status
              </div>
              <div>
                <span className="text-[#00ff66] font-bold">manifesto</span> - View FOSS philosophy
              </div>
              <div>
                <span className="text-[#00ff66] font-bold">join</span> - Community channels
              </div>
              <div>
                <span className="text-[#00ff66] font-bold">whoami</span> - Identify session
              </div>
              <div>
                <span className="text-[#00ff66] font-bold">clear</span> - Flush terminal buffer
              </div>
              <div>
                <span className="text-[#00ff66] font-bold">exit</span> - Close shell prompt
              </div>
            </div>
          </div>
        );
        break;

      case 'events': {
        const liveEvents = getCachedEvents();
        output = (
          <div className="space-y-2 text-xs sm:text-sm">
            <div className="text-[#00ff66] font-bold">RECENT EVENTS &amp; INITIATIVES:</div>
            {liveEvents.length > 0 ? (
              liveEvents.slice(0, 4).map((ev) => (
                <div key={ev.id} className="border-l-2 border-[#3f3f46] pl-2.5 text-xs space-y-0.5">
                  <div>
                    <span className="text-white font-bold">{ev.title}</span>{' '}
                    <span className="text-neutral-400">({ev.date})</span>
                  </div>
                  <div className="text-neutral-400 line-clamp-2">{ev.description}</div>
                </div>
              ))
            ) : (
              <div className="text-neutral-400 text-xs italic">
                No published events currently cached.
              </div>
            )}
            <button
              type="button"
              onClick={() => {
                onClose();
                onNavigate('events');
              }}
              className="text-xs text-[#00f0ff] underline cursor-pointer"
            >
              Open full Events archive →
            </button>
          </div>
        );
        break;
      }

      case 'freedom':
      case 'freedoms':
        output = (
          <div className="space-y-2 text-xs">
            <div className="text-[#00ff66] font-bold">THE FOUR ESSENTIAL FREEDOMS (FSF):</div>
            {FOUR_FREEDOMS.map((f) => (
              <div key={f.number}>
                <span className="text-[#00f0ff] font-bold">Freedom {f.number}:</span>{' '}
                <span className="text-neutral-300">{f.summary}</span>
              </div>
            ))}
          </div>
        );
        break;

      case 'projects': {
        const liveProjects = getCachedProjects();
        output = (
          <div className="space-y-2 text-xs">
            <div className="text-[#00ff66] font-bold">OPEN SOURCE REPOSITORIES:</div>
            {liveProjects.length > 0 ? (
              liveProjects.map((p) => (
                <div key={p.id}>
                  <span className="text-white font-bold">{p.repoName}</span>{' '}
                  <span className="text-neutral-400">[{p.license}]</span> -{' '}
                  <span className="text-neutral-300">{p.description}</span>
                </div>
              ))
            ) : (
              <div className="text-neutral-400 italic">
                No open source projects currently published.
              </div>
            )}
          </div>
        );
        break;
      }

      case 'execom':
        output = (
          <div className="p-3 rounded-lg bg-[#17181c] border border-[#f59e0b]/40 text-[#f59e0b] text-xs space-y-1.5">
            <div className="font-bold">
              <span>STATUS: ROSTER COMPILATION &amp; ARCHIVE</span>
            </div>
            <div className="text-neutral-300">
              Visit the{' '}
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onNavigate('execom');
                }}
                className="underline text-white font-bold cursor-pointer"
              >
                Execom page
              </button>{' '}
              for pipeline status and historical alumni archives.
            </div>
          </div>
        );
        break;

      case 'manifesto':
        output = (
          <div className="space-y-1.5 text-xs text-neutral-300">
            <div className="text-white font-bold">FOSS CELL TKMCE MANIFESTO:</div>
            <p>
              We are a community of student engineers advocating for Free Software at Thangal Kunju
              Musaliar College of Engineering.
            </p>
            <p>
              We reject vendor lock-in, proprietary surveillance, and artificial limitations on
              learning.
            </p>
            <p className="text-[#00ff66]">
              Code is meant to be shared, inspected, improved, and celebrated.
            </p>
          </div>
        );
        break;

      case 'join':
      case 'contact':
        output = (
          <div className="space-y-1 text-xs text-neutral-300">
            <div className="text-white font-bold">CONNECT WITH TKM FOSS:</div>
            <div>
              GitHub:{' '}
              <a
                href="https://github.com/tkmfoss"
                target="_blank"
                rel="noreferrer"
                className="text-[#00ff66] underline"
              >
                github.com/tkmfoss
              </a>
            </div>
            <div>
              Discord:{' '}
              <a
                href="https://discord.gg/uXrWyWqvWx"
                target="_blank"
                rel="noreferrer"
                className="text-[#00f0ff] underline"
              >
                discord.gg/uXrWyWqvWx
              </a>
            </div>
            <div>Email: fosscelltkmce@gmail.com</div>
            <div>Campus: TKM College of Engineering, Karicode, Kollam</div>
          </div>
        );
        break;

      case 'clear':
        setHistory([]);
        setInput('');
        return;

      case 'exit':
      case 'quit':
        onClose();
        return;

      case 'whoami':
        output = (
          <div className="text-xs text-[#00ff66]">
            guest@tkmfoss // Authorized student collaborator &amp; open source advocate.
          </div>
        );
        break;

      case 'sudo':
        output = (
          <div className="text-xs text-neutral-400">
            Permission denied: In a true FOSS ecosystem, you already possess root autonomy over your
            personal computing.
          </div>
        );
        break;

      case 'date':
        output = (
          <div className="text-xs text-neutral-300">{new Date().toISOString()} // UTC+05:30</div>
        );
        break;

      default:
        output = (
          <div className="text-xs text-[#ff5555]">
            Command not recognized: <span className="text-white font-bold">{trimmed}</span>. Type{' '}
            <span className="text-[#00ff66] font-bold">help</span> for supported options.
          </div>
        );
        break;
    }

    setHistory((prev) => [...prev, { cmd: rawCmd, output }]);
    setInput('');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/80 backdrop-blur-md animate-fadeIn"
      onClick={onClose}
    >
      <div
        className="w-[95vw] sm:w-full max-w-3xl rounded-xl bg-[#090a0d] border border-[#3f3f46] shadow-[0_32px_90px_rgba(0,0,0,0.85)] font-mono text-xs sm:text-sm overflow-hidden flex flex-col max-h-[85vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Hardware Title Bar */}
        <div className="bg-[#121316] border-b border-white/[0.08] px-4 py-2.5 flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs">
            <span className="w-2.5 h-2.5 rounded-full bg-[#ff5f56]/85 inline-block" />
            <span className="w-2.5 h-2.5 rounded-full bg-[#ffbd2e]/85 inline-block" />
            <span className="w-2.5 h-2.5 rounded-full bg-[#27c93f]/85 inline-block" />
            <span className="ml-2 text-neutral-200 truncate">guest@tkmfoss: ~ (sh)</span>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-[10px] text-neutral-400 hidden sm:inline-block">
              ESC to close
            </span>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close terminal"
              className="p-1 rounded-md hover:bg-white/10 text-neutral-400 hover:text-white transition-colors cursor-pointer"
            >
              <X size={15} />
            </button>
          </div>
        </div>

        {/* Screen Body */}
        <div className="p-4 sm:p-5 overflow-y-auto space-y-4 flex-1 bg-[#090a0d] text-neutral-200 text-xs sm:text-sm">
          {history.map((item, idx) => (
            <div key={idx} className="space-y-1.5">
              <div className="flex items-center gap-2 text-neutral-400">
                <span className="text-[#00ff66] font-bold">guest@tkmce:~$</span>
                <span className="text-white font-bold">{item.cmd}</span>
              </div>
              <div className="pl-3 sm:pl-4">{item.output}</div>
            </div>
          ))}
          <div ref={bottomRef} />
        </div>

        {/* Input Bar */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleCommand(input);
          }}
          className="border-t border-white/[0.08] bg-[#121316] p-3 flex items-center gap-2.5"
        >
          <span className="text-[#00ff66] font-bold text-xs sm:text-sm shrink-0">
            <span className="hidden xs:inline">guest@tkmce:~$</span>
            <span className="xs:hidden">$</span>
          </span>
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type 'help', 'events', 'execom', 'freedom'..."
            className="flex-1 bg-transparent border-none outline-none text-white text-xs sm:text-sm placeholder:text-neutral-600 min-w-0 caret-[#00ff66]"
          />
          <button
            type="submit"
            aria-label="Run command"
            className="p-1.5 rounded-md bg-[#1f2025] border border-[#3f3f46] hover:bg-[#00ff66] hover:text-black transition-colors cursor-pointer shrink-0"
          >
            <CornerDownLeft size={14} />
          </button>
        </form>
      </div>
    </div>
  );
};
