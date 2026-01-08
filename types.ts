
export type Language = 'CAT' | 'CAS';
export type AgeGroup = 'child' | 'teen' | 'adult';

export interface DilemmaOption {
  text: { CAT: string; CAS: string };
  consequence: { CAT: string; CAS: string };
}

export interface Dilemma {
  title: { CAT: string; CAS: string };
  context: { CAT: string; CAS: string };
  options: {
    A: DilemmaOption;
    B: DilemmaOption;
  };
}

export interface Challenge {
  id: string;
  type: 'PASSWORD' | 'EPIGRAPHY';
  title: { CAT: string; CAS: string };
  description: { CAT: string; CAS: string };
  passwordData?: {
    targetWord: string;
    phoneticMatches: string[];
    hint: { CAT: string; CAS: string };
  };
  epigraphyData?: {
    targetSequence: string[];
    symbolMap: { symbol: string; letter: string }[];
  };
}

export interface QuestionData {
  id: number;
  fase: string;
  zona: {
    CAT: string;
    CAS: string;
  };
  pregunta: {
    CAT: string;
    CAS: string;
  };
  respuestaEsperada: {
    CAT: string;
    CAS: string;
  };
  contexto_experto: string; 
  lat: number;
  lng: number;
  dilemma?: Dilemma;
  challenge?: Challenge;
  audio_vibe?: 'WAR' | 'SACRED' | 'DOMESTIC' | 'WATER';
}

export enum ViewMode {
  REPORT = 'report',
  ORACLE = 'oracle'
}

export interface GroundingChunk {
  uri: string;
  title?: string;
}

export interface Message {
  role: 'user' | 'ia';
  text: string;
  groundingUrls?: GroundingChunk[]; 
  feedback?: 'up' | 'down'; 
}

export interface ToastMessage {
  id: string;
  message: string;
  type: 'success' | 'info' | 'warning';
}
