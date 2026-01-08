
import React, { useEffect, useRef } from 'react';

interface Props {
  isPlaying: boolean;
  vibe: 'WAR' | 'SACRED' | 'DOMESTIC' | 'WATER' | undefined;
}

const AmbientPlayer: React.FC<Props> = ({ isPlaying, vibe }) => {
  const audioCtxRef = useRef<AudioContext | null>(null);
  const oscRef = useRef<OscillatorNode | null>(null);
  const gainRef = useRef<GainNode | null>(null);
  const lfoRef = useRef<OscillatorNode | null>(null);

  useEffect(() => {
    // Inicializar AudioContext
    const AudioContextClass = (window as any).AudioContext || (window as any).webkitAudioContext;
    if (AudioContextClass) {
      audioCtxRef.current = new AudioContextClass();
      const masterGain = audioCtxRef.current.createGain();
      masterGain.connect(audioCtxRef.current.destination);
      masterGain.gain.value = 0; // Start silent
      gainRef.current = masterGain;
    }
    
    return () => {
      audioCtxRef.current?.close();
    };
  }, []);

  useEffect(() => {
    if (!audioCtxRef.current || !gainRef.current) return;

    if (isPlaying && vibe) {
      // Configurar sonido según Vibe
      const ctx = audioCtxRef.current;
      
      // Detener anterior si existe
      if (oscRef.current) {
        try { oscRef.current.stop(); } catch(e){}
        oscRef.current.disconnect();
      }
      if (lfoRef.current) {
        try { lfoRef.current.stop(); } catch(e){}
        lfoRef.current.disconnect();
      }

      const osc = ctx.createOscillator();
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();

      // Parámetros por Vibe
      if (vibe === 'WAR') {
        // Sonido grave, tenso, viento rudo
        osc.type = 'sawtooth';
        osc.frequency.value = 60; // Bajo
        lfo.type = 'sine';
        lfo.frequency.value = 0.5; // Viento lento
        lfoGain.gain.value = 50; 
      } else if (vibe === 'SACRED') {
        // Místico, agudo, cristalino
        osc.type = 'sine';
        osc.frequency.value = 432; 
        lfo.type = 'triangle';
        lfo.frequency.value = 0.1; 
        lfoGain.gain.value = 10;
      } else if (vibe === 'WATER') {
        // Fluido, burbujeante
        osc.type = 'triangle';
        osc.frequency.value = 200;
        lfo.type = 'sine';
        lfo.frequency.value = 4; // Rápido
        lfoGain.gain.value = 30;
      } else {
        // Domestic - Ruido blanco filtrado (simulado con osciladores inarmónicos)
        osc.type = 'triangle';
        osc.frequency.value = 150;
        lfo.type = 'square';
        lfo.frequency.value = 1; 
        lfoGain.gain.value = 20;
      }

      // Routing: LFO -> Osc Frequency
      lfo.connect(lfoGain);
      lfoGain.connect(osc.frequency);
      osc.connect(gainRef.current);

      osc.start();
      lfo.start();
      
      oscRef.current = osc;
      lfoRef.current = lfo;

      // Fade In
      gainRef.current.gain.setTargetAtTime(0.05, ctx.currentTime, 1);

    } else {
      // Fade Out
      if (gainRef.current) {
         gainRef.current.gain.setTargetAtTime(0, audioCtxRef.current.currentTime, 0.5);
      }
    }
  }, [isPlaying, vibe]);

  return null; // Componente "Invisible" de audio
};

export default AmbientPlayer;
