import { useState, useEffect, useRef } from 'react';
import { Movie } from '../types';
import { getMovies } from '../lib/storage';

const WANT_TAGS = ['动作', '喜剧', '爱情', '科幻', '犯罪', '冒险', '恐怖', '动画', '战争', '悬疑', '灾难', '其他'];
const MOOD_TAGS = ['开心', '难过', '疲惫', '焦虑', '孤独', '迷茫', '低落', '烦躁', '平静', '空虚', '失眠'];
const DEFAULT_MESSAGE = "猜你想看，\n如果猜错了...\n就是我想看˵>ㅿ<˵";

export default function Wheel() {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [wheelItems, setWheelItems] = useState<Movie[]>([]);
  const [spinning, setSpinning] = useState(false);
  const [result, setResult] = useState<Movie | null>(null);
  const [spinMessage, setSpinMessage] = useState(DEFAULT_MESSAGE);

  const [formWant, setFormWant] = useState('');
  const [formMood, setFormMood] = useState('');
  const [formQuote, setFormQuote] = useState('');

  const [wheelAngle, setWheelAngle] = useState(0);
  const wheelAngleRef = useRef(0);
  const animationRef = useRef<number>();
  const intervalRef = useRef<NodeJS.Timeout>();
  const [radius, setRadius] = useState(160);

  useEffect(() => {
    const handleResize = () => setRadius(window.innerWidth < 768 ? 120 : 220);
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    const loaded = getMovies();
    setMovies(loaded);
    
    let items = [...loaded];
    if (items.length > 0 && items.length < 8) {
        const originalLen = items.length;
        while (items.length < 8) {
            items.push(items[items.length % originalLen]);
        }
    }
    setWheelItems(items);

    return () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  const spinToItem = (index: number, movie: Movie, isDirectClick: boolean) => {
    if (spinning) return;
    setSpinning(true);
    setResult(null);

    if (intervalRef.current) clearInterval(intervalRef.current);

    const startAngle = wheelAngleRef.current;
    const baseTargetAngle = Math.PI / 2 - (index / wheelItems.length) * Math.PI * 2;
    
    let diff = (baseTargetAngle - (startAngle % (Math.PI * 2)));
    // Normalize diff to be between -PI and PI for shortest path if direct click
    if (diff > Math.PI) diff -= Math.PI * 2;
    if (diff < -Math.PI) diff += Math.PI * 2;
    
    // Add multiple spins if it's the "开始" button click
    const targetAngle = startAngle + diff + (isDirectClick ? 0 : Math.PI * 2 * 5);
    
    const duration = isDirectClick ? 800 : 4000;
    let startTimestamp: number | null = null;
    
    if (!isDirectClick) {
      const messages = ['正在加载中', '看什么电影好呢', '今天开心吗', '记得睡个好觉'];
      let msgCount = 0;
      intervalRef.current = setInterval(() => {
          setSpinMessage(messages[msgCount % messages.length]);
          msgCount++;
      }, 800);
    }
    
    const step = (timestamp: number) => {
        if (!startTimestamp) startTimestamp = timestamp;
        const progress = Math.min((timestamp - startTimestamp) / duration, 1);
        
        // Easing (easeOutQuart for smooth deceleration)
        const easeProgress = 1 - Math.pow(1 - progress, 4);
        
        const newAngle = startAngle + (targetAngle - startAngle) * easeProgress;
        setWheelAngle(newAngle);
        wheelAngleRef.current = newAngle;
        
        if (progress < 1) {
            animationRef.current = requestAnimationFrame(step);
        } else {
            if (intervalRef.current) clearInterval(intervalRef.current);
            setResult(movie);
            setSpinMessage('为你选中：');
            setSpinning(false);
        }
    };
    
    animationRef.current = requestAnimationFrame(step);
  };

  const handleSpin = () => {
    if (movies.length === 0) {
      setSpinMessage('片库中还没有电影，请先去 ADMIN 添加哦');
      return;
    }

    let pool = [...movies];
    if (formWant) {
       pool = pool.filter(m => m.genres?.includes(formWant) || m.title.includes(formWant) || m.director?.includes(formWant) || m.cast?.includes(formWant));
    }
    if (formMood) {
       pool = pool.filter(m => m.moodTags?.includes(formMood) || m.synopsis?.includes(formMood) || m.comment?.includes(formMood));
    }
    if (formQuote) {
       const keywords = formQuote.split(/[\s,，.。]+/).filter(Boolean);
       if (keywords.length > 0) {
           pool = pool.filter(m => keywords.some(k => m.synopsis?.includes(k) || m.comment?.includes(k) || m.quote?.includes(k) || m.title.includes(k)));
       }
    }
    if (pool.length === 0) pool = movies; 

    const randomMovie = pool[Math.floor(Math.random() * pool.length)];
    const targetIndices = wheelItems.map((m, i) => m.id === randomMovie.id ? i : -1).filter(i => i !== -1);
    const targetIndex = targetIndices[Math.floor(Math.random() * targetIndices.length)];
    
    spinToItem(targetIndex, randomMovie, false);
  };

  const toggleWant = (tag: string) => setFormWant(prev => prev === tag ? '' : tag);
  const toggleMood = (tag: string) => setFormMood(prev => prev === tag ? '' : tag);

  return (
    <div className="flex-1 flex flex-col md:flex-row w-full h-full overflow-hidden bg-[#0A0A0A]">
      {/* Background Decor */}
      <div className="absolute top-1/2 left-1/4 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-white/5 rounded-full blur-[100px] pointer-events-none"></div>

      {/* LEFT: Wheel Area */}
      <div className="flex-1 md:w-3/5 w-full relative flex items-center justify-center min-h-[50vh] md:min-h-full border-b md:border-b-0 md:border-r border-white/5 z-10 overflow-hidden shrink-0">
         {movies.length === 0 ? (
            <div className="text-xs uppercase tracking-[0.3em] text-neutral-600 font-medium">第一帧尚未入库</div>
         ) : (
            <div className="relative w-full h-[400px] md:h-[600px] flex items-center justify-center">
                {/* Minimalist Axis */}
                <div className="absolute w-[280px] h-[280px] md:w-[500px] md:h-[500px] rounded-full border border-white/5 border-dashed pointer-events-none opacity-50"></div>
                <div className="absolute w-[180px] h-[180px] md:w-[320px] md:h-[320px] rounded-full border border-white/10 pointer-events-none opacity-30"></div>
                <div className="absolute z-0 flex items-center justify-center tracking-[0.4em] uppercase text-neutral-700 text-[10px]">
                    WHEEL
                </div>
                
                {/* Cards */}
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    {wheelItems.map((item, i) => {
                        const angle = (i / wheelItems.length) * Math.PI * 2 + wheelAngle;
                        const x = Math.cos(angle) * radius;
                        const y = Math.sin(angle) * radius;
                        
                        const depth = (Math.sin(angle) + 1) / 2; // 0 (back) to 1 (front)
                        const scale = 0.6 + depth * 0.45; // 0.6 to 1.05
                        const opacity = 0.2 + depth * 0.8; // 0.2 to 1.0
                        const zIndex = Math.round(depth * 100);

                        return (
                            <div 
                                key={`wheel-card-${i}`}
                                onClick={() => spinToItem(i, item, true)}
                                className="absolute pointer-events-auto cursor-pointer transition-transform duration-75"
                                style={{
                                    transform: `translate(${x}px, ${y}px) scale(${scale})`,
                                    opacity: opacity,
                                    zIndex: zIndex,
                                    filter: depth < 0.8 ? `grayscale(${1 - depth}) brightness(${depth + 0.2}) blur(${Math.max(0, (1 - depth) * 2)}px)` : 'none',
                                }}
                            >
                                <div className="w-24 h-36 md:w-32 md:h-48 rounded-[2px] bg-neutral-900 border border-white/10 overflow-hidden shadow-2xl flex flex-col relative group">
                                    {item.poster ? (
                                        <img src={item.poster} className="w-full h-full object-cover transition-transform group-hover:scale-105" alt={item.title} />
                                    ) : (
                                        <div className="w-full h-full flex flex-col items-center justify-center p-3 text-center bg-neutral-800">
                                            <span className="text-[10px] text-neutral-400 tracking-widest uppercase font-serif italic mb-2">Movie</span>
                                            <span className="text-xs text-neutral-300 tracking-wider truncate w-full">{item.title}</span>
                                        </div>
                                    )}
                                    <div className="absolute inset-0 bg-black/20 group-hover:bg-transparent transition-colors"></div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
         )}
      </div>

      {/* RIGHT: Form / Result Area */}
      <div className="flex-1 md:w-2/5 p-6 md:p-12 overflow-y-auto flex flex-col justify-center bg-[#080808]/50 backdrop-blur-sm z-10 custom-scrollbar">
         
         <div className="text-sm text-neutral-400 tracking-widest leading-loose whitespace-pre-line border-l-2 border-white/20 pl-4 py-1 italic mb-10 min-h-[4rem] transition-all">
             {spinMessage}
         </div>

         {result && !spinning ? (
            <div className="space-y-8 transition-opacity duration-700">
                <div className="space-y-4 pr-4">
                    <h3 className="text-2xl md:text-3xl font-serif italic text-white tracking-widest leading-relaxed">
                       《{result.title}》
                    </h3>
                    <p className="text-[10px] text-neutral-500 tracking-widest uppercase">
                        {result.genres?.join(', ')} / {result.area?.split(',')[0]} / {result.starRating ? `★ ${result.starRating}` : '无星级'}
                    </p>
                    <p className="text-xs text-neutral-300 tracking-widest leading-loose italic opacity-80 pt-2 border-t border-white/5">
                        {result.quote ? `“${result.quote}”` : (result.synopsis || result.comment || '暂无内容')}
                    </p>
                    <div className="flex flex-wrap items-center gap-2 pt-4">
                        {result.moodTags?.slice(0,3).map(tag => (
                            <span key={tag} className="px-3 py-1 border border-neutral-700 text-[10px] text-neutral-400 tracking-widest rounded-full">
                                {tag}
                            </span>
                        ))}
                    </div>
                </div>
                
                <div className="flex items-center space-x-6 pt-6 border-t border-white/5">
                    <button 
                        onClick={() => {
                            setResult(null);
                            setSpinMessage(DEFAULT_MESSAGE);
                        }}
                        className="text-[10px] uppercase tracking-[0.2em] text-neutral-500 hover:text-white transition-colors"
                    >
                        重新匹配
                    </button>
                    <button 
                        onClick={() => { /* OPEN DETAILS PLACEHOLDER: implement modal dispatch here */ console.log('Open details:', result.id); }}
                        className="text-[10px] uppercase tracking-[0.2em] text-white/70 hover:text-white border-b border-white/30 hover:border-white pb-1 transition-all"
                    >
                        View Details
                    </button>
                </div>
            </div>
         ) : (
            <div className={`space-y-10 transition-opacity duration-300 ${spinning ? 'opacity-30 pointer-events-none' : 'opacity-100'}`}>
                <div className="space-y-8">
                    <div className="space-y-3">
                        <label className="text-[10px] text-neutral-600 uppercase tracking-widest font-semibold block">想看</label>
                        <div className="flex flex-wrap gap-2">
                            {WANT_TAGS.map(tag => (
                                <button
                                    key={tag}
                                    onClick={() => toggleWant(tag)}
                                    className={`px-3 py-1.5 border text-[10px] tracking-widest transition-colors ${formWant === tag ? 'border-white text-white bg-white/10' : 'border-white/5 bg-black/20 text-neutral-500 hover:text-neutral-300 hover:border-white/30'}`}
                                >
                                    {tag}
                                </button>
                            ))}
                        </div>
                    </div>
                    
                    <div className="space-y-3">
                        <label className="text-[10px] text-neutral-600 uppercase tracking-widest font-semibold block">心情</label>
                        <div className="flex flex-wrap gap-2">
                            {MOOD_TAGS.map(tag => (
                                <button
                                    key={tag}
                                    onClick={() => toggleMood(tag)}
                                    className={`px-3 py-1.5 border text-[10px] tracking-widest transition-colors ${formMood === tag ? 'border-white text-white bg-white/10' : 'border-white/5 bg-black/20 text-neutral-500 hover:text-neutral-300 hover:border-white/30'}`}
                                >
                                    {tag}
                                </button>
                            ))}
                        </div>
                    </div>
                    
                    <div className="space-y-3 pt-2">
                        <label className="text-[10px] text-neutral-600 uppercase tracking-widest font-semibold block">一句话</label>
                        <input 
                            type="text" 
                            value={formQuote} 
                            onChange={e=>setFormQuote(e.target.value)} 
                            placeholder="就随便写点什么" 
                            className="w-full bg-transparent border-b border-white/20 pb-2 outline-none text-xs tracking-widest text-white focus:border-white transition-colors placeholder:text-neutral-700" 
                        />
                    </div>
                </div>
                
                <button 
                    onClick={handleSpin}
                    className="w-full py-4 border border-white/20 text-[11px] uppercase tracking-[0.3em] font-medium transition-all hover:bg-white hover:text-black text-white"
                >
                    开始
                </button>
            </div>
         )}
      </div>
    </div>
  );
}

