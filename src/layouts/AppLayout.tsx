import { Outlet } from 'react-router-dom';
import { Topbar } from '../components/Topbar';
import { Sidebar } from '../components/Sidebar';
import { Footer } from '../components/Footer';
import { useEffect, useRef, useState } from 'react';
import { ChevronsLeft, ChevronsRight } from 'lucide-react';

interface AppLayoutProps {
  onLogout: () => void;
}

export function AppLayout({ onLogout }: AppLayoutProps) {
  const sidebarRef = useRef<HTMLDivElement>(null);

  const [isSidebarExpanded, setIsSidebarExpanded] = useState(true);

  // useEffect(() => {
  //   const handleClickOutside = (event: MouseEvent) => {
  //     if (sidebarRef.current && !sidebarRef.current.contains(event.target as Node)) {
  //       setIsSidebarExpanded(false);
  //     }
  //   };

  //   document.addEventListener('mousedown', handleClickOutside);

  //   return () => {
  //     document.removeEventListener('mousedown', handleClickOutside);
  //   };
  // }, []);

  return (
    <div className="flex h-screen overflow-hidden" style={{ backgroundColor: 'var(--bg-primary)' }}>
      {/* Sidebar */}

      <button
        type="button"
        aria-label="Open sidebar"
        onClick={() => setIsSidebarExpanded(!isSidebarExpanded)}
        className={`fixed top-1/2 left-0 z-50 flex h-15 opacity-0 ${isSidebarExpanded ? 'opacity-0' : 'w-7 opacity-100'} -translate-x-1/3 -translate-y-1/2 cursor-pointer items-center justify-center rounded-r-xl border border-l-0 border-slate-200 bg-white text-slate-500 shadow-sm transition-all duration-300 hover:w-9 hover:translate-x-0 hover:bg-purple-50 hover:text-purple-600 hover:shadow-md dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400 dark:hover:bg-purple-950/30 dark:hover:text-purple-400`}
      >
        <ChevronsRight size={20} className="transition-transform duration-300" />
      </button>

      <div className="relative h-full min-h-0 shrink-0">
        {/* Scrollable Sidebar */}
        <div className="h-full overflow-x-hidden overflow-y-auto">
          <Sidebar sidebarRef={sidebarRef} isSidebarExpanded={isSidebarExpanded} />
        </div>

        {/* Sidebar Toggle Button */}
        {isSidebarExpanded && (
          <button
            type="button"
            aria-label="Close sidebar"
            onClick={() => setIsSidebarExpanded(!isSidebarExpanded)}
            className={`absolute top-1/2 left-full z-50 flex h-15 opacity-0 ${isSidebarExpanded ? 'w-7 opacity-100' : 'opacity-0'} -translate-y-1/2 cursor-pointer items-center justify-center rounded-r-xl border border-l-0 border-slate-200 bg-white text-slate-500 shadow-sm transition-all duration-300 hover:w-9 hover:bg-purple-50 hover:text-purple-600 hover:shadow-md dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400 dark:hover:bg-purple-950/30 dark:hover:text-purple-400`}
          >
            <ChevronsLeft size={20} className="transition-transform duration-300" />
          </button>
        )}
      </div>

      {/* Main area */}
      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Topbar */}
        <Topbar onLogout={onLogout} />

        {/* Page content */}
        <main className="flex-1 overflow-y-auto" style={{ backgroundColor: 'var(--bg-secondary)' }}>
          <div className="animate-fade-in mx-auto p-10">
            <Outlet />
          </div>
        </main>

        {/* Footer */}
        <Footer />
      </div>
    </div>
  );
}
