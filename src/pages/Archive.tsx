import { useState, useEffect, useMemo } from 'react';
import { Movie, GENRES, REGIONS } from '../types';
import { getMovies } from '../lib/storage';

export default function Archive() {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [filterGenre, setFilterGenre] = useState('ALL');
  const [filterRegion, setFilterRegion] = useState('ALL');
  const [sortMethod, setSortMethod] = useState<'RECENT' | 'RATING' | 'DATE'>('RECENT');

  useEffect(() => {
    setMovies(getMovies());
  }, []);

  const filteredMovies = useMemo(() => {
    let result = [...movies];
    if (filterGenre !== 'ALL') {
      result = result.filter(m => m.genres?.includes(filterGenre) || m.genres?.includes('全部'));
    }
    if (filterRegion !== 'ALL') {
      result = result.filter(m => m.area?.includes(filterRegion) || m.area === '全部' || m.region?.includes(filterRegion));
    }
    if (sortMethod === 'RECENT') {
      result.sort((a, b) => new Date(b.createdAt||0).getTime() - new Date(a.createdAt||0).getTime());
    } else if (sortMethod === 'RATING') {
      result.sort((a, b) => (b.starRating || 0) - (a.starRating || 0));
    } else if (sortMethod === 'DATE') {
      result.sort((a, b) => parseInt(b.year || '0') - parseInt(a.year || '0'));
    }
    return result;
  }, [movies, filterGenre, filterRegion, sortMethod]);

  return (
    <div className="flex-1 flex flex-col w-full">
      {/* Filter Bar */}
      <section className="px-6 md:px-12 py-5 bg-neutral-900/20 border-b border-white/5 space-y-4 shrink-0">
        <div className="flex flex-col md:flex-row md:items-center space-y-4 md:space-y-0 text-[10px] tracking-widest uppercase md:space-x-8">
          <div className="flex items-start md:items-center">
            <span className="text-neutral-600 mr-4 shrink-0 mt-1 md:mt-0">Genre:</span>
            <div className="flex flex-wrap gap-y-2 gap-x-4 text-neutral-400">
              <span onClick={() => setFilterGenre('ALL')} className={`cursor-pointer transition-colors ${filterGenre === 'ALL' ? 'text-white border-b border-white/40' : 'hover:text-white'}`}>ALL</span>
              {GENRES.map(g => (
                 <span key={g} onClick={() => setFilterGenre(g)} className={`cursor-pointer transition-colors ${filterGenre === g ? 'text-white border-b border-white/40' : 'hover:text-white'}`}>{g}</span>
              ))}
            </div>
          </div>
          <div className="flex items-start md:items-center">
            <span className="text-neutral-600 mr-4 shrink-0 mt-1 md:mt-0">Region:</span>
            <div className="flex flex-wrap gap-y-2 gap-x-4 text-neutral-400">
              <span onClick={() => setFilterRegion('ALL')} className={`cursor-pointer transition-colors ${filterRegion === 'ALL' ? 'text-white border-b border-white/40' : 'hover:text-white'}`}>ALL</span>
              {REGIONS.map(r => (
                 <span key={r} onClick={() => setFilterRegion(r)} className={`cursor-pointer transition-colors ${filterRegion === r ? 'text-white border-b border-white/40' : 'hover:text-white'}`}>{r}</span>
              ))}
            </div>
          </div>
          <div className="flex items-center md:ml-auto">
            <span className="text-neutral-600 mr-4 shrink-0">Sort:</span>
            <div className="flex space-x-3 text-neutral-400">
              <span onClick={() => setSortMethod('RECENT')} className={`cursor-pointer transition-colors ${sortMethod === 'RECENT' ? 'text-white' : 'hover:text-white'}`}>RECENT</span>
              <span onClick={() => setSortMethod('RATING')} className={`cursor-pointer transition-colors ${sortMethod === 'RATING' ? 'text-white' : 'hover:text-white'}`}>RATING</span>
              <span onClick={() => setSortMethod('DATE')} className={`cursor-pointer transition-colors ${sortMethod === 'DATE' ? 'text-white' : 'hover:text-white'}`}>DATE</span>
            </div>
          </div>
        </div>
      </section>

      {/* Grid */}
      <section className="flex-1 p-6 md:p-12 overflow-y-auto">
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-6">
          {filteredMovies.map(movie => (
            <div key={movie.id} className="group cursor-pointer">
              <div className="aspect-[2/3] bg-neutral-800 rounded-sm mb-3 overflow-hidden border border-white/5 grayscale group-hover:grayscale-0 transition-all">
                {movie.poster ? (
                  <img src={movie.poster} className="w-full h-full object-cover group-hover:scale-105 transition-transform" alt={movie.title} />
                ) : <div className="w-full h-full flex items-center justify-center text-[10px] text-neutral-700">NO POSTER</div>}
              </div>
              <div className="text-[11px] font-medium text-white tracking-wide truncate">{movie.title}</div>
              <div className="text-[9px] text-neutral-600 tracking-widest mt-1">★ {movie.starRating || '-'} • {movie.area?.split(',')[0] || '-'}</div>
            </div>
          ))}
          {filteredMovies.length === 0 && (
             <div className="col-span-full py-12 text-center text-xs tracking-widest text-neutral-600 uppercase">
               No movies found
             </div>
          )}
        </div>
      </section>
    </div>
  );
}
