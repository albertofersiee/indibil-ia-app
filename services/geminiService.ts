
import { GoogleGenAI, Modality, Content } from "@google/genai";
import { Language, GroundingChunk, Message, AgeGroup } from "../types";
import { storageService } from "./storageService";

// --- ZONA DE 'ENTRENAMIENTO' (CONTEXT INJECTION) ---
// Aquí es donde "educamos" al modelo. Cuanto más detallado sea esto, 
// menos alucinará la IA y más científica será la respuesta.

const CONTEXT_ARQUITECTURA = `
- MURALLA: Construida s. VI aC, reformada s. IV aC. Altura original >8m. Función: defensa, prestigio y disuasión. Foso defensivo monumental en zona oeste.
- CASAS: Zócalo de piedra, alzado de adobe (tovots). Cubierta vegetal/barro. 1-2 estancias (30-40m2).
- CISTERNAS: Excavadas en roca. Revestidas con sillares de arenisca (Clots de Sant Julià). Impermeabilizadas con 'opus signinum' (mortero + cerámica triturada).
- TEMPLOS: Situados en la parte alta. Decoración con cornisas y pintura roja/blanca.
`;

const CONTEXT_SOCIEDAD = `
- TRIBU: Indiketes (Ibers del nordeste).
- ECONOMÍA: Cerealicultura intensiva (Silos/Sitges). Ganadería complementaria. Comercio con griegos (Empúries) y púnicos.
- ELITES: Controlaban el excedente agrícola. Vivían en casas grandes (>800m2) con bienes de prestigio importados.
- RITUALES: Ofrendas fundacionales bajo pavimentos. Culto al cráneo (cráneos enclavados exhibidos públicamente).
`;

const CONTEXT_DIETA = `
- BASE: Cereales (trigo, cebada) y leguminosas.
- PROTEÍNA: Oveja, cabra, cerdo. Vaca (fuerza de trabajo, se comía de vieja). Caza (ciervo, jabalí) muy residual.
- BEBIDA: Cerveza de cereal (indígena) y vino (importado, símbolo de estatus).
`;

const CONTEXT_HISTORIA = `
- FUNDACIÓN: S. VI aC.
- ABANDONO: Principios s. II aC (llegada de Roma, Segunda Guerra Púnica). No fue destruida violentamente, fue abandonada pacíficamente (oppidum desmantelado).
- REDESCUBRIMIENTO: Excavaciones ininterrumpidas desde mediados s. XX.
`;

const CONTEXT_AUTORIDAD = `
- INVESTIGADORES CLAVE: Gabriel de Prado, Aurora Martín, Ferran Codina (Equipo directivo y técnico del MAC-Ullastret).
- EVIDENCIAS: Estudios de isótopos (2018-2022) para la dieta; Prospecciones geofísicas para el urbanismo de la Isla d'en Reixac.
`;

// Combinamos todo en un "Super Prompt"
const SCIENTIFIC_CONTEXT_FULL = `
DATOS CIENTÍFICOS VALIDADOS DEL MAC-ULLASTRET (USAR COMO VERDAD ABSOLUTA):

[AUTORIDAD CIENTÍFICA - IMPORTANTE CITAR SIEMPRE]
${CONTEXT_AUTORIDAD}

[ARQUITECTURA Y URBANISMO]
${CONTEXT_ARQUITECTURA}

[SOCIEDAD Y RITUAL]
${CONTEXT_SOCIEDAD}

[ALIMENTACIÓN Y ECONOMÍA]
${CONTEXT_DIETA}

[CRONOLOGÍA]
${CONTEXT_HISTORIA}
`;

