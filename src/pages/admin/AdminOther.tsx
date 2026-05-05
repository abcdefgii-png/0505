import { useState, useEffect, useRef } from 'react';
import { Question, Movie } from '../../types';
import { getQuestions, saveQuestions, getMovies, exportAllData, importAllData, clearAllData } from '../../lib/storage';

export default function AdminOther() {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [movies, setMovies] = useState<Movie[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  
  const [form, setForm] = useState<Partial<Question>>({
    type: 'single',
    options: { A: '', B: '', C: '', D: '' },
    answer: 'A'
  });

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setQuestions(getQuestions());
    setMovies(getMovies());
  }, []);

  const handleSaveQuestion = () => {
    if (!form.movieId || !form.question || !form.answer) {
      alert('请完整填写题目信息！');
      return;
    }
    if (form.type === 'single' && (!form.options?.A || !form.options?.B || !form.options?.C || !form.options?.D)) {
      alert('单选题需完整填写四个选项！');
      return;
    }

    const newQ = { 
      ...form, 
      id: editingId || Date.now().toString(), 
      createdAt: new Date().toISOString(), 
      updatedAt: new Date().toISOString() 
    } as Question;

    const updated = editingId 
      ? questions.map(q => q.id === editingId ? newQ : q)
      : [...questions, newQ];
    
    setQuestions(updated);
    saveQuestions(updated);
    resetForm();
    alert('题目保存成功！');
  };

  const handleDeleteQ = (id: string) => {
    const updated = questions.filter(q => q.id !== id);
    setQuestions(updated);
    saveQuestions(updated);
  };

  const resetForm = () => {
    setEditingId(null);
    setForm({ type: 'single', options: { A: '', B: '', C: '', D: '' }, answer: 'A' });
  };

  const handleExport = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(exportAllData());
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href",     dataStr);
    downloadAnchorNode.setAttribute("download", "afterimage_backup.json");
    document.body.appendChild(downloadAnchorNode); // required for firefox
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
  };

  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (ev) => {
        const text = ev.target?.result as string;
        if (importAllData(text)) {
           alert('导入成功，请刷新页面！');
           window.location.reload();
        } else {
           alert('导入失败，请检查文件格式。');
        }
      };
      reader.readAsText(file);
    }
  };

  const handleClear = () => {
    if (confirm('警告：此操作将清空所有数据（电影、导演、演员、题目），且无法恢复！是否继续？')) {
      clearAllData();
      alert('已清空所有数据。');
      window.location.reload();
    }
  };

  return (
    <div className="p-6 md:p-12 max-w-4xl max-w-full space-y-16 pb-24">
       
       {/* Section A: GAME QUESTIONS */}
       <div className="space-y-8">
         <div className="space-y-4">
           <h1 className="text-xl tracking-[0.2em] uppercase font-light text-white">QUIZ BANK</h1>
           <p className="text-xs text-neutral-500 tracking-widest">A. 电影小课堂题库</p>
         </div>

         <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
            <div className="border border-white/10 p-6 space-y-6 bg-black/20">
               
               <div className="space-y-2">
                 <label className="text-[10px] text-neutral-500 uppercase tracking-widest">关联电影</label>
                 <select value={form.movieId||''} onChange={e=>setForm({...form, movieId: e.target.value})} className="w-full bg-transparent border-b border-white/20 pb-2 outline-none text-sm tracking-widest text-neutral-300 focus:border-white transition-colors appearance-none pr-8">
                     <option value="" className="bg-black text-neutral-500">选择电影...</option>
                     {movies.map(m => <option key={m.id} value={m.id} className="bg-black text-white">{m.title}</option>)}
                 </select>
               </div>

               <div className="space-y-2">
                 <label className="text-[10px] text-neutral-500 uppercase tracking-widest">题目</label>
                 <textarea value={form.question||''} onChange={e=>setForm({...form, question: e.target.value})} className="w-full h-16 bg-transparent border border-white/20 p-2 outline-none text-xs tracking-widest text-white focus:border-white transition-colors resize-none"></textarea>
               </div>

               <div className="space-y-2">
                 <label className="text-[10px] text-neutral-500 uppercase tracking-widest pb-2 block">题型</label>
                 <div className="flex space-x-4">
                    {(['single', 'boolean', 'text'] as const).map(t => (
                       <label key={t} className="flex items-center space-x-2 cursor-pointer">
                         <input type="radio" checked={form.type === t} onChange={() => setForm({...form, type: t, answer: t==='single'?'A':(t==='boolean'?'正确':'')})} className="accent-neutral-500" />
                         <span className="text-[11px] uppercase tracking-widest text-neutral-400">
                           {t==='single'?'单选':t==='boolean'?'判断':'问答'}
                         </span>
                       </label>
                    ))}
                 </div>
               </div>

               {form.type === 'single' && (
                 <div className="space-y-4 pt-2 border-t border-white/5">
                   {['A', 'B', 'C', 'D'].map(opt => (
                      <div key={opt} className="flex items-center space-x-4">
                        <span className="text-xs text-neutral-500">{opt}.</span>
                        <input type="text" value={form.options?.[opt as keyof typeof form.options] || ''} onChange={e => setForm({...form, options: {...form.options, [opt]: e.target.value} as any})} className="flex-1 bg-transparent border-b border-white/20 pb-1 outline-none text-sm tracking-widest text-white focus:border-white" />
                      </div>
                   ))}
                   <div className="space-y-2 pt-2">
                     <label className="text-[10px] text-neutral-500 uppercase tracking-widest">正确答案</label>
                     <select value={form.answer||'A'} onChange={e=>setForm({...form, answer: e.target.value})} className="w-full bg-transparent border-b border-white/20 pb-2 outline-none text-sm tracking-widest text-neutral-300 focus:border-white transition-colors appearance-none pr-8">
                         {['A', 'B', 'C', 'D'].map(o => <option key={o} value={o} className="bg-black text-white">{o}</option>)}
                     </select>
                   </div>
                 </div>
               )}

               {form.type === 'boolean' && (
                 <div className="space-y-2 pt-2 border-t border-white/5">
                   <label className="text-[10px] text-neutral-500 uppercase tracking-widest">正确答案</label>
                   <select value={form.answer||'正确'} onChange={e=>setForm({...form, answer: e.target.value})} className="w-full bg-transparent border-b border-white/20 pb-2 outline-none text-sm tracking-widest text-neutral-300 focus:border-white transition-colors appearance-none pr-8">
                       <option value="正确" className="bg-black text-white">正确</option>
                       <option value="错误" className="bg-black text-white">错误</option>
                   </select>
                 </div>
               )}

               {form.type === 'text' && (
                 <div className="space-y-2 pt-2 border-t border-white/5">
                   <label className="text-[10px] text-neutral-500 uppercase tracking-widest">参考答案</label>
                   <textarea value={form.answer||''} onChange={e=>setForm({...form, answer: e.target.value})} className="w-full h-16 bg-transparent border border-white/20 p-2 outline-none text-xs tracking-widest text-white focus:border-white transition-colors resize-none"></textarea>
                 </div>
               )}

               <div className="flex space-x-4 pt-4">
                 <button onClick={handleSaveQuestion} className="flex-1 py-3 bg-white text-black text-[11px] uppercase tracking-[0.2em] font-medium hover:bg-neutral-200 transition-colors">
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
               <h3 className="text-[10px] text-neutral-500 uppercase tracking-widest border-b border-white/5 pb-2">已有题目 ({questions.length})</h3>
               <div className="space-y-3 h-[500px] overflow-y-auto pr-2 custom-scrollbar">
                 {questions.map(q => {
                   const mTitle = movies.find(m => m.id === q.movieId)?.title || 'Unlinked';
                   return (
                    <div key={q.id} className={`p-4 border text-xs tracking-widest flex items-center justify-between group transition-colors ${editingId === q.id ? 'border-white bg-white/10' : 'border-white/10 bg-black/20 hover:border-white/30'}`}>
                       <div className="truncate pr-4 flex-1">
                          <span className="text-[9px] text-neutral-500 block mb-1">({q.type}) {mTitle}</span>
                          <span className="text-white block truncate">{q.question}</span>
                          <span className="text-[9px] text-green-800 block mt-1 truncate">Ans: {q.answer}</span>
                       </div>
                       <div className="flex items-center space-x-4 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button onClick={() => { setEditingId(q.id); setForm(q); }} className="text-[10px] text-neutral-400 hover:text-white uppercase">编辑</button>
                          <button onClick={() => handleDeleteQ(q.id)} className="text-[10px] text-red-900 hover:text-red-500 uppercase">删除</button>
                       </div>
                    </div>
                 )})}
                 {questions.length === 0 && <div className="text-[10px] text-neutral-600">暂无题目</div>}
               </div>
            </div>
         </div>
       </div>

       {/* Section B: ARCHIVES */}
       <div className="space-y-8 pt-12 border-t border-white/10">
         <div className="space-y-4">
           <h1 className="text-xl tracking-[0.2em] uppercase font-light text-white">SYSTEM ARCHIVE</h1>
           <p className="text-xs text-neutral-500 tracking-widest">B. 系统存档</p>
         </div>

         <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <button onClick={handleExport} className="p-6 border border-white/10 bg-black/40 hover:bg-white/10 transition-colors text-center text-xs tracking-[0.2em] uppercase">
               导出全部数据
            </button>
            <button onClick={handleImportClick} className="p-6 border border-white/10 bg-black/40 hover:bg-white/10 transition-colors text-center text-xs tracking-[0.2em] uppercase">
               导入全部数据
               <input type="file" ref={fileInputRef} onChange={handleImportFile} accept=".json" className="hidden" />
            </button>
            <button onClick={() => {}} className="p-6 border border-white/10 bg-black/40 opacity-50 cursor-not-allowed text-center text-xs tracking-[0.2em] uppercase">
               载入演示数据 (TBD)
            </button>
            <button onClick={handleClear} className="p-6 border border-red-900/40 bg-black/40 hover:bg-red-900/20 text-red-500 transition-colors text-center text-xs tracking-[0.2em] uppercase">
               清空全部数据
            </button>
         </div>
       </div>

    </div>
  );
}
