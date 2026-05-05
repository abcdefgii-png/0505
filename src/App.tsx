import { useState, useEffect } from 'react';
import Home from './pages/Home';
import Archive from './pages/Archive';
import Wheel from './pages/Wheel';
import Game from './pages/Game';
import Admin from './pages/Admin';

type Page = 'HOME' | 'ARCHIVE' | 'WHEEL' | 'GAME' | 'ADMIN';

export default function App() {
  const [currentPage, setCurrentPage] = useState<Page>('HOME');

  useEffect(() => {
    const hash = window.location.hash.replace('#', '').toUpperCase();
    if (['HOME', 'ARCHIVE', 'WHEEL', 'GAME', 'ADMIN'].includes(hash)) {
      setCurrentPage(hash as Page);
    }
  }, []);

  const handleNav = (page: Page) => {
    setCurrentPage(page);
    window.location.hash = page.toLowerCase();
  };

  const pages: Record<Page, JSX.Element> = {
    HOME: <Home />,
    ARCHIVE: <Archive />,
    WHEEL: <Wheel />,
    GAME: <Game />,
    ADMIN: <Admin />
  };

  return (
    <div className="min-h-screen w-full bg-[#0A0A0A] text-neutral-300 font-sans overflow-hidden flex flex-col">
      {/* Header Navigation */}
      <header className="h-14 border-b border-white/5 flex items-center justify-between px-4 md:px-8 bg-black/40 backdrop-blur-md z-50 shrink-0">
        <div className="flex items-center md:space-x-10 space-x-4">
          <div className="text-lg md:text-xl tracking-[0.2em] md:tracking-[0.3em] font-light text-white uppercase whitespace-nowrap">
            Afterimage <span className="text-neutral-500 text-xs md:text-sm tracking-widest pl-2 border-l border-white/10 ml-2">FOR LULU</span>
          </div>
          <nav className="hidden md:flex space-x-8 text-[11px] uppercase tracking-widest text-neutral-500 font-medium">
            {(['HOME', 'ARCHIVE', 'WHEEL', 'GAME', 'ADMIN'] as Page[]).map(page => (
              <button 
                key={page} 
                onClick={() => handleNav(page)}
                className={`transition-colors ${currentPage === page ? 'text-white' : 'hover:text-white'}`}
              >
                {page}
              </button>
            ))}
          </nav>
        </div>
        
        <div className="hidden md:flex items-center space-x-4 bg-neutral-900/50 px-3 py-1.5 rounded border border-white/10">
          <svg className="w-3.5 h-3.5 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/></svg>
          <input type="text" placeholder="SEARCH..." className="bg-transparent outline-none text-[10px] tracking-widest w-40 uppercase placeholder:text-neutral-700" />
        </div>

        {/* Mobile menu toggle could go here, or we can just scroll the nav on mobile */}
        <nav className="flex md:hidden space-x-4 overflow-x-auto text-[10px] uppercase tracking-widest text-neutral-500 font-medium no-scrollbar">
          {(['HOME', 'ARCHIVE', 'WHEEL', 'GAME', 'ADMIN'] as Page[]).map(page => (
            <button 
              key={page} 
              onClick={() => handleNav(page)}
              className={`transition-colors whitespace-nowrap ${currentPage === page ? 'text-white' : 'hover:text-white'}`}
            >
              {page}
            </button>
          ))}
        </nav>
      </header>

      <main className="flex-1 overflow-auto flex flex-col relative w-full h-full">
        {pages[currentPage]}
      </main>

      {/* Footer Status */}
      <footer className="h-8 border-t border-white/5 px-4 md:px-8 flex flex-wrap items-center justify-between text-[8px] md:text-[9px] text-neutral-600 tracking-[0.2em] uppercase shrink-0 bg-[#0A0A0A] z-10 w-full relative truncate">
        <div className="flex items-center space-x-4 truncate">
          <span>Status: Private Session</span>
        </div>
        <div className="flex items-center pl-4">
          <span className="text-neutral-500">AFTERIMAGE © {new Date().getFullYear()}</span>
        </div>
      </footer>
    </div>
  );
}
