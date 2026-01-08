
import React, { useState, useEffect, useRef } from 'react';
import { Challenge, Language } from '../types';

interface Props {
    challenge: Challenge;
    language: Language;
    onSuccess: () => void;
    onClose: () => void; // Para permitir salir si se atasca
}

const ChallengeView: React.FC<Props> = ({ challenge, language, onSuccess, onClose }) => {
    const [status, setStatus] = useState<'IDLE' | 'LISTENING' | 'SUCCESS' | 'ERROR'>('IDLE');
    const [transcript, setTranscript] = useState('');
    const [epigraphyInput, setEpigraphyInput] = useState<string[]>([]);
    const recognitionRef = useRef<any>(null);

    // --- PASSWORD CHALLENGE LOGIC ---
    const startListening = () => {
        const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
        if (!SpeechRecognition) {
            alert('Speech API not supported in this browser');
            return;
        }

        const recognition = new SpeechRecognition();
        recognition.lang = language === 'CAT' ? 'ca-ES' : 'es-ES';
        recognition.continuous = false;
        recognition.interimResults = false;
        recognitionRef.current = recognition;

        setStatus('LISTENING');
        setTranscript('');

        recognition.onresult = (event: any) => {
            const result = event.results[0][0].transcript.toLowerCase();
            setTranscript(result);
            checkPassword(result);
        };

        recognition.onerror = () => {
            setStatus('ERROR');
            setTimeout(() => setStatus('IDLE'), 2000);
        };

        recognition.onend = () => {
            if (status !== 'SUCCESS') setStatus('IDLE');
        };

        recognition.start();
    };

    const checkPassword = (text: string) => {
        if (!challenge.passwordData) return;
        
        const matches = challenge.passwordData.phoneticMatches;
        const isValid = matches.some(match => text.includes(match));

        if (isValid) {
            setStatus('SUCCESS');
            setTimeout(onSuccess, 1500); // Wait a bit to show success state
        } else {
            setStatus('ERROR');
            setTimeout(() => setStatus('IDLE'), 2000);
        }
    };

    // --- EPIGRAPHY CHALLENGE LOGIC ---
    const handleSymbolClick = (letter: string) => {
        const newInput = [...epigraphyInput, letter];
        setEpigraphyInput(newInput);
        
        if (challenge.epigraphyData) {
            const target = challenge.epigraphyData.targetSequence;
            
            // Check if match so far
            const isMatchSoFar = newInput.every((char, idx) => char === target[idx]);
            
            if (!isMatchSoFar) {
                // Wrong move
                setStatus('ERROR');
                setTimeout(() => {
                    setEpigraphyInput([]);
                    setStatus('IDLE');
                }, 500);
                return;
            }

            if (newInput.length === target.length) {
                setStatus('SUCCESS');
                setTimeout(onSuccess, 1500);
            }
        }
    };

    return (
        <div className="absolute inset-0 z-[200] bg-stone-900/95 backdrop-blur-xl flex flex-col items-center justify-center p-6 text-center animate-in fade-in duration-500">
            <button 
                onClick={onClose}
                className="absolute top-4 right-4 p-2 text-stone-400 hover:text-white"
            >
                ✕
            </button>

            <div className="mb-8">
                <span className="inline-block px-3 py-1 bg-amber-600 text-white text-[10px] font-black uppercase tracking-widest rounded-full mb-4 animate-pulse">
                    {challenge.type === 'PASSWORD' ? '🎤 Audio Challenge' : '🧩 Puzzle Challenge'}
                </span>
                <h2 className="cinzel text-2xl font-black text-amber-500 mb-2">
                    {language === 'CAT' ? challenge.title.CAT : challenge.title.CAS}
                </h2>
                <p className="text-stone-300 text-sm max-w-xs mx-auto">
                    {language === 'CAT' ? challenge.description.CAT : challenge.description.CAS}
                </p>
            </div>

            {/* UI FOR PASSWORD CHALLENGE */}
            {challenge.type === 'PASSWORD' && challenge.passwordData && (
                <div className="flex flex-col items-center gap-6 w-full max-w-sm">
                    <div className="bg-stone-800 p-6 rounded-2xl border border-stone-700 w-full">
                        <p className="text-4xl font-black text-white tracking-[0.5em] mb-2 font-mono">
                            {challenge.passwordData.targetWord.toUpperCase()}
                        </p>
                        <p className="text-xs text-stone-500 italic">
                            {language === 'CAT' ? challenge.passwordData.hint.CAT : challenge.passwordData.hint.CAS}
                        </p>
                    </div>

                    <button 
                        onClick={startListening}
                        disabled={status === 'SUCCESS'}
                        className={`w-24 h-24 rounded-full flex items-center justify-center transition-all ${
                            status === 'LISTENING' ? 'bg-red-600 scale-110 shadow-[0_0_30px_rgba(220,38,38,0.5)]' :
                            status === 'SUCCESS' ? 'bg-green-600 scale-100' :
                            status === 'ERROR' ? 'bg-stone-700 animate-shake' :
                            'bg-amber-600 hover:scale-105 shadow-xl'
                        }`}
                    >
                        {status === 'LISTENING' ? (
                             <div className="flex gap-1 items-end h-8">
                                <div className="w-1.5 bg-white animate-[music-wave_0.5s_ease-in-out_infinite]" />
                                <div className="w-1.5 bg-white animate-[music-wave_0.7s_ease-in-out_infinite]" />
                                <div className="w-1.5 bg-white animate-[music-wave_0.4s_ease-in-out_infinite]" />
                             </div>
                        ) : status === 'SUCCESS' ? (
                            <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>
                        ) : (
                            <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" /></svg>
                        )}
                    </button>
                    
                    {transcript && (
                        <p className="text-stone-400 text-sm mt-2">"{transcript}"</p>
                    )}
                </div>
            )}

            {/* UI FOR EPIGRAPHY CHALLENGE */}
            {challenge.type === 'EPIGRAPHY' && challenge.epigraphyData && (
                <div className="w-full max-w-sm">
                    {/* Display Area */}
                    <div className="bg-stone-800 p-4 rounded-xl border border-stone-700 mb-6 min-h-[80px] flex items-center justify-center gap-2">
                        {challenge.epigraphyData.targetSequence.map((char, idx) => (
                            <div key={idx} className={`w-10 h-12 flex items-center justify-center border-b-4 text-xl font-bold transition-all ${
                                idx < epigraphyInput.length 
                                    ? 'border-amber-500 text-amber-500' 
                                    : 'border-stone-600 text-stone-700'
                            }`}>
                                {idx < epigraphyInput.length ? epigraphyInput[idx] : '?'}
                            </div>
                        ))}
                    </div>

                    {/* Keypad */}
                    <div className="grid grid-cols-4 gap-3">
                        {challenge.epigraphyData.symbolMap.map((item, idx) => (
                            <button
                                key={idx}
                                onClick={() => handleSymbolClick(item.letter)}
                                className="aspect-square bg-stone-800 hover:bg-stone-700 border-2 border-stone-600 hover:border-amber-900 rounded-lg flex flex-col items-center justify-center active:scale-95 transition-all"
                            >
                                <span className="text-2xl font-serif text-amber-100">{item.symbol}</span>
                                <span className="text-[9px] text-stone-500 font-bold mt-1">{item.letter}</span>
                            </button>
                        ))}
                    </div>
                </div>
            )}

            {status === 'SUCCESS' && (
                <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm animate-in fade-in duration-300">
                    <div className="bg-white text-black p-8 rounded-full animate-bounce">
                        <svg className="w-16 h-16 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ChallengeView;
