
import React from 'react';
import { Language } from '../types';

interface Props {
  language: Language;
  isDarkMode?: boolean;
}

const ReportView: React.FC<Props> = ({ language, isDarkMode }) => {
  const content = {
    CAT: {
      title: 'EL DESPERTAR DE LA MEMÒRIA',
      introTitle: 'I. Títol i "High Concept"',
      introText: "INDIBIL_IA no és una visita guiada; és una fractura en el temps. Proposem un canvi de paradigma: transitar de la contemplació passiva a la conversa activa.",
      narrative: "A través d'IA generativa entrenada amb el corpus científic del MAC-Ullastret, el jaciment es converteix en un interlocutor. Connectem emocionalment el visitant amb el seu patrimoni mitjançant una narrativa transmedia on el passat ja no és silenciós, sinó una entitat que dialoga i evolució.",
      phases: "Metodologia i Fases",
      phaseList: [
        { title: 'Fase 1: La Crida', desc: 'Recepció amb "Arqueòleg del Futur" i entrega de tauletes RA (Realitat Augmentada).' },
        { title: 'Fase 2: La Recollida', desc: 'Gymkhana tecnopedagògica segmentada: recerca de punts calents al jaciment per alimentar l\'IA.' },
        { title: 'Fase 3: L\'Oracle Latent', desc: 'Diàleg interactiu directe amb l\'IA INDIBIL_IA a la zona sacra per resoldre dubtes històrics.' },
        { title: 'Fase 4: Visualització', desc: 'Mapping generatiu sobre la muralla ciclopía per a la catarsi final de l\'experiència.' }
      ],
      objectives: "III. Definició d'Objectius",
      objList: [
        { title: 'Conceptuals', desc: "Aprendre sobre l'urbanisme indiketa, el sistema de sitges i el comerç portuari fluvial (segles tercer i segon abans de Crist)." },
        { title: 'Afectius', desc: "Generar empatia històrica mitjançant la veu propera d'una entitat que personifica la memòria local." }
      ]
    },
    CAS: {
      title: 'EL DESPERTAR DE LA MEMORIA',
      introTitle: 'I. Título y "High Concept"',
      introText: "INDIBIL_IA no es una visita guiada; es una fractura en el tiempo. Proponemos un cambio de paradigma: transitar de la contemplación pasiva a la conversación activa.",
      narrative: "A través de IA generativa entrenada con el corpus científico del MAC-Ullastret, el yacimiento se convierte en un interlocutor. Conectamos emocionalmente al visitante con su patrimonio mediante una narrativa transmedia donde el pasado ya no es silencioso, sino una entidad que dialoga y evoluciona.",
      phases: "Metodología y Fases",
      phaseList: [
        { title: 'Fase 1: La Llamada', desc: 'Recepción con "Arqueólogo del Futuro" y entrega de tabletas RA (Realidad Aumentada).' },
        { title: 'Fase 2: La Recolección', desc: 'Gymkhana tecnopedagógica segmentada: búsqueda de puntos calientes en el yacimiento para alimentar la IA.' },
        { title: 'Fase 3: El Oráculo Latente', desc: 'Diálogo interactivo directo con la IA INDIBIL_IA en la zona sacra para resolver dudas históricas.' },
        { title: 'Fase 4: Visualización', desc: 'Mapping generativo sobre la muralla ciclópea para la catarsis final de la experiencia.' }
      ],
      objectives: "III. Definición de Objetivos",
      objList: [
        { title: 'Conceptuales', desc: "Aprender sobre el urbanismo indiketa, el sistema de silos y el comercio portuario fluvial (siglos tercero y segundo antes de Cristo)." },
        { title: 'Afectivos', desc: "Generar empatía histórica mediante la voz cercana de una entidad que personifica la memoria local." }
      ]
    }
  }[language];

  return (
    <div className={`max-w-full leading-relaxed transition-colors duration-300 ${isDarkMode ? 'text-stone-300' : 'text-[#1a0f0a]'}`}>
      <header className={`mb-12 border-b-2 pb-8 text-center ${isDarkMode ? 'border-stone-800' : 'border-stone-300'}`}>
        <h1 className="text-3xl font-black mb-4 text-amber-900 dark:text-amber-500 uppercase tracking-widest cinzel">INDIBIL_IA</h1>
        <p className={`text-md italic font-bold ${isDarkMode ? 'text-stone-500' : 'text-stone-600'}`}>{content.title}</p>
      </header>

      <div className={`p-6 rounded-3xl shadow-xl border-2 transition-all duration-300 ${isDarkMode ? 'bg-[#1e1d1b] border-amber-900/20' : 'bg-white border-stone-200'}`}>
        <section className="mb-10">
          <h2 className="text-sm font-black mb-4 text-amber-950 dark:text-amber-500 uppercase tracking-widest border-l-4 border-amber-900 pl-3 cinzel">{content.introTitle}</h2>
          <p className="text-md italic border-b border-stone-200 dark:border-stone-800 pb-4 mb-4 font-black text-amber-950 dark:text-amber-300">
            {content.introText}
          </p>
          <p className="text-[11px] leading-loose font-bold">
            {content.narrative}
          </p>
        </section>

        <section className="mb-10">
          <h2 className="text-sm font-black mb-6 text-amber-950 dark:text-amber-500 uppercase tracking-widest border-l-4 border-amber-900 pl-3 cinzel">
            {content.phases}
          </h2>
          <div className="space-y-3">
            {content.phaseList.map((phase, i) => (
              <div key={i} className={`p-4 rounded-xl border transition-all ${isDarkMode ? 'bg-stone-800/40 border-amber-900/10' : 'bg-stone-50 border-stone-200'}`}>
                <h3 className="text-amber-900 dark:text-amber-400 font-black mb-1 uppercase text-[10px] tracking-widest">{phase.title}</h3>
                <p className={`text-[10px] font-bold ${isDarkMode ? 'text-stone-400' : 'text-stone-700'}`}>{phase.desc}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="mb-4">
          <h2 className="text-sm font-black mb-4 text-amber-950 dark:text-amber-500 uppercase tracking-widest border-l-4 border-amber-900 pl-3 cinzel">{content.objectives}</h2>
          <div className="grid grid-cols-1 gap-3">
            {content.objList.map((obj, i) => (
              <div key={i} className={`p-4 rounded-xl border ${isDarkMode ? 'bg-amber-950/10 border-amber-900/20' : 'bg-amber-50 border-amber-200'}`}>
                <h4 className="font-black text-amber-900 dark:text-amber-500 text-[9px] mb-1 uppercase tracking-widest">{obj.title}</h4>
                <p className="text-[10px] font-bold">{obj.desc}</p>
              </div>
            ))}
          </div>
        </section>
      </div>

      <footer className="mt-12 text-center text-[8px] uppercase tracking-[0.4em] font-black text-stone-500">
        <p>© 2024 - UOC - PATRIMONI ARQUEOLÒGIC</p>
      </footer>
    </div>
  );
};

export default ReportView;
