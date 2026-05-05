import { useState, useEffect } from 'react';
import { Director, Movie } from '../../types';
import { getDirectors, saveDirectors, getMovies } from '../../lib/storage';

export default function AdminDirector() {
  const [directors, setDirectors] = useState<Director[]>([]);
  const [movies, setMovies] = useState<Movie[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  
  const [form, setForm] = useState<Partial<Director>>({
    works: []
  });

  useEffect(() => {
    setDirectors(getDirectors());
    setMovies(getMovies());
  }, []);

  const handleSave = () => {
    if (!form.name) {
      alert('请填写导演名字！');
      return;
    }

    const worksToSave = form.works ? [...form.works] : [];
    movies.forEach(m => {
       if (m.director === form.name && !worksToSave.includes(m.title)) {
          worksToSave.push(m.title);
       }
    });

    const newData = { ...form, works: worksToSave };

    const updated = editingId 
      ? directors.map(d => d.id === editingId ? { ...d, ...newData, updatedAt: new Date().toISOString() } as Director : d)
      : [...directors, { ...newData, id: Date.now().toString(), createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() } as Director];
    
    setDirectors(updated);
    saveDirectors(updated);
    resetForm();
    alert('保存成功！');
  };

  const handleDelete = (id: string) => {
    const updated = directors.filter(d => d.id !== id);
    setDirectors(updated);
    saveDirectors(updated);
  };

  const resetForm = () => {
    setEditingId(null);
    setForm({ works: [] });
  };

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (ev) => {
        setForm({...form, avatar: ev.target?.result as string});
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="p-6 md:p-12 max-w-4xl max-w-full space-y-12 pb-24">
       <div className="space-y-4">
         <h1 className="text-xl tracking-[0.2em] uppercase font-light text-white">DIRECTOR DATABASE</h1>
         <p className="text-xs text-neutral-500 tracking-widest">录入与管理导演资料</p>
       </div>

       <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
          {/* Form */}
          <div className="space-y-8">
             <div className="border border-white/10 p-6 space-y-6 bg-black/20">
               
               <div className="space-y-2">
                 <label className="text-[10px] text-neutral-500 uppercase tracking-widest">人像上传</label>
                 <div className="flex items-center space-x-4">
                    <div className="w-16 h-16 rounded-full bg-neutral-900 border border-white/10 shrink-0 relative overflow-hidden">
                       {form.avatar ? <img src={form.avatar} className="w-full h-full object-cover" /> : <div className="absolute inset-0 flex items-center justify-center text-[8px] text-neutral-600">PREVIEW</div>}
                    </div>
                    <label className="px-4 py-2 border border-white/20 text-[10px] uppercase tracking-widest hover:bg-white hover:text-black transition-colors cursor-pointer text-center">
                       选择本地图片
                       <input type="file" accept="image/*" className="hidden" onChange={handleAvatarUpload}/>
                    </label>
                 </div>
               </div>

               <div className="space-y-2">
                 <label className="text-[10px] text-neutral-500 uppercase tracking-widest">名字</label>
                 <input type="text" value={form.name||''} onChange={e=>setForm({...form, name: e.target.value})} className="w-full bg-transparent border-b border-white/20 pb-2 outline-none text-sm tracking-widest text-white focus:border-white transition-colors" />
               </div>

               <div className="grid grid-cols-2 gap-6">
                 <div className="space-y-2">
                   <label className="text-[10px] text-neutral-500 uppercase tracking-widest">出生日期</label>
                   <input type="text" value={form.birthDate||''} onChange={e=>setForm({...form, birthDate: e.target.value})} placeholder="YYYY-MM-DD" className="w-full bg-transparent border-b border-white/20 pb-2 outline-none text-sm tracking-widest text-white focus:border-white transition-colors placeholder:text-neutral-700" />
                 </div>
                 <div className="space-y-2">
                   <label className="text-[10px] text-neutral-500 uppercase tracking-widest">国家/地区</label>
                   <input type="text" value={form.country||''} onChange={e=>setForm({...form, country: e.target.value})} className="w-full bg-transparent border-b border-white/20 pb-2 outline-none text-sm tracking-widest text-white focus:border-white transition-colors" />
                 </div>
               </div>

               <div className="space-y-2">
                 <label className="text-[10px] text-neutral-500 uppercase tracking-widest">简介</label>
                 <textarea value={form.bio||''} onChange={e=>setForm({...form, bio: e.target.value})} className="w-full h-20 bg-transparent border border-white/20 p-2 outline-none text-xs tracking-widest text-white focus:border-white transition-colors resize-none"></textarea>
               </div>

               <div className="space-y-2">
                 <label className="text-[10px] text-neutral-500 uppercase tracking-widest">代表作 (逗号分隔)</label>
                 <input type="text" value={form.works?.join(',')||''} onChange={e=>setForm({...form, works: e.target.value.split(',').map(s=>s.trim()).filter(Boolean)})} placeholder="保存时会自动关联片库中的同名导演" className="w-full bg-transparent border-b border-white/20 pb-2 outline-none text-sm tracking-widest text-white focus:border-white transition-colors placeholder:text-neutral-700" />
               </div>

             </div>

             <div className="flex space-x-4 pt-4">
                 <button onClick={handleSave} className="flex-1 py-3 bg-white text-black text-[11px] uppercase tracking-[0.2em] font-medium hover:bg-neutral-200 transition-colors">
                    {editingId ? '保存更改' : '保存'}
                 </button>
                 {editingId && (
                   <button onClick={resetForm} className="px-6 py-3 border border-white/20 text-white text-[11px] uppercase tracking-[0.2em] hover:bg-white/10 transition-colors">
                      取消
                   </button>
                 )}
             </div>
          </div>

          <div className="space-y-6">
             <h3 className="text-[10px] text-neutral-500 uppercase tracking-widest border-b border-white/5 pb-2">已录入的导演 ({directors.length})</h3>
             <div className="space-y-3 h-[600px] overflow-y-auto pr-2 custom-scrollbar">
               {directors.map(director => {
                 // Auto link movies
                 const linkedMovies = movies.filter(m => m.director === director.name);
                 const allWorks = Array.from(new Set([...(director.works||[]), ...linkedMovies.map(m=>m.title)]));
                 
                 return (
                  <div key={director.id} className={`p-4 border text-xs tracking-widest flex items-center justify-between group transition-colors ${editingId === director.id ? 'border-white bg-white/10' : 'border-white/10 bg-black/20 hover:border-white/30'}`}>
                     <div className="flex items-center space-x-4 flex-1 truncate">
                        <div className="w-8 h-8 rounded-full bg-neutral-800 overflow-hidden shrink-0">
                           {director.avatar && <img src={director.avatar} className="w-full h-full object-cover" />}
                        </div>
                        <div className="truncate pr-4">
                           <span className="text-white block truncate">{director.name}</span>
                           <span className="text-[9px] text-neutral-600 block mt-1 truncate">关联: {allWorks.length} 部</span>
                        </div>
                     </div>
                     <div className="flex items-center space-x-4 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button onClick={() => { setEditingId(director.id); setForm({...director, works: allWorks}); }} className="text-[10px] text-neutral-400 hover:text-white uppercase">编辑</button>
                        <button onClick={() => handleDelete(director.id)} className="text-[10px] text-red-900 hover:text-red-500 uppercase">删除</button>
                     </div>
                  </div>
                 )
               })}
               {directors.length === 0 && <div className="text-[10px] text-neutral-600">暂无数据</div>}
             </div>
          </div>
       </div>
    </div>
  );
}
