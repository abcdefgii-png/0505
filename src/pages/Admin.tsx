import { useState } from 'react';
import AdminMovie from './admin/AdminMovie';
import AdminDirector from './admin/AdminDirector';
import AdminActor from './admin/AdminActor';
import AdminOther from './admin/AdminOther';

type AdminTab = 'MOVIE' | 'DIRECTOR' | 'ACTOR' | 'OTHER';

export default function Admin() {
  const [activeTab, setActiveTab] = useState<AdminTab>('MOVIE');

  return (
    <div className="flex-1 flex flex-col md:flex-row w-full h-full overflow-hidden">
      {/* Admin Sidebar */}
      <div className="w-full md:w-56 shrink-0 border-b md:border-b-0 md:border-r border-white/5 bg-[#080808] flex flex-row md:flex-col p-4 md:p-8 overflow-x-auto md:overflow-y-auto z-10 custom-scrollbar">
         <h2 className="hidden md:block text-[10px] uppercase tracking-[0.4em] font-semibold text-neutral-600 mb-8 mt-2">DATABASE</h2>
         <nav className="flex flex-row md:flex-col space-x-6 md:space-x-0 md:space-y-6">
            {(['MOVIE', 'DIRECTOR', 'ACTOR', 'OTHER'] as AdminTab[]).map(tab => (
               <button 
                 key={tab}
                 onClick={() => setActiveTab(tab)}
                 className={`text-left text-xs uppercase tracking-widest transition-all ${activeTab === tab ? 'text-white pl-2 md:pl-4 border-l border-white' : 'text-neutral-500 hover:text-neutral-300 md:pl-4 md:border-l md:border-transparent'}`}
               >
                 {tab}
               </button>
            ))}
         </nav>
      </div>

      {/* Admin Content Area */}
      <div className="flex-1 overflow-y-auto bg-[#0a0a0a] relative custom-scrollbar">
         {activeTab === 'MOVIE' && <AdminMovie />}
         {activeTab === 'DIRECTOR' && <AdminDirector />}
         {activeTab === 'ACTOR' && <AdminActor />}
         {activeTab === 'OTHER' && <AdminOther />}
      </div>
    </div>
  );
}