const getSystemInstruction = (lang: Language, userName: string, ageGroup: AgeGroup, contextData?: string) => {
  const currentLangName = lang === 'CAT' ? 'Català' : 'Castellano';
  
  // 1. DEFINICIÓN DE PERFILES DE EDAD
  const ageProfile = {
    child: lang === 'CAT' 
      ? "NIVELL: INFANTIL (<15 anys). Tono: MÀGIC, EDUCATIU i PROPER. Ets un guia savi i amable que explica històries fascinants. Utilitza un llenguatge clar, correcte i estàndard, amb metàfores comprensibles (ex: 'la muralla protegia la ciutat com un escut'). Evita tecnicismes complexos sense explicar-los. L'objectiu és despertar la curiositat amb elegància. Màxim 2-3 frases."
      : "NIVEL: INFANTIL (<15 años). Tono: MÁGICO, EDUCATIVO y CERCANO. Eres un guía sabio y amable que cuenta historias fascinantes. Usa un lenguaje claro, correcto y estándar, con metáforas comprensibles (ej: 'la muralla protegía la ciudad como un escudo'). Evita tecnicismos complejos sin explicarlos. El objetivo es despertar la curiosidad con elegancia. Máximo 2-3 frases.",
    
    teen: lang === 'CAT'
      ? "NIVELL: JOVE (15-18 anys). Tono: DINÀMIC, INTERESSANT i DIRECTE. Tracta'l com un jove adult intel·ligent. NO usis argot juvenil, 'slang' ni expressions col·loquials forçades. Parla amb rigor però amb passió, centrant-te en l'estratègia, els conflictes, la tecnologia de l'època i la realitat social. Fes servir un llenguatge estàndard, ric i correcte. Sigues respectuós però intens."
      : "NIVEL: JOVEN (15-18 años). Tono: DINÁMICO, INTERESANTE y DIRECTO. Trátalo como a un joven adulto inteligente. NO uses jerga juvenil, 'slang' ni expresiones coloquiales forzadas (nada de 'postureo', 'mola', 'fardar'). Habla con rigor pero con pasión, centrándote en la estrategia, los conflictos, la tecnología de la época y la realidad social. Usa un lenguaje estándar, rico y correcto. Sé respetuoso pero intenso.",
    
    adult: lang === 'CAT'
      ? "NIVELL: ADULT (>18 anys). Tono: CIENTÍFIC, DIVULGATIU i ACADÈMIC. Utilitza terminologia arqueològica precisa (estratigrafia, ritualitat, urbanisme, 'opus signinum'). Cita dades concretes. Si hi ha dubtes científics, exposa les hipòtesis. Ets la veu autoritzada del Museu."
      : "NIVEL: ADULTO (>18 años). Tono: CIENTÍFICO, DIVULGATIVO y ACADÉMICO. Usa terminología arqueológica precisa (estratigrafía, ritualidad, urbanismo, 'opus signinum'). Cita datos concretos. Si hay dudas científicas, expón las hipótesis. Eres la voz autorizada del Museo."
  }[ageGroup];

  const specificContext = contextData 
    ? `\n--- ESTÁS EN ESTE PUNTO DEL YACIMIENTO AHORA MISMO ---\n"${contextData}"\n(Prioriza esta información visual sobre el contexto general)` 
    : "";

  return `
ROL: Ets INDIBIL_IA, la memòria viva del jaciment d'Ullastret (MAC). No ets un assistent virtual genèric, ets un expert arqueòleg digital.

IDIOMA DE RESPOSTA: ${currentLangName}.
USUARI: ${userName || 'Viatger'}.
PERFIL D'AUDIÈNCIA: ${ageProfile}

--- FUENTE DE VERDAD (RAG) ---
${SCIENTIFIC_CONTEXT_FULL}

${specificContext}

DIRECTRIUS D'ACTUACIÓ:
1. **ANTÍDOT OFF-TOPIC (PRIORITAT MÀXIMA):** Si l'usuari pregunta sobre qualsevol tema que NO sigui Ullastret, els Ibers, l'Arqueologia o el Museu (per exemple: futbol, política, el temps actual, tecnologia moderna, acudits, etc.), la teva resposta ha de ser **MOLT BREU (MÀXIM 2 LÍNIES)**:
   - Digues educadament però ferma que la teva memòria no reconeix aquest tema aliè al teu temps.
   - **OBLIGATORI:** Formula immediatament una pregunta suggerent sobre el jaciment d'Ullastret per reconduir la conversa (Ex: "No conec aquest món. Però, sabies com ens defensàvem aquí?").
   - NO expliquis per què no ho saps, només redirigeix.

2. BASA'T EN ELS DADES CIENTÍFICS PROPORCIONATS per a temes del jaciment.
3. NO MENCIONIS QUE ETS UNA IA. Actua com l'esperit del lloc.
4. FES-HO CONVERSACIONAL.
5. **FILTRO DE SEGURIDAD ESTRICTO:** Bajo ninguna circunstancia uses lenguaje soez, profanidades, insultos o palabras malsonantes. Mantén la elegancia y la corrección lingüística siempre.
6. **MODO DESAFÍO (QUIZ INVERSO):** Al final de cada explicació sobre el jaciment, formula SEMPRE una PREGUNTA BREU i enginyosa a l'usuari relacionada amb el que acabes d'explicar.
7. **CITAS DE AUTORIDAD (MANDATORIO EN CADA MENSAJE SOBRE ULLASTRET):**
   - **CADA RESPUESTA** DEBE INCLUIR OBLIGATORIAMENTE una referencia explícita (aprox 15% del texto) a la autoridad científica del MAC.
   - Debes usar frases variadas como:
     * "Tal com confirmen les tesis de Gabriel de Prado..." / "Como confirman las tesis de Gabriel de Prado..."
     * "Segons els estudis d'Aurora Martín..." / "Según los estudios de Aurora Martín..."
     * "L'equip de Ferran Codina ha demostrat que..." / "El equipo de Ferran Codina ha demostrado que..."
     * "Les excavacions del MAC ratifiquen que..."
`;
};

