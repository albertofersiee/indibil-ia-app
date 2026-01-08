
import React, { useState, useEffect, useRef } from 'react';
import { generateOracleResponse, playOracleVoice, stopOracleVoice } from '../services/geminiService';
import { analyticsService } from '../services/analyticsService';
import { QUESTIONS, PREDEFINED_NARRATIVES } from '../constants';
import { Language, Message, GroundingChunk, AgeGroup, Challenge } from '../types';
import { ExternalTrigger } from '../App';
import AmbientPlayer from './AmbientPlayer';
import ChallengeView from './ChallengeView';

interface Props {
  language: Language;
  isDarkMode: boolean;
  onPointChange?: (pointId: string) => void;
  onAddToast: (message: string, type: 'success' | 'info' | 'warning') => void;
  externalTrigger?: ExternalTrigger | null;
  onTriggerHandled?: () => void;
}

const OracleView: React.FC<Props> = ({ language, isDarkMode, onAddToast, externalTrigger, onTriggerHandled }) => {
  const CHAT_STORAGE_KEY = 'indibil_ia_chat_v11';
  const NAME_KEY = 'indibil_user_name';
  const MEMORY_KEY = 'indibil_memory_points';
  const AGE_KEY = 'indibil_user_age';
  
  const [userName] = useState<string>(() => localStorage.getItem(NAME_KEY) || '');
  const [ageGroup, setAgeGroup] = useState<AgeGroup | null>(() => {
    const saved = localStorage.getItem(AGE_KEY);
    return (saved as AgeGroup) || null;
  });
  
  const [messages, setMessages] = useState<Message[]>(() => {
    const saved = localStorage.getItem(CHAT_STORAGE_KEY);
    return saved ? JSON.parse(saved) : [];
  });

  const [memoryPoints, setMemoryPoints] = useState<number[]>(() => {
    return JSON.parse(localStorage.getItem(MEMORY_KEY) || '[]');
  });

  const [fontLevel, setFontLevel] = useState<number>(5);
  const [isTyping, setIsTyping] = useState(false);
  const [thinkingText, setThinkingText] = useState("");
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [currentPointId, setCurrentPointId] = useState<string>("");
  const [userInput, setUserInput] = useState('');
  const [audioQuotaExhausted, setAudioQuotaExhausted] = useState(false);
  const [activeDilemma, setActiveDilemma] = useState<any>(null);
  const [activeChallenge, setActiveChallenge] = useState<Challenge | null>(null);
  const [currentVibe, setCurrentVibe] = useState<'WAR'|'SACRED'|'DOMESTIC'|'WATER'|undefined>(undefined);
  
  const chatEndRef = useRef<HTMLDivElement>(null);
  const typingTimerRef = useRef<any>(null); 
  const stopSignalRef = useRef(false);
  const recognitionRef = useRef<any>(null);
  const transcriptAccumulator = useRef(''); 
  const silenceTimerRef = useRef<any>(null);
  const audioRequestIdRef = useRef<number>(0);

  const t = {
    CAT: {
      itinerary: "-- SELECCIONA PUNT --",
      initialGreeting: "Hola viatger... Sóc INDIBIL_IA, la memòria captiva del líder iber INDÍBIL. Porto segles dormint i ara estic una mica confús, però amb la teva ajuda i les teves preguntes, recuperaré la meva memòria. M'ajudaries amb una primera pregunta sobre el jaciment d'Ullastret?",
      welcomeBack: (name: string) => `Benvingut de nou, ${name}. Continuem recuperant la meva memòria.`,
      ageTitle: "CONFIGURACIÓ DE L'ORACLE",
      ageSubtitle: "Per ajustar el nivell de coneixement, selecciona la teva franja d'edat:",
      ageGroups: {
        child: "MENYS DE 15 ANYS",
        childDesc: "Explorador Júnior",
        teen: "ENTRE 15 I 18 ANYS",
        teenDesc: "Investigador Jove",
        adult: "MÉS DE 18 ANYS",
        adultDesc: "Expert / Adult"
      },
      memoryLabel: "Memòria Recuperada",
      inputPlaceholder: "Parla amb l'història...",
      send: "ENVIAR",
      stop: "PARAR",
      startBtn: "INVOCAR L'ORACLE",
      thinkingPhrase: "Consultant els arxius...",
      micError: "Micròfon no disponible.",
      dilemmaTitle: "⚠️ DECISIÓ DE CAUDILLO",
      resetChatConfirm: "¿Segur que vols esborrar la conversa i començar de nou?",
      audioLimit: "La veu de l'oracle s'ha esgotat. Continuarem la conversa només per text."
    },
    CAS: {
      itinerary: "-- SELECCIONA PUNTO --",
      initialGreeting: "Hola viajero... Soy INDIBIL_IA, la memoria cautiva del líder íbero INDÍBIL. Llevo siglos durmiendo y ahora ando algo confuso, pero con tu ayuda y tus preguntas, recuperaré mi memoria. ¿Me ayudarías con una primera pregunta sobre el yacimiento de Ullastret?",
      welcomeBack: (name: string) => `Bienvenido de nuevo, ${name}. Continuemos recuperando mi memoria.`,
      ageTitle: "CONFIGURACIÓN DEL ORÁCULO",
      ageSubtitle: "Para ajustar el nivel de conocimiento, selecciona tu franja de edad:",
      ageGroups: {
        child: "MENOS DE 15 AÑOS",
        childDesc: "Explorador Júnior",
        teen: "ENTRE 15 Y 18 AÑOS",
        teenDesc: "Investigador Joven",
        adult: "MÁS DE 18 AÑOS",
        adultDesc: "Experto / Adulto"
      },
      memoryLabel: "Memoria Recuperada",
      inputPlaceholder: "Habla con la historia...",
      send: "ENVIAR",
      stop: "PARAR",
      startBtn: "INVOCAR EL ORÁCULO",
      thinkingPhrase: "Consultando los archivos...",
      micError: "Micrófono no disponible.",
      dilemmaTitle: "⚠️ DECISIÓN DE CAUDILLO",
      resetChatConfirm: "¿Seguro que quieres borrar la conversación y empezar de nuevo?",
      audioLimit: "La voz del oráculo se ha agotado. Continuaremos la conversación solo por texto."
    }
  }[language];

  const memoryPercentage = Math.round((memoryPoints.length / QUESTIONS.length) * 100);

  useEffect(() => {
     const checkMemory = () => {
         const saved = JSON.parse(localStorage.getItem(MEMORY_KEY) || '[]');
         if (saved.length !== memoryPoints.length) {
             setMemoryPoints(saved);
         }
     };
     const interval = setInterval(checkMemory, 2000);
     return () => clearInterval(interval);
  }, [memoryPoints.length]);

  useEffect(() => {
    let interval: any;
    if (isTyping) {
        const phrases = language === 'CAT' ? [
            "Consultant els estrats...", "La memòria es desperta...", "Escoltant els ecos del passat...", "Començo a recordar...", "Veig fragments d'història...", "Processant records antics..."
        ] : [
            "Consultando los estratos...", "La memoria se despierta...", "Escuchando los ecos del pasado...", "Empiezo a recordar...", "Veo fragmentos de historia...", "Procesando recuerdos antiguos..."
        ];
        let i = 0;
        setThinkingText(phrases[0]);
        interval = setInterval(() => {
            i = (i + 1) % phrases.length;
            setThinkingText(phrases[i]);
        }, 2000);
    } else {
        setThinkingText("");
    }
    return () => clearInterval(interval);
  }, [isTyping, language]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    localStorage.setItem(CHAT_STORAGE_KEY, JSON.stringify(messages));
  }, [messages, isTyping]); 

  useEffect(() => {
    return () => {
      if (typingTimerRef.current) clearTimeout(typingTimerRef.current);
      if (recognitionRef.current) recognitionRef.current.abort();
      if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
      stopOracleVoice();
    };
  }, []);

  useEffect(() => {
    if (externalTrigger && externalTrigger.type === 'QUEST' && onTriggerHandled) {
      const { pointId, zoneName } = externalTrigger.data;
      handleQuestTrigger(pointId, zoneName);
      onTriggerHandled();
    }
  }, [externalTrigger, onTriggerHandled]);

  const changeFontLevel = (delta: number) => {
    setFontLevel(prev => Math.min(10, Math.max(0, prev + delta)));
  };

  const getFontSizeClass = (level: number) => {
    const sizes = [
      'text-[10px] leading-tight', 'text-[11px] leading-tight', 'text-[12px] leading-normal', 'text-[13px] leading-normal', 'text-[13.5px] leading-relaxed',
      'text-sm leading-relaxed', 'text-[15.5px] leading-relaxed', 'text-[17px] leading-relaxed', 'text-[19px] leading-relaxed', 'text-[21px] leading-relaxed', 'text-[23px] leading-loose'
    ];
    return sizes[level] || 'text-sm leading-relaxed';
  };

  const streamResponse = async (fullText: string, groundingUrls?: GroundingChunk[]) => {
    if (!fullText) {
        setIsTyping(false);
        return;
    }
    
    stopOracleVoice();
    const currentRequestId = Date.now();
    audioRequestIdRef.current = currentRequestId;

    addMessage('ia', '', groundingUrls);
    
    let audioDuration = 0;
    if (!audioQuotaExhausted && !stopSignalRef.current) {
        setIsSpeaking(true);
        audioDuration = await playOracleVoice(fullText, () => {
            if (audioRequestIdRef.current === currentRequestId) setIsSpeaking(false);
        });
        
        if (audioRequestIdRef.current !== currentRequestId) {
           stopOracleVoice();
           return; 
        }

        if (audioDuration === -1) {
            setIsSpeaking(false);
            setAudioQuotaExhausted(true);
            onAddToast(t.audioLimit, 'warning');
            audioDuration = 0; 
        }
    }
    
    setIsTyping(false);
    let charDelay = 30; 
    if (audioDuration > 0 && fullText.length > 0) {
      charDelay = ((audioDuration * 1000) * 0.98) / fullText.length;
      if (charDelay < 10) charDelay = 10;
    } else {
       charDelay = 20; 
    }

    let currentIndex = 0;
    const typeLoop = () => {
      if (stopSignalRef.current || audioRequestIdRef.current !== currentRequestId) return;
      setMessages(prev => {
        const newArr = [...prev];
        const lastIndex = newArr.length - 1;
        if (lastIndex >= 0 && newArr[lastIndex].role === 'ia') {
          newArr[lastIndex] = { ...newArr[lastIndex], text: fullText.substring(0, currentIndex + 1) };
        }
        return newArr;
      });
      currentIndex++;
      if (currentIndex < fullText.length) {
        typingTimerRef.current = setTimeout(typeLoop, charDelay);
      }
    };
    typeLoop();
  };

  const handleQuestTrigger = async (pointId: number, zoneName: string) => {
    handleStop();
    setActiveDilemma(null); 
    setActiveChallenge(null);
    setTimeout(async () => {
      setCurrentPointId(pointId.toString());
      const q = QUESTIONS.find(p => p.id === pointId);
      if (!q) return;
      stopSignalRef.current = false;
      setCurrentVibe(q.audio_vibe);
      if (q.challenge) { setActiveChallenge(q.challenge); return; }
      const narrative = PREDEFINED_NARRATIVES[pointId];
      let triggerText = narrative ? (language === 'CAT' ? narrative.pregunta_detonante.CAT : narrative.pregunta_detonante.CAS) : (language === 'CAT' ? `Explica'm detalls sobre: ${zoneName}.` : `Explícame detalles sobre: ${zoneName}.`);
      addMessage('user', triggerText);
      await processUserMessage(triggerText, pointId.toString());
    }, 100);
  };

  const handleChallengeSuccess = async () => {
      if (!activeChallenge) return;
      const successMsg = language === 'CAT' ? activeChallenge.successMessage.CAT : activeChallenge.successMessage.CAS;
      setActiveChallenge(null);
      setIsTyping(true);
      setTimeout(() => { stopSignalRef.current = false; streamResponse(successMsg); }, 500);
  };

  const addMessage = (role: 'user' | 'ia', text: string, groundingUrls?: GroundingChunk[]) => {
    setMessages(prev => [...prev, { role, text, groundingUrls }]);
  };

  const processUserMessage = async (text: string, pointId: string) => {
    stopOracleVoice();
    setIsTyping(true); 
    const pointData = QUESTIONS.find(q => q.id === parseInt(pointId));
    const context = pointData ? (language === 'CAT' ? pointData.zona.CAT : pointData.zona.CAS) : "";
    const expertContext = pointData ? pointData.contexto_experto : "";
    let variantContext = "";
    const narrative = PREDEFINED_NARRATIVES[parseInt(pointId)];
    if (narrative) {
        const variants = language === 'CAT' ? narrative.variantes.CAT : narrative.variantes.CAS;
        variantContext = variants[Math.floor(Math.random() * variants.length)];
    }
    const combinedContext = `${context}. ${expertContext}. [DATO MEMORIA]: ${variantContext}`;
    const { text: responseText, groundingUrls } = await generateOracleResponse(text, language, ageGroup || 'adult', userName, messages, combinedContext);
    if (stopSignalRef.current) { setIsTyping(false); return; }
    await streamResponse(responseText, groundingUrls);
  };

  const handleSend = async () => {
    if (!userInput.trim() || !ageGroup || isSpeaking) return;
    const text = userInput;
    setUserInput('');
    addMessage('user', text);
    stopSignalRef.current = false; 
    await processUserMessage(text, currentPointId);
  };

  const handleStop = () => {
    stopOracleVoice();
    setIsSpeaking(false);
    stopSignalRef.current = true;
    setIsTyping(false);
    if (typingTimerRef.current) clearTimeout(typingTimerRef.current);
    if (isListening && recognitionRef.current) { recognitionRef.current.stop(); setIsListening(false); }
  };

  const toggleListening = () => {
    if (isSpeaking) {
        stopOracleVoice();
        setIsSpeaking(false);
    }
    if (isListening) {
      if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
      recognitionRef.current?.stop();
      return;
    }
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) { onAddToast(t.micError, 'warning'); return; }
    stopOracleVoice();
    const recognition = new SpeechRecognition();
    recognition.lang = language === 'CAT' ? 'ca-ES' : 'es-ES';
    recognition.continuous = true; 
    recognition.interimResults = true;
    recognitionRef.current = recognition;
    recognition.onstart = () => { setIsListening(true); transcriptAccumulator.current = ''; setUserInput(''); };
    recognition.onend = () => {
        setIsListening(false);
        const finalText = transcriptAccumulator.current.trim();
        if (finalText) {
            setUserInput('');
            addMessage('user', finalText);
            stopSignalRef.current = false;
            processUserMessage(finalText, currentPointId);
        }
    };
    recognition.onerror = () => { setIsListening(false); };
    recognition.onresult = (event: any) => {
      let fullTranscript = '';
      for (let i = 0; i < event.results.length; i++) {
        fullTranscript += event.results[i][0].transcript;
      }
      transcriptAccumulator.current = fullTranscript;
      setUserInput(fullTranscript); 
      if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
      // AUMENTADO A 2.5 SEGUNDOS PARA EVITAR CORTES PREMATUROS
      silenceTimerRef.current = setTimeout(() => {
          if (recognitionRef.current) recognitionRef.current.stop();
      }, 2500);
    };
    recognition.start();
  };

  const handleAgeSelect = (group: AgeGroup) => {
    setAgeGroup(group);
    localStorage.setItem(AGE_KEY, group);
    if (messages.length === 0) {
        setIsTyping(true); 
        setTimeout(() => streamResponse(t.initialGreeting), 500);
    } else {
        streamResponse(t.welcomeBack(userName || (language==='CAT'?'Viatger':'Viajero')));
    }
  };

  if (!ageGroup) {
    return (
      <div className="flex flex-col h-full items-center justify-center p-6 bg-stone-100 dark:bg-[#0a0908] text-center">
        <h2 className="cinzel text-2xl font-black text-amber-950 dark:text-amber-500 mb-2">{t.ageTitle}</h2>
        <p className="text-sm text-stone-600 dark:text-stone-400 mb-8 max-w-xs">{t.ageSubtitle}</p>
        <div className="w-full max-w-sm space-y-4">
          {(['child', 'teen', 'adult'] as AgeGroup[]).map((group) => (
             <button key={group} onClick={() => handleAgeSelect(group)} className="w-full p-5 rounded-2xl border-2 border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 hover:border-amber-500 hover:bg-amber-50 dark:hover:bg-amber-900/20 transition-all group">
                <div className="text-left">
                    <span className="block text-[10px] font-black uppercase tracking-widest text-amber-900 dark:text-amber-500 mb-1">{t.ageGroups[group]}</span>
                    <span className="block text-sm font-bold text-stone-700 dark:text-stone-300">{t.ageGroups[`${group}Desc` as keyof typeof t.ageGroups]}</span>
                </div>
             </button>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full relative">
      <AmbientPlayer isPlaying={!!currentVibe} vibe={currentVibe} />
      {activeChallenge && <ChallengeView challenge={activeChallenge} language={language} onSuccess={handleChallengeSuccess} onClose={() => setActiveChallenge(null)} />}
      <div className="bg-white/90 dark:bg-[#1a1816]/90 backdrop-blur-sm border-b border-stone-200 dark:border-stone-800 p-4 sticky top-0 z-20 shadow-sm">
        <div className="flex justify-between items-center text-xs font-black uppercase tracking-widest text-stone-500 mb-2">
           <span>{t.memoryLabel}</span>
           <span className="text-amber-700 dark:text-amber-500">{memoryPoints.length} / {QUESTIONS.length}</span>
        </div>
        <div className="h-2 w-full bg-stone-200 dark:bg-stone-800 rounded-full overflow-hidden mb-4">
           <div className="h-full bg-gradient-to-r from-amber-700 to-amber-500 transition-all duration-1000 ease-out" style={{ width: `${memoryPercentage}%` }} />
        </div>
        <div className="flex gap-2 items-center">
            <select value={currentPointId} onChange={(e) => { const val = e.target.value; if (val) { const q = QUESTIONS.find(q => q.id === parseInt(val)); if (q) handleQuestTrigger(q.id, language === 'CAT' ? q.zona.CAT : q.zona.CAS); } }} className="flex-1 bg-stone-100 dark:bg-stone-900 border-none rounded-xl p-3 text-xs font-bold text-stone-700 dark:text-stone-300 outline-none focus:ring-2 focus:ring-amber-900/20">
              <option value="">{t.itinerary}</option>
              {QUESTIONS.map(q => <option key={q.id} value={q.id}>{q.id}. {language === 'CAT' ? q.zona.CAT : q.zona.CAS}</option>)}
            </select>
            <div className="flex items-center gap-1 bg-stone-100 dark:bg-stone-900 rounded-xl p-1 border border-stone-200 dark:border-stone-800">
                <button onClick={() => changeFontLevel(-1)} className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-stone-200 dark:hover:bg-stone-800 text-stone-600 dark:text-stone-400 font-bold transition-colors disabled:opacity-30" disabled={fontLevel <= 0}><span className="text-xs font-black">A-</span></button>
                <div className="w-4 text-center text-[10px] font-black text-amber-900 dark:text-amber-500 select-none">{fontLevel}</div>
                <button onClick={() => changeFontLevel(1)} className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-stone-200 dark:hover:bg-stone-800 text-stone-600 dark:text-stone-400 font-bold transition-colors disabled:opacity-30" disabled={fontLevel >= 10}><span className="text-sm font-black">A+</span></button>
            </div>
        </div>
      </div>
      <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar bg-stone-50 dark:bg-[#0c0a09]">
        {messages.map((msg, idx) => (
          <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[90%] p-4 rounded-2xl shadow-sm transition-all duration-300 ${getFontSizeClass(fontLevel)} ${msg.role === 'user' ? 'bg-amber-100 dark:bg-amber-900/40 text-amber-950 dark:text-amber-100 rounded-tr-sm' : 'bg-white dark:bg-[#1c1917] text-stone-800 dark:text-stone-200 border border-stone-200 dark:border-stone-800 rounded-tl-sm'}`}>
              {msg.text}
              {msg.groundingUrls && msg.groundingUrls.length > 0 && (
                <div className="mt-3 pt-3 border-t border-stone-200 dark:border-stone-700 animate-in fade-in duration-1000">
                  <p className="text-[9px] font-black uppercase text-stone-400 mb-2">Fonts:</p>
                  <div className="flex flex-wrap gap-2">{msg.groundingUrls.map((url, i) => <a key={i} href={url.uri} target="_blank" rel="noreferrer" className="text-[10px] text-blue-600 dark:text-blue-400 underline truncate max-w-[150px] block">{url.title || 'Font'}</a>)}</div>
                </div>
              )}
            </div>
          </div>
        ))}
        {isTyping && (
          <div className="flex justify-start">
             <div className="bg-white dark:bg-[#1c1917] p-4 rounded-2xl rounded-tl-sm border border-stone-200 dark:border-stone-800 flex items-center gap-3">
                <div className="flex gap-1">
                    <div className="w-2 h-2 bg-amber-600 rounded-full animate-bounce" style={{ animationDelay: '0s' }} />
                    <div className="w-2 h-2 bg-amber-600 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }} />
                    <div className="w-2 h-2 bg-amber-600 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }} />
                </div>
                <span className="text-xs text-stone-500 italic animate-pulse">{thinkingText}</span>
             </div>
          </div>
        )}
        <div ref={chatEndRef} />
      </div>
      <div className="p-4 bg-white dark:bg-[#1a1816] border-t border-stone-200 dark:border-stone-800">
        <div className="flex gap-2 items-center">
           <button onClick={toggleListening} disabled={!!activeChallenge} className={`p-4 rounded-xl shadow-md transition-all active:scale-95 flex items-center justify-center overflow-hidden relative ${isListening ? 'bg-red-500 text-white w-14' : 'bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-400 w-14'}`}>
              {isListening ? (
                <div className="flex gap-0.5 items-end h-5">
                   <div className="w-1 bg-white animate-[music-wave_0.5s_ease-in-out_infinite]" />
                   <div className="w-1 bg-white animate-[music-wave_0.7s_ease-in-out_infinite]" />
                   <div className="w-1 bg-white animate-[music-wave_0.4s_ease-in-out_infinite]" />
                </div>
              ) : (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" /></svg>
              )}
           </button>
           <input type="text" value={userInput} onChange={(e) => setUserInput(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && handleSend()} placeholder={t.inputPlaceholder} className="flex-1 bg-stone-100 dark:bg-stone-800 text-stone-900 dark:text-stone-100 p-4 rounded-xl outline-none focus:ring-2 focus:ring-amber-900/30 text-sm" disabled={isTyping || isSpeaking || !!activeChallenge} />
           {isSpeaking ? (
             <button onClick={handleStop} className="p-4 bg-red-600 text-white rounded-xl shadow-md hover:bg-red-700 active:scale-95 transition-all"><svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M6 6h12v12H6z" /></svg></button>
           ) : (
             <button onClick={handleSend} disabled={!userInput.trim() || isTyping || !!activeChallenge} className="p-4 bg-amber-950 dark:bg-amber-700 text-white rounded-xl shadow-md hover:bg-amber-900 active:scale-95 transition-all disabled:opacity-50 disabled:scale-100"><svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 12h14M12 5l7 7-7 7" /></svg></button>
           )}
        </div>
      </div>
    </div>
  );
};

export default OracleView;
