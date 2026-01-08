
import { Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType, Table, TableRow, TableCell, WidthType, BorderStyle } from "docx";

export const docGenService = {
  
  async generateFunctionalDoc(): Promise<Blob> {
    const doc = new Document({
      creator: "INDIBIL_IA System",
      title: "Documento Funcional - Proyecto INDIBIL_IA",
      description: "Especificación técnica y funcional del MVP para MAC-Ullastret",
      sections: [{
        properties: {},
        children: [
          // PORTADA
          new Paragraph({
            text: "INDIBIL_IA: EL DESPERTAR DE LA MEMORIA",
            heading: HeadingLevel.TITLE,
            alignment: AlignmentType.CENTER,
            spacing: { after: 300 }
          }),
          new Paragraph({
            text: "DOCUMENTO DE ESPECIFICACIÓN FUNCIONAL (MVP)",
            heading: HeadingLevel.HEADING_2,
            alignment: AlignmentType.CENTER,
          }),
          new Paragraph({
            text: "Museu d'Arqueologia de Catalunya - Ullastret",
            alignment: AlignmentType.CENTER,
            spacing: { before: 200, after: 800 }
          }),
          new Paragraph({
            text: `Versión del Documento: 2.0`,
            alignment: AlignmentType.CENTER,
          }),
          new Paragraph({
            text: `Fecha de Generación: ${new Date().toLocaleDateString()}`,
            alignment: AlignmentType.CENTER,
            pageBreakBefore: true
          }),

          // INDICE (Simulado con textos)
          new Paragraph({ text: "ÍNDICE DE CONTENIDOS", heading: HeadingLevel.HEADING_1 }),
          new Paragraph({ text: "1. Resumen Ejecutivo" }),
          new Paragraph({ text: "2. Arquitectura Técnica" }),
          new Paragraph({ text: "3. Especificaciones Funcionales por Módulo" }),
          new Paragraph({ text: "4. Modelo de Datos y Persistencia" }),
          new Paragraph({ text: "5. UX/UI y Accesibilidad" }),
          new Paragraph({ text: "6. Limitaciones del Prototipo (MVP)" }),
          new Paragraph({ text: "", spacing: { after: 400 } }),

          // 1. RESUMEN EJECUTIVO
          new Paragraph({
            text: "1. RESUMEN EJECUTIVO",
            heading: HeadingLevel.HEADING_1,
          }),
          new Paragraph({
            children: [
              new TextRun("INDIBIL_IA es una Aplicación Web Progresiva (PWA) diseñada para transformar la experiencia de visita en el yacimiento ibérico del Puig de Sant Andreu (Ullastret). A diferencia de las audioguías tradicionales, el sistema utiliza "),
              new TextRun({ text: "Inteligencia Artificial Generativa (Google Gemini)", bold: true }),
              new TextRun(" para crear una 'Persona Digital' (Indibil) capaz de mantener conversaciones abiertas, contextualmente relevantes y adaptadas al perfil cognitivo del visitante (niño, adolescente, adulto).")
            ]
          }),
          new Paragraph({ text: "El sistema integra geolocalización de alta precisión para desbloquear contenidos mediante proximidad física, gamificación a través de dilemas morales y generación de entregables post-visita (Diario de Viaje PDF)." }),

          // 2. ARQUITECTURA TÉCNICA
          new Paragraph({
            text: "2. ARQUITECTURA TÉCNICA",
            heading: HeadingLevel.HEADING_1,
            pageBreakBefore: true
          }),
          this.createBullet("Frontend Framework: React 19 (TypeScript)."),
          this.createBullet("Estilos: Tailwind CSS 3.4 (Soporte Nativo Dark Mode)."),
          this.createBullet("Motor IA: Google Gemini 1.5 Flash & 2.5 Flash (TTS)."),
          this.createBullet("Cartografía: Leaflet JS + Google Satellite Tiles."),
          this.createBullet("Almacenamiento: LocalStorage + IndexedDB (idb-keyval)."),
          this.createBullet("Generación Documental: jsPDF (Reportes) + docx (Documentación)."),
          
          new Paragraph({
            text: "Diagrama de Flujo de Datos:",
            heading: HeadingLevel.HEADING_3,
            spacing: { before: 200 }
          }),
          new Paragraph({
            text: "[SENSOR GPS] -> [GEOLOCALIZACIÓN APP] -> [CÁLCULO DISTANCIA] -> [DESBLOQUEO POI] -> [CONTEXTO RAG] -> [GEMINI API] -> [RESPUESTA TEXTO/AUDIO]",
            style: "Intense Quote", 
            border: { bottom: { style: BorderStyle.SINGLE, size: 1, space: 1 } }
          }),

          // 3. ESPECIFICACIONES FUNCIONALES
          new Paragraph({
            text: "3. ESPECIFICACIONES FUNCIONALES DETALLADAS",
            heading: HeadingLevel.HEADING_1,
          }),

          // 3.1 ORACULO
          new Paragraph({ text: "3.1. Módulo 'El Oráculo' (Chatbot IA)", heading: HeadingLevel.HEADING_2 }),
          new Paragraph({ text: "El núcleo de la experiencia es un chat conversacional con las siguientes características:" }),
          this.createBullet("RAG (Retrieval Augmented Generation): Inyección de contexto estático validado científicamente (constants.ts) para minimizar alucinaciones."),
          this.createBullet("Prompt Engineering Dinámico: El 'System Instruction' cambia según el perfil de edad seleccionado (Infantil: Mágico/Sencillo; Adolescente: Épico/Rebelde; Adulto: Académico)."),
          this.createBullet("Memoria Conversacional: Ventana deslizante de los últimos 6 mensajes para mantener coherencia."),
          this.createBullet("Voz Neural (TTS): Síntesis de voz en tiempo real usando el modelo 'gemini-2.5-flash-preview-tts'."),
          this.createBullet("Reconocimiento de Voz (STT): Integración con Web Speech API para entrada de dictado."),

          // 3.2 GEOLOCALIZACIÓN
          new Paragraph({ text: "3.2. Motor de Geolocalización y Geofencing", heading: HeadingLevel.HEADING_2 }),
          new Paragraph({ text: "Algoritmo de detección de presencia en Puntos de Interés (POIs):" }),
          this.createBullet("Fórmula de Haversine para cálculo de distancia esférica."),
          this.createBullet("Umbral de Activación: Radio < 10 metros."),
          this.createBullet("Dwell Time: Tiempo de permanencia mínimo de 15 segundos para evitar falsos positivos al pasar caminando."),
          this.createBullet("Feedback Háptico: Patrones de vibración distintos según la 'vibe' de la zona (Guerra, Sagrado, Doméstico) usando Navigator.vibrate()."),

          // 3.3 GAMIFICACIÓN
          new Paragraph({ text: "3.3. Gamificación y Dilemas Morales", heading: HeadingLevel.HEADING_2 }),
          new Paragraph({ text: "Para fomentar el compromiso emocional:" }),
          this.createBullet("Sistema de Dilemas: En puntos críticos (ej. La Muralla), el usuario debe tomar decisiones binarias (A/B) que simulan la gestión de una ciudad íbera."),
          this.createBullet("Badges/Logros: Sistema visual de desbloqueo de hitos (Fog of War)."),
          this.createBullet("Generador de Diario: Al finalizar, se crea un PDF único narrando la visita basado en los hitos desbloqueados."),

          // 4. MODELO DE DATOS
          new Paragraph({
            text: "4. MODELO DE DATOS Y PERSISTENCIA",
            heading: HeadingLevel.HEADING_1,
            pageBreakBefore: true
          }),
          new Paragraph({ text: "La aplicación sigue una filosofía 'Local-First'. No hay base de datos en servidor." }),
          
          new Paragraph({ text: "Estructura de Datos (TypeScript Interface):", heading: HeadingLevel.HEADING_3 }),
          new Paragraph({
            text: `interface UserState {
  name: string;
  ageGroup: 'child' | 'teen' | 'adult';
  visitedPoints: number[]; // IDs de POIs desbloqueados
  chatHistory: Message[];
  language: 'CAT' | 'CAS';
}`,
            style: "Quote" // Simulación de bloque de código
          }),

          // 5. UX/UI
          new Paragraph({
            text: "5. UX/UI Y ACCESIBILIDAD",
            heading: HeadingLevel.HEADING_1,
          }),
          this.createBullet("Diseño Adaptativo: Interfaz 'Mobile First' optimizada para uso con una sola mano."),
          this.createBullet("Modo Oscuro/Claro: Detección automática y toggle manual para visibilidad bajo luz solar directa."),
          this.createBullet("Tipografía: Uso de 'Cinzel' (serif) para títulos evocadores y 'Inter' (sans) para legibilidad."),
          this.createBullet("Accesibilidad Auditiva: Todas las respuestas de texto tienen opción de lectura por voz."),

          // 6. LIMITACIONES
          new Paragraph({
            text: "6. LIMITACIONES DEL PROTOTIPO (MVP)",
            heading: HeadingLevel.HEADING_1,
          }),
          this.createBullet("Dependencia de Conexión: La IA requiere internet activo. Se ha implementado gestión de errores, pero no modo offline total para el chat."),
          this.createBullet("Precisión GPS: Dependiente del hardware del dispositivo del usuario. Margen de error 5-15m."),
          this.createBullet("Seguridad API Key: En este prototipo cliente, la llave API está expuesta en el frontend. Para producción, se requiere un Proxy Server."),
          
          new Paragraph({
            text: "--- FIN DEL DOCUMENTO ---",
            alignment: AlignmentType.CENTER,
            spacing: { before: 600 }
          })
        ],
      }],
    });

    return await Packer.toBlob(doc);
  },

  // Helper para bullets
  createBullet(text: string): Paragraph {
    return new Paragraph({
      text: text,
      bullet: { level: 0 }
    });
  },

  async generateComplianceDoc(): Promise<Blob> {
    const doc = new Document({
      creator: "INDIBIL_IA System",
      title: "Informe de Cumplimiento Museográfico",
      sections: [{
        properties: {},
        children: [
          new Paragraph({
            text: "INFORME DE CUMPLIMIENTO Y ALINEACIÓN",
            heading: HeadingLevel.TITLE,
            alignment: AlignmentType.CENTER,
          }),
          new Paragraph({ text: "Evaluación de Adecuación al Enunciado Académico", alignment: AlignmentType.CENTER }),
          new Paragraph({ text: "" }), 

          // 1. CONCEPTO
          new Paragraph({
            text: "1. ALINEACIÓN CONCEPTUAL (MUSEOGRAFÍA ACTIVA)",
            heading: HeadingLevel.HEADING_1,
          }),
          new Paragraph({
            children: [
              new TextRun("La aplicación cumple con el requerimiento de transformar la visita pasiva en una experiencia activa mediante la creación de la 'Persona Digital' (Indibil). Se abandona el formato audioguía tradicional (MP3 pregrabado) en favor de una IA generativa que responde preguntas libres, cumpliendo con la demanda de personalización.")
            ]
          }),

          // 2. EDUCATIVO
          new Paragraph({
            text: "2. CUMPLIMIENTO EDUCATIVO Y DIVULGATIVO",
            heading: HeadingLevel.HEADING_1,
          }),
          this.createBullet("Adaptación Curricular: Selectores de edad (Infantil, Adolescente, Adulto) funcionales."),
          this.createBullet("Rigor Científico: Sistema RAG implementado con datos del MAC."),

          // 3. TECNOLÓGICO
          new Paragraph({
            text: "3. INNOVACIÓN TECNOLÓGICA",
            heading: HeadingLevel.HEADING_1,
          }),
          this.createBullet("Interfaz Natural: Voz y Chat."),
          this.createBullet("Sensorización: GPS + Vibración (Phygital)."),
          this.createBullet("Audio Generativo: Ambientación dinámica."),

          new Paragraph({
            text: "--- FIN DEL INFORME ---",
            alignment: AlignmentType.CENTER,
            spacing: { before: 600 }
          })
        ],
      }],
    });

    return await Packer.toBlob(doc);
  }
};
