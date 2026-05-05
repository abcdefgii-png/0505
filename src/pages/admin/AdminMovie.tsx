import { useState, useEffect } from 'react';
import { Movie, GENRES, REGIONS } from '../../types';
import { getMovies, saveMovies } from '../../lib/storage';

export default function AdminMovie() {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  
  const [form, setForm] = useState<Partial<Movie>>({
    genres: [],
    cast: [],
    moodTags: []
  });

  useEffect(() => {
    setMovies(getMovies());
  }, []);

  const handleSave = () => {
    if (!form.title || !form.genres?.length || !form.year || !form.area || !form.synopsis || !form.poster) {
      alert('请填写所有必填信息并上传海报！');
      return;
    }

    let moodTags = [...(form.moodTags || [])];
    if (moodTags.length === 0) {
      const texts = `${form.synopsis || ''} ${form.comment || ''} ${form.quote || ''}`;
      if (form.genres?.includes('喜剧')) moodTags.push('开心');
      if (form.genres?.includes('爱情')) { moodTags.push('爱'); moodTags.push('错过'); }
      if (form.genres?.includes('科幻')) { moodTags.push('宇宙'); moodTags.push('真相'); }
      if (form.genres?.includes('悬疑') || form.genres?.includes('犯罪')) { moodTags.push('真相'); moodTags.push('焦虑'); }
      if (form.genres?.includes('恐怖') || form.genres?.includes('灾难')) { moodTags.push('焦虑'); moodTags.push('末日'); }
      
      if (texts.includes('孤独')) moodTags.push('孤独');
      if (texts.includes('失去') || texts.includes('离开') || texts.includes('死亡') || texts.includes('破碎')) moodTags.push('破碎');
      if (texts.includes('记忆') || texts.includes('回忆') || texts.includes('遗忘')) moodTags.push('记忆');
      if (texts.includes('家') || texts.includes('回家') || texts.includes('归来')) moodTags.push('归处');

      if (moodTags.length === 0) moodTags.push('平静');
      
      moodTags = Array.from(new Set(moodTags)).slice(0, 5); // Unique and max 5
      form.moodTags = moodTags;
    }

    const updatedMovies = editingId 
      ? movies.map(m => m.id === editingId ? { ...m, ...form, updatedAt: new Date().toISOString() } as Movie : m)
      : [...movies, { ...form, id: Date.now().toString(), createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() } as Movie];
    
    setMovies(updatedMovies);
    saveMovies(updatedMovies);
    resetForm();
    alert('保存成功！');
  };

  const handleDelete = (id: string) => {
    const updated = movies.filter(m => m.id !== id);
    setMovies(updated);
    saveMovies(updated);
  };

  const resetForm = () => {
    setEditingId(null);
    setForm({ genres: [], cast: [], moodTags: [] });
  };

  const editMovie = (movie: Movie) => {
    setEditingId(movie.id);
    setForm({ ...movie });
  };

  const toggleGenre = (g: string) => {
    const list = form.genres || [];
    if (list.includes(g)) setForm({ ...form, genres: list.filter(item => item !== g) });
    else setForm({ ...form, genres: [...list, g] });
  };

  const handlePosterUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (ev) => {
        setForm({...form, poster: ev.target?.result as string});
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="p-6 md:p-12 max-w-4xl max-w-full space-y-12 pb-24">
       <div className="space-y-4">
         <h1 className="text-xl tracking-[0.2em] uppercase font-light text-white">MOVIE DATABASE</h1>
         <p className="text-xs text-neutral-500 tracking-widest">录入与管理电影档案</p>
       </div>

       <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
          {/* Form */}
          <div className="space-y-8">
             <div className="border border-white/10 p-6 space-y-6 bg-black/20">
               <h3 className="text-[10px] text-neutral-400 uppercase tracking-widest border-b border-white/5 pb-2">【必填信息】</h3>
               
               <div className="space-y-2">
                 <label className="text-[10px] text-neutral-500 uppercase tracking-widest">海报上传</label>
                 <div className="flex items-center space-x-4">
                    <div className="w-16 h-24 bg-neutral-900 border border-white/10 shrink-0 relative overflow-hidden">
                       {form.poster ? <img src={form.poster} className="w-full h-full object-cover" /> : <div className="absolute inset-0 flex items-center justify-center text-[8px] text-neutral-600">PREVIEW</div>}
                    </div>
                    <label className="px-4 py-2 border border-white/20 text-[10px] uppercase tracking-widest hover:bg-white hover:text-black transition-colors cursor-pointer text-center">
                       选择本地图片
                       <input type="file" accept="image/*" className="hidden" onChange={handlePosterUpload}/>
                    </label>
                 </div>
               </div>

               <div className="space-y-2">
                 <label className="text-[10px] text-neutral-500 uppercase tracking-widest">片名</label>
                 <input type="text" value={form.title||''} onChange={e=>setForm({...form, title: e.target.value})} className="w-full bg-transparent border-b border-white/20 pb-2 outline-none text-sm tracking-widest text-white focus:border-white transition-colors" />
               </div>

               <div className="space-y-2">
                 <label className="text-[10px] text-neutral-500 uppercase tracking-widest pb-2 block">类型 (多选)</label>
                 <div className="flex flex-wrap gap-2">
                   {GENRES.map(g => (
                      <span key={g} onClick={() => toggleGenre(g)} className={`px-3 py-1 cursor-pointer border text-[10px] tracking-widest transition-colors ${form.genres?.includes(g) ? 'border-white text-white' : 'border-white/10 text-neutral-500 hover:border-white/40'}`}>{g}</span>
                   ))}
                 </div>
               </div>

               <div className="grid grid-cols-2 gap-6">
                 <div className="space-y-2">
                   <label className="text-[10px] text-neutral-500 uppercase tracking-widest">上映年份</label>
                   <input type="text" value={form.year||''} onChange={e=>setForm({...form, year: e.target.value})} className="w-full bg-transparent border-b border-white/20 pb-2 outline-none text-sm tracking-widest text-white focus:border-white transition-colors" />
                 </div>
                 <div className="space-y-2">
                   <label className="text-[10px] text-neutral-500 uppercase tracking-widest">地区</label>
                   <select value={form.area||''} onChange={e=>setForm({...form, area: e.target.value})} className="w-full bg-transparent border-b border-white/20 pb-2 outline-none text-sm tracking-widest text-neutral-300 focus:border-white transition-colors appearance-none">
                     <option value="" className="bg-black text-neutral-500">选择地区...</option>
                     {REGIONS.map(r => <option key={r} value={r} className="bg-black">{r}</option>)}
                   </select>
                 </div>
               </div>

               <div className="space-y-2">
                 <label className="text-[10px] text-neutral-500 uppercase tracking-widest">剧情概述</label>
                 <textarea value={form.synopsis||''} onChange={e=>setForm({...form, synopsis: e.target.value})} className="w-full h-20 bg-transparent border border-white/20 p-2 outline-none text-xs tracking-widest text-white focus:border-white transition-colors resize-none"></textarea>
               </div>
             </div>

             <div className="border border-white/10 p-6 space-y-6 bg-black/20">
               <h3 className="text-[10px] text-neutral-400 uppercase tracking-widest border-b border-white/5 pb-2">【选填信息】</h3>
               
               <div className="space-y-4">
                 <div className="space-y-2">
                   <label className="text-[10px] text-neutral-500 uppercase tracking-widest">原名</label>
                   <input type="text" value={form.originalTitle||''} onChange={e=>setForm({...form, originalTitle: e.target.value})} className="w-full bg-transparent border-b border-white/20 pb-2 outline-none text-sm tracking-widest text-white focus:border-white transition-colors" />
                 </div>
                 <div className="space-y-2">
                   <label className="text-[10px] text-neutral-500 uppercase tracking-widest">导演</label>
                   <input type="text" value={form.director||''} onChange={e=>setForm({...form, director: e.target.value})} className="w-full bg-transparent border-b border-white/20 pb-2 outline-none text-sm tracking-widest text-white focus:border-white transition-colors" />
                 </div>
                 <div className="space-y-2">
                   <label className="text-[10px] text-neutral-500 uppercase tracking-widest">主演 (逗号分隔)</label>
                   <input type="text" value={form.cast?.join(',')||''} onChange={e=>setForm({...form, cast: e.target.value.split(',').map(s=>s.trim()).filter(Boolean)})} className="w-full bg-transparent border-b border-white/20 pb-2 outline-none text-sm tracking-widest text-white focus:border-white transition-colors" />
                 </div>
                 
                 <div className="space-y-2">
                   <label className="text-[10px] text-neutral-500 uppercase tracking-widest pb-2 block">星级 (1-5)</label>
                   <div className="flex space-x-2">
                     {[1,2,3,4,5].map(s => (
                        <span key={s} onClick={() => setForm({...form, starRating: s})} className={`cursor-pointer text-lg ${form.starRating && form.starRating >= s ? 'text-white' : 'text-neutral-700'}`}>★</span>
                     ))}
                   </div>
                 </div>

                 <div className="space-y-2">
                   <label className="text-[10px] text-neutral-500 uppercase tracking-widest">豆瓣评分</label>
                   <input type="number" step="0.1" max="10" value={form.doubanRating||''} onChange={e=>setForm({...form, doubanRating: e.target.value})} className="w-full bg-transparent border-b border-white/20 pb-2 outline-none text-sm tracking-widest text-white focus:border-white transition-colors" />
                 </div>

                 <div className="space-y-2">
                   <label className="text-[10px] text-neutral-500 uppercase tracking-widest">来源 / 观影渠道</label>
                   <input type="text" value={form.source||''} onChange={e=>setForm({...form, source: e.target.value})} className="w-full bg-transparent border-b border-white/20 pb-2 outline-none text-sm tracking-widest text-white focus:border-white transition-colors" />
                 </div>

                 <div className="space-y-2">
                   <label className="text-[10px] text-neutral-500 uppercase tracking-widest">我的点评 (Repo)</label>
                   <textarea value={form.comment||''} onChange={e=>setForm({...form, comment: e.target.value})} className="w-full h-16 bg-transparent border border-white/20 p-2 outline-none text-xs tracking-widest text-white focus:border-white transition-colors resize-none"></textarea>
                 </div>

                 <div className="space-y-2">
                   <label className="text-[10px] text-neutral-500 uppercase tracking-widest">电影台词</label>
                   <textarea value={form.quote||''} onChange={e=>setForm({...form, quote: e.target.value})} className="w-full h-16 bg-transparent border border-white/20 p-2 outline-none text-xs tracking-widest text-white focus:border-white transition-colors resize-none"></textarea>
                 </div>
               </div>
             </div>

             <div className="border border-white/10 p-6 space-y-6 bg-black/20">
               <h3 className="text-[10px] text-neutral-400 uppercase tracking-widest border-b border-white/5 pb-2">【系统标签】</h3>
               <div className="space-y-2">
                 <label className="text-[10px] text-neutral-500 uppercase tracking-widest pb-2 block">心情标签 (逗号分隔)</label>
                 <input type="text" value={form.moodTags?.join(',')||''} onChange={e=>setForm({...form, moodTags: e.target.value.split(',').map(s=>s.trim()).filter(Boolean)})} placeholder="保存时会自动生成，也可手动填写" className="w-full bg-transparent border-b border-white/20 pb-2 outline-none text-sm tracking-widest text-white focus:border-white transition-colors placeholder:text-neutral-700" />
                 <p className="text-[9px] text-neutral-600 tracking-widest mt-2 block">心情标签用于 WHEEL 的匹配逻辑。</p>
               </div>
             </div>

             <div className="flex space-x-4 pt-4">
                 <button onClick={handleSave} className="flex-1 py-3 bg-white text-black text-[11px] uppercase tracking-[0.2em] font-medium hover:bg-neutral-200 transition-colors">
                    {editingId ? '保存更改' : '保存'}
                 </button>
                 {editingId && (
                   <button onClick={resetForm} className="px-6 py-3 border border-white/20 text-white text-[11px] uppercase tracking-[0.2em] hover:bg-white/10 transition-colors">
                      取消编辑
                   </button>
                 )}
             </div>
          </div>

          <div className="space-y-6">
             <h3 className="text-[10px] text-neutral-500 uppercase tracking-widest border-b border-white/5 pb-2">已录入的电影 ({movies.length})</h3>
             <div className="space-y-3 h-[800px] overflow-y-auto pr-2 custom-scrollbar">
               {movies.map(movie => (
                  <div key={movie.id} className={`p-4 border text-xs tracking-widest flex items-center justify-between group transition-colors ${editingId === movie.id ? 'border-white bg-white/10' : 'border-white/10 bg-black/20 hover:border-white/30'}`}>
                     <div className="truncate pr-4 flex-1">
                        <span className="text-white block truncate">{movie.title}</span>
                        <span className="text-[9px] text-neutral-600 block mt-1">{movie.year} • {movie.director}</span>
                     </div>
                     <div className="flex items-center space-x-4 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button onClick={() => editMovie(movie)} className="text-[10px] text-neutral-400 hover:text-white uppercase">编辑</button>
                        <button onClick={() => handleDelete(movie.id)} className="text-[10px] text-red-900 hover:text-red-500 uppercase">删除</button>
                     </div>
                  </div>
               ))}
               {movies.length === 0 && <div className="text-[10px] text-neutral-600">暂无数据</div>}
             </div>
          </div>
       </div>
    </div>
  );
}
