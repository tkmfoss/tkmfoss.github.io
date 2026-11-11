import { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { TerminalModal } from './components/TerminalModal';
import { Home } from './pages/Home';
import { Events } from './pages/Events';
import { Execom } from './pages/Execom';
import { Manifesto } from './pages/Manifesto';
import { Projects } from './pages/Projects';
import { Community } from './pages/Community';
import { Terminal } from 'lucide-react';
import { subscribeLiveAnnouncements, subscribeLiveEvents } from './services/dataService';
import type { Announcement } from './types';

export function App() {
  const [currentTab, setCurrentTab] = useState<string>('home');
  const [terminalOpen, setTerminalOpen] = useState<boolean>(false);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [eventsCount, setEventsCount] = useState<number>(0);

  // Scroll to top when tab changes
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [currentTab]);

  // Global Ctrl+K / Cmd+K shortcut to toggle Terminal Shell
  useEffect(() => {
    const handleGlobalKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setTerminalOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleGlobalKey);
    return () => window.removeEventListener('keydown', handleGlobalKey);
  }, []);

  // Subscribe to live announcements and event count from Admin API
  useEffect(() => {
    const unsubAnnouncements = subscribeLiveAnnouncements((items) => {
      setAnnouncements(items);
    });
    const unsubEvents = subscribeLiveEvents((items) => {
      setEventsCount(items.length);
    });
    return () => {
      unsubAnnouncements();
      unsubEvents();
    };
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-[#090a0d] text-[#e4e4e7] selection:bg-[#00ff66] selection:text-black overflow-x-clip">
      <Navbar
        currentTab={currentTab}
        onSelectTab={setCurrentTab}
        onOpenTerminal={() => setTerminalOpen(true)}
        announcements={announcements}
        eventsCount={eventsCount}
      />

      <main className="flex-1">
        {currentTab === 'home' && (
          <Home
            onSelectTab={setCurrentTab}
            onOpenTerminal={() => setTerminalOpen(true)}
          />
        )}

        {currentTab === 'manifesto' && <Manifesto />}

        {currentTab === 'events' && <Events />}

        {currentTab === 'projects' && <Projects />}

        {currentTab === 'execom' && <Execom />}

        {currentTab === 'community' && <Community />}
      </main>

      <Footer
        onSelectTab={setCurrentTab}
        onOpenTerminal={() => setTerminalOpen(true)}
      />

      {/* Global Terminal CLI Modal */}
      <TerminalModal
        isOpen={terminalOpen}
        onClose={() => setTerminalOpen(false)}
        onNavigate={(tab) => {
          setCurrentTab(tab);
          setTerminalOpen(false);
        }}
      />

      {/* Persistent Floating Tactile Keycap CLI Launcher */}
      <button
        type="button"
        onClick={() => setTerminalOpen(true)}
        className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] right-4 sm:bottom-[max(1.5rem,env(safe-area-inset-bottom))] sm:right-6 z-30 giga-key h-10 px-3 sm:px-4 text-[#00ff66] border-[#3f3f46]"
        title="Open Terminal (Ctrl+K)"
        aria-label="Open interactive terminal"
      >
        <Terminal size={13} className="text-[#00ff66]" />
        <span className="hidden sm:inline font-bold">$ CLI</span>
      </button>
    </div>
  );
}

export default App;
