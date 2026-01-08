
import React, { useState, useEffect } from 'react';
import { ViewMode, Language, ToastMessage } from './types';
import OracleView from './components/OracleView';
import SidebarMenu from './components/SidebarMenu';
import { stopOracleVoice } from './services/geminiService';

export interface ExternalTrigger {
  type: 'QUEST' | 'SUMMARY';
  data: any;
}

const App: React.FC = () => {
  const [language, setLanguage] = useState<Language>('CAS');
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  // DEFAULT: Dark Mode on start
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  
  // State to pass events from Sidebar (GPS/Logic) to Oracle (AI Chat)
  const [externalTrigger, setExternalTrigger] = useState<ExternalTrigger | null>(null);

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  const toggleLanguage = () => {
    stopOracleVoice();
    setLanguage((prev) => (prev === 'CAS' ? 'CAT' : 'CAS'));
  };

  const toggleTheme = () => {
    setIsDarkMode(!isDarkMode);
  };

  const handleQuestTrigger = (pointId: number, zoneName: string) => {
    // Al llegar a CUALQUIER punto (<10m), enviamos la señal al Chat (OracleView)
    // para que inicie la narrativa automáticamente.
    setExternalTrigger({
      type: 'QUEST',
      data: { pointId, zoneName }
    });
  };

  const handleRouteEnd = (distance: number, visitedCount: number) => {
    setExternalTrigger({
      type: 'SUMMARY',
      data: { distance, visitedCount }
    });
  };

  const addToast = (message: string, type: 'success' | 'info' | 'warning') => {
    const id = Date.now().toString() + Math.random().toString();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  };

  return (
    <div className={`h-screen flex flex-col transition-colors duration-500 ${isDarkMode ? 'dark bg-[#0a0908]' : 'bg-[#fdfcfb]'}`}>
      <nav className="h-16 flex-shrink-0 z-[150] bg-white/90 dark:bg-[#1a1816]/95 backdrop-blur-md border-b border-stone-200 dark:border-stone-800 px-4 md:px-8 flex justify-between items-center shadow-md">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 bg-amber-950 dark:bg-amber-600 rounded-xl flex items-center justify-center font-black text-white text-xl shadow-xl rotate-2">I</div>
          <div className="hidden xs:block">
            <h1 className="cinzel text-[13px] font-black tracking-tighter text-amber-950 dark:text-amber-400 leading-none">INDIBIL_IA</h1>
            <p className="text-[7px] font-black uppercase tracking-[0.4em] text-amber-700 dark:text-amber-500 mt-1">ULLASTRET CORE</p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <button 
            onClick={toggleTheme} 
            className="p-3 rounded-xl bg-amber-50 dark:bg-amber-900/40 border-2 border-amber-950/40 dark:border-amber-400/30 text-amber-950 dark:text-amber-300 hover:scale-110 transition-all shadow-md active:scale-95"
            title="Toggle Theme"
          >
            {isDarkMode ? (
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364-6.364l-.707.707M6.343 17.657l-.707.707m12.728 0l-.707-.707M6.343 6.343l-.707-.707m12.728 0A9 9 0 115.636 5.636m12.728 12.728L12 12"/></svg>
            ) : (
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"/></svg>
            )}
          </button>
          
          <button 
            onClick={toggleLanguage} 
            className="px-5 py-2.5 rounded-xl bg-white dark:bg-stone-800 border-2 border-stone-200 dark:border-stone-700 text-[10px] font-black text-amber-950 dark:text-amber-400 uppercase tracking-widest shadow-sm hover:border-amber-950 active:scale-95 transition-all"
          >
            {language}
          </button>
          
          <button 
            onClick={() => setIsMenuOpen(true)} 
            className="p-3.5 rounded-xl bg-amber-950 dark:bg-amber-700 text-white shadow-xl hover:scale-105 active:scale-95 transition-all"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M4 6h16M4 12h16m-7 6h7"/></svg>
          </button>
        </div>
      </nav>

      <main className="flex-1 overflow-hidden relative">
        <OracleView 
          language={language} 
          isDarkMode={isDarkMode} 
          externalTrigger={externalTrigger}
          onTriggerHandled={() => setExternalTrigger(null)}
          onAddToast={addToast}
        />
      </main>
      <SidebarMenu 
        isOpen={isMenuOpen} 
        onClose={() => setIsMenuOpen(false)} 
        language={language} 
        isDarkMode={isDarkMode} 
        onQuestTrigger={handleQuestTrigger}
        onRouteEnd={handleRouteEnd}
        onAddToast={addToast}
      />

      <div className="fixed bottom-20 left-1/2 transform -translate-x-1/2 z-[9999] flex flex-col gap-2 w-full max-w-sm px-4 pointer-events-none">
        {toasts.map(t => (
          <div key={t.id} className={`p-4 rounded-xl shadow-2xl backdrop-blur-md border animate-in slide-in-from-bottom-5 fade-in duration-300 pointer-events-auto flex items-center gap-3 ${
            t.type === 'success' ? 'bg-green-100/90 dark:bg-green-900/90 border-green-200 dark:border-green-800 text-green-900 dark:text-green-100' :
            t.type === 'warning' ? 'bg-orange-100/90 dark:bg-orange-900/90 border-orange-200 dark:border-orange-800 text-orange-900 dark:text-orange-100' :
            'bg-blue-100/90 dark:bg-blue-900/90 border-blue-200 dark:border-blue-800 text-blue-900 dark:text-blue-100'
          }`}>
             <div className={`w-2 h-2 rounded-full ${t.type === 'success' ? 'bg-green-500' : t.type === 'warning' ? 'bg-orange-500' : 'bg-blue-500'}`} />
             <span className="text-xs font-bold leading-tight">{t.message}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default App;
