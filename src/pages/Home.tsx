import { useState, useEffect } from 'react';
import { Movie } from '../types';
import { getMovies } from '../lib/storage';

export default function Home() {
  const [movies, setMovies] = useState<Movie[]>([]);

  useEffect(() => {
    setMovies(getMovies());
  }, []);

  const featured = movies.length > 0 ? movies[movies.length - 1] : null;
  const recent = [...movies].reverse().slice(0, 10);
  const masterpieces = [...movies].filter(m => (m.starRating || 0) >= 4).sort((a,b) => (b.starRating||0) - (a.starRating||0)).slice(0, 10);

  return (
    <div className="flex-1 flex flex-col w-full">
      {/* Featured Banner */}
      <section className="relative h-[280px] w-full shrink-0 border-b border-white/5 overflow-hidden">
        <div className="absolute inset-0 bg-cover bg-center grayscale opacity-40 bg-neutral-900" style={featured?.poster ? {backgroundImage: `url(${featured.poster})`} : {}}></div>
        <div className="absolute inset-0 bg-gradient-to-r from-black via-black/80 to-transparent"></div>
        <div className="relative h-full flex items-center px-6 md:px-12">
          <div className="max-w-xl space-y-3">
            {featured ? (
              <>
                <div className="flex items-center space-x-3">
                  <span className="px-2 py-0.5 border border-neutral-700 text-[10px] tracking-tighter">FEATURED</span>
                  <span className="text-neutral-500 text-[11px] uppercase tracking-widest">{featured.director || 'UNKNOWN'} • {featured.year || '----'}</span>
                </div>
                <h1 className="text-4xl md:text-5xl font-serif font-light text-white tracking-tight italic">{featured.title}</h1>
                <div className="flex items-center space-x-3">
                  <div className="flex text-neutral-300">
                    <span className="text-xs">{'★'.repeat(featured.starRating || 0)}{'☆'.repeat(5 - (featured.starRating || 0))}</span>
                  </div>
                  {featured.doubanRating && <span className="text-neutral-500 text-[11px] tracking-wider">DB {featured.doubanRating} / 10</span>}
                </div>
                <p className="text-neutral-400 text-xs leading-relaxed line-clamp-2 md:line-clamp-3 italic">
                  {featured.synopsis || featured.comment}
                </p>
                <div className="pt-2">
                  <button className="px-6 py-2 border border-white/20 text-[11px] uppercase tracking-[0.2em] hover:bg-white hover:text-black transition-all cursor-pointer">View Details</button>
                </div>
              </>
            ) : (
               <div className="space-y-4">
                 <h1 className="text-3xl font-serif font-light text-white tracking-tight italic text-neutral-500">NO ARCHIVE FOUND</h1>
                 <p className="text-neutral-500 text-xs">Please go to Admin to add some movies.</p>
               </div>
            )}
          </div>
        </div>
      </section>

      {/* Content Groups */}
      <section className="flex-1 p-6 md:p-12 py-6 flex flex-col space-y-8 overflow-y-auto">
        
        {/* Group 1: Recently Added */}
        <div className="space-y-4">
          <div className="flex justify-between items-end border-b border-white/5 pb-2">
            <h2 className="text-xs uppercase tracking-[0.3em] font-semibold text-neutral-400">Recently Archived</h2>
            <span className="text-[10px] uppercase tracking-widest text-neutral-600 cursor-pointer hover:text-white" onClick={() => window.location.hash="archive"}>View More</span>
          </div>
          <div className="flex space-x-5 overflow-x-auto pb-4 custom-scrollbar">
            {recent.map(movie => (
              <div key={movie.id} className="min-w-32 w-32 md:min-w-36 md:w-36 group cursor-pointer opacity-80 hover:opacity-100 transition-opacity">
                <div className="h-44 md:h-52 bg-neutral-800 rounded-sm mb-2 overflow-hidden border border-white/5 grayscale group-hover:grayscale-0 transition-all">
                  {movie.poster ? (
                    <img src={movie.poster} className="w-full h-full object-cover group-hover:scale-105 transition-transform" alt={movie.title} />
                  ) : <div className="w-full h-full flex items-center justify-center text-[10px] text-neutral-700">NO POSTER</div>}
                </div>
                <div className="text-[11px] font-medium text-white tracking-wide truncate">{movie.title}</div>
                <div className="text-[9px] text-neutral-600 tracking-widest">★ {movie.starRating || '-'} • {movie.area?.split(',')[0] || '-'}</div>
              </div>
            ))}
            {recent.length === 0 && <div className="text-neutral-600 text-xs">No movies to show.</div>}
          </div>
        </div>

        {/* Group 2: Masterpieces */}
        <div className="space-y-4">
          <div className="flex justify-between items-end border-b border-white/5 pb-2">
            <h2 className="text-xs uppercase tracking-[0.3em] font-semibold text-neutral-400">Masterpieces</h2>
            <span className="text-[10px] uppercase tracking-widest text-neutral-600">Filter: Rating ≥ 4.0</span>
          </div>
          <div className="flex space-x-5 overflow-x-auto pb-4 custom-scrollbar">
            {masterpieces.map(movie => (
              <div key={movie.id} className="min-w-32 w-32 md:min-w-36 md:w-36 group cursor-pointer opacity-80 hover:opacity-100 transition-opacity">
                <div className="h-44 md:h-52 bg-neutral-800 rounded-sm mb-2 overflow-hidden border border-white/5 grayscale group-hover:grayscale-0 transition-all">
                  {movie.poster ? (
                    <img src={movie.poster} className="w-full h-full object-cover group-hover:scale-105 transition-transform" alt={movie.title} />
                  ) : <div className="w-full h-full flex items-center justify-center text-[10px] text-neutral-700">NO POSTER</div>}
                </div>
                <div className="text-[11px] font-medium text-white tracking-wide truncate">{movie.title}</div>
                <div className="text-[9px] text-neutral-600 tracking-widest">★ {movie.starRating || '-'} • {movie.area?.split(',')[0] || '-'}</div>
              </div>
            ))}
            {masterpieces.length === 0 && <div className="text-neutral-600 text-xs">No masterpieces yet.</div>}
          </div>
        </div>
      </section>
    </div>
  );
}
