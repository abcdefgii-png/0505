import { useState, useEffect } from 'react';
import { Question, Movie } from '../types';
import { getQuestions, getMovies } from '../lib/storage';

export default function Game() {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [movies, setMovies] = useState<Movie[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [selectedAnswer, setSelectedAnswer] = useState<string>('');

  useEffect(() => {
    // Shuffle questions
    const q = getQuestions().sort(() => Math.random() - 0.5);
    setQuestions(q);
    setMovies(getMovies());
  }, []);

  const currentQ = questions[currentIndex];
  const relatedMovie = currentQ ? movies.find(m => m.id === currentQ.movieId) : null;

  const handleSelect = (ans: string) => {
    setSelectedAnswer(ans);
  };

  const handleSubmit = () => {
    if (!currentQ) return;
    
    if (currentQ.type === 'single' || currentQ.type === 'boolean') {
      if (selectedAnswer === currentQ.answer) {
        setFeedback('回答正确，小陆真棒！');
      } else {
        setFeedback(`oi错啦，小陆不哭，题目坏坏。\n正确答案：${currentQ.answer}`);
      }
    } else {
      setFeedback(`这一题没有唯一答案，但可以参考：\n正确答案：${currentQ.answer}`);
    }
  };

  const nextQuestion = () => {
    setFeedback(null);
    setSelectedAnswer('');
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(c => c + 1);
    } else {
      setCurrentIndex(0); // loop back
    }
  };

  if (questions.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center text-center p-12">
         <div className="space-y-4">
           <h1 className="text-3xl font-serif italic text-neutral-600">GAME</h1>
           <p className="text-neutral-500 text-xs tracking-widest leading-loose">
             还没有题目，先去 ADMIN / OTHER 录入电影小课堂题目
           </p>
         </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-6 md:p-12">
      <div className="w-full max-w-2xl bg-neutral-900/40 border border-white/10 rounded-sm p-8 md:p-12 relative overflow-hidden transition-all duration-500">
        <div className="absolute top-0 right-0 p-6 opacity-10 pointer-events-none">
          <span className="text-8xl font-serif italic">Q{currentIndex + 1}</span>
        </div>
        
        <div className="space-y-8 relative z-10">
          <div className="space-y-2">
            <h2 className="text-xs uppercase tracking-[0.3em] font-semibold text-neutral-500">电影小课堂</h2>
            {relatedMovie && (
              <div className="text-[10px] text-neutral-600 tracking-widest bg-black/30 inline-block px-3 py-1 border border-white/5">
                关联电影: {relatedMovie.title}
              </div>
            )}
          </div>
          
          <div className="text-lg md:text-2xl font-light tracking-wide leading-relaxed">
            {currentQ.question}
          </div>

          <div className="space-y-3 pt-4">
            {currentQ.type === 'single' && currentQ.options && Object.entries(currentQ.options).map(([key, val]) => (
               <button 
                 key={key}
                 onClick={() => handleSelect(key)}
                 disabled={feedback !== null}
                 className={`w-full text-left px-6 py-4 border text-xs tracking-widest transition-all ${selectedAnswer === key ? 'border-white bg-white/10 text-white' : 'border-white/10 text-neutral-400 hover:border-white/40'} ${feedback ? 'opacity-50 cursor-not-allowed' : ''}`}
               >
                 <span className="text-neutral-600 mr-4">{key}.</span> {val}
               </button>
            ))}

            {currentQ.type === 'boolean' && (
               <div className="flex space-x-4">
                 {['正确', '错误'].map(val => (
                    <button 
                      key={val}
                      onClick={() => handleSelect(val)}
                      disabled={feedback !== null}
                      className={`flex-1 py-4 border text-xs tracking-widest transition-all text-center ${selectedAnswer === val ? 'border-white bg-white/10 text-white' : 'border-white/10 text-neutral-400 hover:border-white/40'} ${feedback ? 'opacity-50 cursor-not-allowed' : ''}`}
                    >
                      {val}
                    </button>
                 ))}
               </div>
            )}

            {currentQ.type === 'text' && (
               <textarea 
                 value={selectedAnswer}
                 onChange={e => setSelectedAnswer(e.target.value)}
                 disabled={feedback !== null}
                 className="w-full h-32 bg-black/50 border border-white/10 outline-none p-4 text-xs tracking-wide text-neutral-300 resize-none placeholder:text-neutral-700" 
                 placeholder="输入你的答案..."
               ></textarea>
            )}
          </div>

          {!feedback ? (
             <div className="pt-6">
                <button 
                 onClick={handleSubmit} 
                 disabled={!selectedAnswer}
                 className="w-full py-4 border border-white/20 text-[11px] uppercase tracking-[0.3em] hover:bg-white hover:text-black transition-all disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-white"
                >
                  Submit
                </button>
             </div>
          ) : (
            <div className="pt-6 space-y-6 animate-in slide-in-from-bottom-2">
              <div className="p-6 border border-white/10 bg-black/40 text-sm tracking-wide leading-loose text-neutral-300 whitespace-pre-line">
                 {feedback}
              </div>
              <button 
                 onClick={nextQuestion} 
                 className="w-full py-4 bg-white text-black text-[11px] uppercase tracking-[0.3em] hover:bg-neutral-200 transition-all font-medium"
              >
                Next Question
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