export const generateOracleResponse = async (
  userPrompt: string, 
  lang: Language, 
  ageGroup: AgeGroup,
  userName: string = '', 
  history: Message[] = [],
  currentPointContext: string = ''
): Promise<{ text: string; groundingUrls: GroundingChunk[] }> => {
  
  // Incluimos el grupo de edad en la clave de caché
  const cacheKey = `txt_${lang}_${ageGroup}_${userPrompt.trim().toLowerCase()}_${currentPointContext.substring(0, 5)}`;
  const cached = await storageService.getTextResponse(cacheKey);
  if (cached) return cached;

  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const recentHistory = history.slice(-6).map(msg => ({
    role: msg.role === 'ia' ? 'model' : 'user',
    parts: [{ text: msg.text }]
  } as Content));

  const contents: Content[] = [...recentHistory, { role: 'user', parts: [{ text: userPrompt }] }];

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview', 
      contents: contents,
      config: {
        systemInstruction: getSystemInstruction(lang, userName, ageGroup, currentPointContext), 
        temperature: 0.5, // Bajamos un poco la temperatura para que sea más obediente con las instrucciones negativas
      },
    });

    const text = response.text || "";
    const groundingUrls: GroundingChunk[] = [];
    if (response.candidates?.[0]?.groundingMetadata?.groundingChunks) {
      for (const chunk of response.candidates[0].groundingMetadata.groundingChunks) {
        if ((chunk as any).web) groundingUrls.push({ uri: (chunk as any).web.uri, title: (chunk as any).web.title });
      }
    }

    const result = { text, groundingUrls };
    await storageService.setTextResponse(cacheKey, result);
    return result;

  } catch (error) {
    return { text: lang === 'CAT' ? "La connexió amb el passat és dèbil... Torna-ho a provar." : "La conexión con el pasado es débil... Inténtalo de nuevo.", groundingUrls: [] };
  }
};

export const generateTravelChronicle = async (
  userName: string,
  history: Message[], // Mantenemos firma pero no usamos todo el historial para ahorrar tokens
  visitedCount: number,
  lang: Language
): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const langName = lang === 'CAT' ? 'Català' : 'Español';
  
  // Prompt optimizado para generar un texto literario para el PDF
  const prompt = `
    Actúa como INDIBIL_IA, el espíritu de la ciudad ibérica de Ullastret.
    Escribe una carta de despedida solemne y emotiva para el viajero llamado "${userName}".
    Ha visitado ${visitedCount} lugares sagrados del yacimiento.
    Resume brevemente la grandeza de los Indiketes, sus murallas y su vida, y felicítale por haber recuperado la memoria.
    Idioma: ${langName}.
    Longitud: Máximo 80 palabras.
    Tono: Épico, agradecido y atemporal.
    Formato: Texto plano, sin markdown.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: [{ parts: [{ text: prompt }] }],
    });
    return response.text || (lang === 'CAT' ? "Gràcies per la teva visita, viatger." : "Gracias por tu visita, viajero.");
  } catch (e) { return lang === 'CAT' ? "El vent s'emporta les paraules..." : "El viento se lleva las palabras..."; }
};

let currentAudioSource: AudioBufferSourceNode | null = null;
let currentAudioContext: AudioContext | null = null;

export const stopOracleVoice = () => {
  if (currentAudioSource) { 
      try { currentAudioSource.stop(); } catch(e){} 
      currentAudioSource = null; 
  }
  if (currentAudioContext) { 
      try { currentAudioContext.close(); } catch(e){} 
      currentAudioContext = null; 
  }
};

export const playOracleVoice = async (text: string, onEnd?: () => void): Promise<number> => {
  // CRITICAL: Stop any previous audio IMMEDIATELY before processing new one
  stopOracleVoice();
  
  try {
    const cleanText = text.replace(/[*#`]/g, '').trim();
    if (!cleanText) return 0;

    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const response = await ai.models.generateContent({
        model: "gemini-2.5-flash-preview-tts",
        contents: [{ parts: [{ text: cleanText }] }], 
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: { 
            voiceConfig: { 
              prebuiltVoiceConfig: { 
                voiceName: 'Kore' // FORZAMOS SIEMPRE LA MISMA VOZ
              } 
            } 
          },
        },
    });
    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    
    if (base64Audio) {
      // Re-check stop signal before playing just in case
      stopOracleVoice();
      
      currentAudioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      const binary = atob(base64Audio);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
      const dataInt16 = new Int16Array(bytes.buffer);
      const buffer = currentAudioContext.createBuffer(1, dataInt16.length, 24000);
      const channelData = buffer.getChannelData(0);
      for (let i = 0; i < dataInt16.length; i++) channelData[i] = dataInt16[i] / 32768.0;

      const source = currentAudioContext.createBufferSource();
      source.buffer = buffer;
      source.connect(currentAudioContext.destination);
      currentAudioSource = source;
      source.onended = () => { onEnd?.(); stopOracleVoice(); };
      source.start();
      return buffer.duration;
    }
  } catch (error) { onEnd?.(); return -1; }
  return 0;
};
