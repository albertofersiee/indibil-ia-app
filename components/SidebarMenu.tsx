
import React, { useState, useRef, useEffect } from 'react';
import { Language } from '../types';
import ReportView from './ReportView';
import { analyticsService } from '../services/analyticsService';
import { QUESTIONS } from '../constants';
import L from 'leaflet';
import { jsPDF } from "jspdf";
import { generateTravelChronicle } from '../services/geminiService';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  language: Language;
  isDarkMode: boolean;
  currentPointId?: string;
  onAddToast: (message: string, type: 'success' | 'info' | 'warning') => void;
  onQuestTrigger?: (pointId: number, zoneName: string) => void;
  onRouteEnd?: (distance: number, visitedCount: number) => void;
}

const SidebarMenu: React.FC<Props> = ({ isOpen, onClose, language, isDarkMode, currentPointId, onAddToast, onQuestTrigger, onRouteEnd }) => {
  const [activeTab, setActiveTab] = useState<'main' | 'suggestions' | 'track' | 'report' | 'faq' | 'badges' | 'map_img'>('main');
  const [isTracking, setIsTracking] = useState(false);
  const [trackPath, setTrackPath] = useState<[number, number][]>([]);
  const [distance, setDistance] = useState(0);
  const [sugSent, setSugSent] = useState(false);
  const [userCoords, setUserCoords] = useState<[number, number] | null>(null);
  const [userHeading, setUserHeading] = useState<number | null>(null);
  const [locating, setLocating] = useState(false);
  const [isGeneratingPDF, setIsGeneratingPDF] = useState(false);
  
  // Magnifier State
  const [showMagnifier, setShowMagnifier] = useState(false);
  const [magnifierPos, setMagnifierPos] = useState({ x: 0, y: 0 });
  const [imgSize, setImgSize] = useState({ w: 0, h: 0 });
  const imgRef = useRef<HTMLImageElement>(null);

  // State for Achivements
  const [visitedPoints, setVisitedPoints] = useState<number[]>(() => {
    const saved = localStorage.getItem('indibil_visited_points');
    return saved ? JSON.parse(saved) : [];
  });
  const prevVisitedPointsCount = useRef(visitedPoints.length);

  // Track entry time for dwell logic
  const entryTimesRef = useRef<Map<number, number>>(new Map());
  
  const trackMapRef = useRef<L.Map | null>(null);
  const polylineRef = useRef<L.Polyline | null>(null);
  const userMarkerRef = useRef<L.Marker | null>(null);
  const watchIdRef = useRef<number | null>(null);
  
  const MAP_IMG_URL = "https://lh3.googleusercontent.com/d/1XFO1ArBtKQAK6-5FeA6XXEFzuNZWNkuO=s2048";

  // --- HAPTIC PATTERNS ---
  const getHapticPattern = (pointId: number): number[] => {
    const defensive = [1, 2, 10]; // Muralla, Porta, Castell (Pesado)
    const sacred = [8, 9]; // Temples, Illa (Místico/Largo)
    const domestic = [3, 4, 5, 6, 7]; // Vida cotidiana (Rápido/Activo)

    if (defensive.includes(pointId)) return [400, 100, 400]; 
    if (sacred.includes(pointId)) return [100, 600, 100]; 
    if (domestic.includes(pointId)) return [100, 50, 100, 50, 100]; 
    
    return [200, 100, 200]; // Default
  };

  useEffect(() => {
    localStorage.setItem('indibil_visited_points', JSON.stringify(visitedPoints));
    
    if (visitedPoints.length > prevVisitedPointsCount.current) {
        const lastUnlockedPointId = visitedPoints[visitedPoints.length - 1];
        const pointData = QUESTIONS.find(q => q.id === lastUnlockedPointId);
        
        if (pointData) {
            const zoneName = language === 'CAT' ? pointData.zona.CAT : pointData.zona.CAS;
            const message = language === 'CAT' 
                            ? `Fita desbloquejada: ${zoneName}!`
                            : `Logro desbloqueado: ${zoneName}!`;
            onAddToast(message, 'success');
            
            // Trigger Haptic Feedback
            if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
                navigator.vibrate(getHapticPattern(lastUnlockedPointId));
            }

            // KPI TRACKING: Unlock
            analyticsService.logPointUnlock(lastUnlockedPointId, zoneName);

            if (onQuestTrigger) {
              onQuestTrigger(lastUnlockedPointId, zoneName);
            }
        }
    }
    prevVisitedPointsCount.current = visitedPoints.length;
  }, [visitedPoints, language, onAddToast, onQuestTrigger]);

  const content = {
    CAT: {
      report: "INFORME DEL PROJECTE",
      track: "REGISTRAR RUTA",
      map_img: "MAPA DEL JACIMENT",
      badges: "FITES",
      suggestions: "SUGERIMENTS",
      faq: "PREGUNTES FREQÜENTS",
      emergency: "EMERGÈNCIA WHATSAPP",
      back: "TORNAR",
      distLabel: "Distància recorreguda",
      start: "INICIAR RUTA",
      stop: "FINALITZAR RUTA I GENERAR DIARI",
      locate: "UBICACIÓ REAL",
      locating: "LOCALITZANT...",
      send: "ENVIAR PROPOSTA",
      successSug: "Gràcies! Preparant el correu per albertofersie@uoc.edu...",
      placeholderName: "El teu nom",
      placeholderEmail: "Correu electrònic",
      placeholderSug: "¿Com podem millorar l'experiència?",
      badgesTitle: "EXPLORADOR INDIKETA",
      badgesDesc: "Per desbloquejar un punt, has d'estar a menys de 10m durant 15 segons.",
      diploma: "ENHORABONA! Ets un verdader coneixedor de la cultura Ibèrica.",
      generatingPDF: "Consultant els escribes (Generant PDF)...",
      emergencyMsg: (lat: number, lng: number) => `He tingut un problema, estic a Ullastret. Les meves coordenades són ${lat.toFixed(6)}, ${lng.toFixed(6)}.`,
      faqs: [
        { q: "¿Què és INDIBIL_IA?", a: "És una intel·ligència artificial que personifica la memòria del jaciment, entrenada per fer de la visita una conversa amena i divulgativa." },
        { q: "¿Com funciona la geolocalització?", a: "Utilitzem el GPS del teu mòbil per registrar el camí real que recorres pel jaciment, calculant els quilòmetres amb precisió." },
        { q: "¿Puc entrar amb gossos?", a: "Sí, els gossos són benvinguts a Ullastret sempre que vagin lligats i respectin l'entorn." },
        { q: "¿Quant dura la visita?", a: "La visita completa al jaciment sol durar entre 1h i 1h 30min, depenent de la interacció amb l'IA." },
        { q: "¿És accessible per a cadires de rodes?", a: "La major part del jaciment té camins de terra irregulars, però el museu i les zonas principals són accessibles." },
        { q: "¿Puc fer fotos?", a: "I tant! Pots fer fotos i vídeos per a ús personal. Etiqueta'ns si les penges!" },
        { q: "¿On s'aparca?", a: "Hi ha un pàrquing gratuït just a l'entrada del recinte del MAC-Ullastret." }
      ]
    },
    CAS: {
      report: "INFORME DEL PROYECTO",
      track: "REGISTRAR RUTA",
      map_img: "MAPA DEL YACIMIENTO",
      badges: "LOGROS",
      suggestions: "SUGERENCIAS",
      faq: "PREGUNTAS FRECUENTES",
      emergency: "EMERGENCIA WHATSAPP",
      back: "VOLVER",
      distLabel: "Distancia recorrida",
      start: "INICIAR RUTA",
      stop: "FINALIZAR RUTA Y GENERAR DIARIO",
      locate: "UBICACIÓN REAL",
      locating: "LOCALIZANDO...",
      send: "ENVIAR PROPUESTA",
      successSug: "¡Gracias! Preparando el correo para albertofersie@uoc.edu...",
      placeholderName: "Tu nombre",
      placeholderEmail: "Correo electrónico",
      placeholderSug: "¿Cómo podemos mejorar la experiencia?",
      badgesTitle: "EXPLORADOR INDIKETA",
      badgesDesc: "Para desbloquear un punto, debes estar a menos de 10m durante 15 segundos.",
      diploma: "¡ENHORABUENA! Eres un verdadero conocedor de la cultura Ibérica.",
      generatingPDF: "Consultando a los escribas (Generando PDF)...",
      emergencyMsg: (lat: number, lng: number) => `He tenido un problema, estoy en Ullastret. Mis coordenadas son ${lat.toFixed(6)}, ${lng.toFixed(6)}.`,
      faqs: [
        { q: "¿Qué es INDIBIL_IA?", a: "Es una inteligencia artificial que personifica la memoria del yacimiento, entrenada para hacer de la visita una conversación amena y divulgativa." },
        { q: "¿Cómo funciona la geolocalización?", a: "Utilizamos el GPS de tu móvil para registrar el camino real que recorres por el yacimiento, calculando los kilómetros con precisión." },
        { q: "¿Puedo entrar con perros?", a: "Sí, los perros son bienvenidos a Ullastret siempre que vayan atados y respeten el entorno." },
        { q: "¿Cuánto dura la visita?", a: "La visita completa al yacimiento suele durar entre 1h y 1h 30min, dependiendo de la interacción con la IA." },
        { q: "¿Es accesible para sillas de ruedas?", a: "La mayor parte del yacimiento tiene caminos de tierra irregulares, pero el museo y las zonas principales son accesibles." },
        { q: "¿Puedo hacer fotos?", a: "¡Claro! Puedes hacer fotos y vídeos para uso personal. ¡Etiquétanos si las subes!" },
        { q: "¿Dónde se aparca?", a: "Hay un parking gratuito justo a la entrada del recinto del MAC-Ullastret." }
      ]
    }
  }[language];

  const handleWhatsApp = () => {
    const lat = userCoords ? userCoords[0] : 42.005536;
    const lng = userCoords ? userCoords[1] : 3.078566;
    const phone = "34644353081"; 
    const msg = encodeURIComponent((content as any).emergencyMsg(lat, lng));
    window.open(`https://wa.me/${phone}?text=${msg}`, '_blank');
  };

  const getNavIcon = (heading: number | null, tracking: boolean) => {
    const rotation = heading || 0;
    const color = tracking ? '#22c55e' : '#3b82f6'; 
    const size = 30;
    const anchor = size / 2;
    const pulseSize = size * 1.6;

    return L.divIcon({
      className: 'nav-marker',
      html: `
        <div style="
          transform: rotate(${rotation}deg); 
          transition: transform 0.3s ease; 
          width: ${size}px; 
          height: ${size}px; 
          display: flex; 
          align-items: center; 
          justify-content: center;
        ">
          <svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M12 2L4.5 20.5L12 17L19.5 20.5L12 2Z" fill="${color}" stroke="white" stroke-width="2"/>
          </svg>
        </div>
        ${tracking ? `
        <div style="
          position: absolute; 
          top: 50%; left: 50%; 
          transform: translate(-50%, -50%); 
          width: ${pulseSize}px; height: ${pulseSize}px; 
          background: rgba(34, 197, 94, 0.3); 
          border-radius: 50%; 
          animation: pulse-ring 1.5s infinite;
          pointer-events: none;
        "></div>
        ` : ''}
      `,
      iconSize: [size, size],
      iconAnchor: [anchor, anchor]
    });
  };

  const handleLocationSuccess = (pos: GeolocationPosition) => { 
    setLocating(false);
    const latlng: [number, number] = [pos.coords.latitude, pos.coords.longitude];
    const heading = pos.coords.heading; 
    
    setUserCoords(latlng);
    setUserHeading(heading);
    checkProximity(latlng[0], latlng[1]); 
    
    if (trackMapRef.current) {
      if (!isTracking) { 
        trackMapRef.current.flyTo(latlng, 18, { animate: true, duration: 2 });
      } else {
        trackMapRef.current.panTo(latlng, { animate: true });
      }
      
      if (!userMarkerRef.current) {
         userMarkerRef.current = L.marker(latlng, {
           icon: getNavIcon(heading, isTracking),
           zIndexOffset: 1000
         }).addTo(trackMapRef.current);
      } else {
         userMarkerRef.current.setLatLng(latlng);
         userMarkerRef.current.setIcon(getNavIcon(heading, isTracking));
      }
    }
  };

  useEffect(() => {
    if (userMarkerRef.current) {
        userMarkerRef.current.setIcon(getNavIcon(userHeading, isTracking));
    }
  }, [isTracking, userHeading]); 

  const centerOnUser = () => {
    if (!navigator.geolocation) {
      onAddToast(language === 'CAT' ? "Geolocalització no suportada pel teu navegador." : "Geolocalización no soportada por tu navegador.", 'warning');
      return;
    }
    setLocating(true);
    const geoOptionsLow = { enableHighAccuracy: false, timeout: 5000, maximumAge: 60000 };
    const geoOptionsHigh = { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 };

    navigator.geolocation.getCurrentPosition(
      (pos) => handleLocationSuccess(pos), 
      (errLow) => {
          navigator.geolocation.getCurrentPosition(
            (pos) => handleLocationSuccess(pos),
            (errHigh) => {
              setLocating(false);
              onAddToast(language === 'CAT' ? "No s'ha pogut obtenir la ubicació. Assegura't que el GPS està activat." : "No se pudo obtener la ubicación. Asegúrate de que el GPS está activado.", 'warning');
            },
            geoOptionsHigh
          );
      }, 
      geoOptionsLow
    );
  };

  const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number) => {
    const R = 6371; 
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = Math.sin(dLat/2) * Math.sin(dLat/2) + Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
  };

  const checkProximity = (lat: number, lng: number) => {
    const now = Date.now();
    // Ajustado a 15 segundos para mejor experiencia de usuario en prueba
    const DWELL_TIME_MS = 15000; 
    const RADIUS_KM = 0.010;

    QUESTIONS.forEach(q => {
      if (visitedPoints.includes(q.id)) return;
      const dist = calculateDistance(lat, lng, q.lat, q.lng);
      if (dist < RADIUS_KM) {
        if (!entryTimesRef.current.has(q.id)) {
          entryTimesRef.current.set(q.id, now);
        } else {
          const entryTime = entryTimesRef.current.get(q.id) || 0;
          if (now - entryTime >= DWELL_TIME_MS) {
             setVisitedPoints(prev => [...prev, q.id]);
             // Vibration is handled in the useEffect for visitedPoints to sync with toast
          }
        }
      } else {
        if (entryTimesRef.current.has(q.id)) entryTimesRef.current.delete(q.id);
      }
    });
  };

  const startTracking = () => {
    setIsTracking(true);
    setTrackPath([]);
    setDistance(0);
    watchIdRef.current = navigator.geolocation.watchPosition(
      (pos) => {
        const newPoint: [number, number] = [pos.coords.latitude, pos.coords.longitude];
        handleLocationSuccess(pos); 
        
        setTrackPath(prev => {
          if (prev.length > 0) {
            const last = prev[prev.length - 1];
            const d = calculateDistance(last[0], last[1], newPoint[0], newPoint[1]);
            setDistance(prevD => prevD + d);
          }
          return [...prev, newPoint];
        });
      },
      (err) => {
        onAddToast(language === 'CAT' ? "Error en el rastreig. Torna a intentar-ho." : "Error en el rastreo. Inténtalo de nuevo.", 'warning');
        stopTracking(); 
      },
      { enableHighAccuracy: true, timeout: 5000, maximumAge: 0 }
    );
  };

  const stopTracking = async () => {
    if (watchIdRef.current) navigator.geolocation.clearWatch(watchIdRef.current);
    watchIdRef.current = null;
    setIsTracking(false);
    
    // KPI TRACKING: Route End
    if (distance > 0) {
      analyticsService.logRouteFinish(distance, visitedPoints.length);
    }
    
    // GENERATE PDF DIARY
    if (distance > 0 && onRouteEnd) {
        setIsGeneratingPDF(true);
        onAddToast(content.generatingPDF, 'info');

        try {
          const userName = localStorage.getItem('indibil_user_name') || 'Viatger';
          const narrative = await generateTravelChronicle(userName, [], visitedPoints.length, language);
          
          const doc = new jsPDF();
          const pageWidth = doc.internal.pageSize.getWidth();
          const margin = 20;
          const maxLineWidth = pageWidth - margin * 2;
          
          // HEADER
          doc.setFont("times", "bold");
          doc.setFontSize(22);
          doc.setTextColor(120, 53, 15); // Amber-900 like
          doc.text("INDIBIL_IA", pageWidth / 2, 20, { align: 'center' });
          
          doc.setFontSize(14);
          doc.setTextColor(0, 0, 0);
          doc.text(language === 'CAT' ? "DIARI DE VIATGE" : "DIARIO DE VIAJE", pageWidth / 2, 30, { align: 'center' });

          // METADATA
          doc.setFont("helvetica", "normal");
          doc.setFontSize(10);
          doc.setTextColor(100);
          const dateStr = new Date().toLocaleDateString();
          doc.text(`${language === 'CAT' ? 'Viatger' : 'Viajero'}: ${userName}`, margin, 45);
          doc.text(`${language === 'CAT' ? 'Data' : 'Fecha'}: ${dateStr}`, margin, 50);
          doc.text(`${language === 'CAT' ? 'Distància' : 'Distancia'}: ${distance.toFixed(3)} km`, margin, 55);

          // NARRATIVE
          doc.setDrawColor(120, 53, 15);
          doc.line(margin, 60, pageWidth - margin, 60);
          
          doc.setFont("times", "italic");
          doc.setFontSize(12);
          doc.setTextColor(0);
          const splitText = doc.splitTextToSize(narrative, maxLineWidth);
          doc.text(splitText, margin, 70);

          // VISITED POINTS
          let yPos = 70 + (splitText.length * 7) + 10;
          doc.setFont("helvetica", "bold");
          doc.setFontSize(12);
          doc.setTextColor(120, 53, 15);
          doc.text(language === 'CAT' ? "FITES DESBLOQUEJADES" : "LOGROS DESBLOQUEADOS", margin, yPos);
          
          yPos += 10;
          doc.setFont("helvetica", "normal");
          doc.setFontSize(10);
          doc.setTextColor(0);

          if (visitedPoints.length === 0) {
             doc.text(language === 'CAT' ? "- Cap fita enregistrada." : "- Ningún logro registrado.", margin, yPos);
          } else {
             visitedPoints.forEach(pid => {
               const q = QUESTIONS.find(q => q.id === pid);
               if (q) {
                 const zName = language === 'CAT' ? q.zona.CAT : q.zona.CAS;
                 doc.text(`- ${zName}`, margin, yPos);
                 yPos += 7;
               }
             });
          }

          // FOOTER
          doc.setFontSize(8);
          doc.setTextColor(150);
          doc.text("MAC-Ullastret | UOC - Patrimoni", pageWidth / 2, 280, { align: 'center' });

          doc.save(`Indibil_Diari_${userName.replace(/\s/g, '_')}.pdf`);
          
          onRouteEnd(distance, visitedPoints.length);
          onAddToast(language === 'CAT' ? "Diari descarregat correctament." : "Diario descargado correctamente.", 'success');
          onClose();

        } catch (e) {
          console.error("PDF Error", e);
          onAddToast(language === 'CAT' ? "Error generant el PDF." : "Error generando el PDF.", 'warning');
        } finally {
          setIsGeneratingPDF(false);
        }
    }
  };

  const GOOGLE_SAT_URL = 'https://mt1.google.com/vt/lyrs=y&x={x}&y={y}&z={z}';

  const drawPoints = (map: L.Map) => {
      QUESTIONS.forEach(q => {
          L.circleMarker([q.lat, q.lng], { 
            radius: 6, 
            fillColor: '#fbbf24', 
            color: '#fff', 
            weight: 2, 
            fillOpacity: 0.9
          }).bindPopup(language === 'CAT' ? q.zona.CAT : q.zona.CAS).addTo(map);
      });
  };

  useEffect(() => {
    if (activeTab === 'track') {
      const timer = setTimeout(() => {
        const container = document.getElementById('track-map-inner');
        if (!container) return;
        
        if (trackMapRef.current) {
            trackMapRef.current.remove();
            trackMapRef.current = null;
        }

        trackMapRef.current = L.map('track-map-inner', {
            zoomControl: false,
            attributionControl: false
        }).setView([42.00553638784128, 3.078566164667361], 18);
        
        L.tileLayer(GOOGLE_SAT_URL, { maxZoom: 20, attribution: 'Google Maps' }).addTo(trackMapRef.current);
        drawPoints(trackMapRef.current);
        
        polylineRef.current = L.polyline([], { 
            color: '#22c55e', 
            weight: 6, 
            opacity: 1,
            lineCap: 'round',
            lineJoin: 'round'
        }).addTo(trackMapRef.current);
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [activeTab, language]); 

  useEffect(() => {
    if (polylineRef.current) polylineRef.current.setLatLngs(trackPath);
  }, [trackPath]);

  const handleSugSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSugSent(true);
    const form = e.target as HTMLFormElement;
    
    // Obtener datos del formulario
    const formData = new FormData(form);
    const name = formData.get('name') as string;
    const email = formData.get('email') as string;
    const message = formData.get('message') as string;

    // Crear enlace mailto
    const subject = `Suggeriment INDIBIL_IA - ${name}`;
    const body = `Nom: ${name}\nEmail: ${email}\n\nMissatge:\n${message}`;
    
    // Abrir cliente de correo
    window.location.href = `mailto:albertofersie@uoc.edu?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

    setTimeout(() => { 
        setSugSent(false); 
        setActiveTab('main'); 
        form.reset();
    }, 3000);
  };

  const BackBtn = () => (
    <div className="sticky top-0 z-[100] -mx-6 px-6 py-5 mb-6 bg-white/95 dark:bg-[#0a0908]/95 backdrop-blur-xl border-b border-stone-200 dark:border-stone-800 shadow-sm transition-all duration-300">
      <button 
        onClick={() => { setActiveTab('main'); }} 
        className="flex items-center gap-3 text-[11px] font-black text-amber-950 dark:text-amber-500 uppercase tracking-widest hover:text-amber-700 dark:hover:text-amber-300 transition-colors group"
        aria-label={content.back}
      >
        <svg className="w-4 h-4 transform group-hover:-translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M15 19l-7-7 7-7"/>
        </svg>
        {content.back}
      </button>
    </div>
  );

  const SectionTitle = ({ title }: { title: string }) => (
    <h3 className="cinzel font-black text-xl text-amber-950 dark:text-amber-500 mb-6 pb-2">{title}</h3>
  );

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement> | React.TouchEvent<HTMLDivElement>) => {
    if (!imgRef.current) return;
    const isTouch = 'touches' in e;
    const clientX = isTouch ? (e as React.TouchEvent).touches[0].clientX : (e as React.MouseEvent).clientX;
    const clientY = isTouch ? (e as React.TouchEvent).touches[0].clientY : (e as React.MouseEvent).clientY;
    const { left, top, width, height } = imgRef.current.getBoundingClientRect();
    const x = clientX - left;
    const y = clientY - top;

    if (x >= 0 && x <= width && y >= 0 && y <= height) {
       setShowMagnifier(true);
       setMagnifierPos({ x, y });
       setImgSize({ w: width, h: height });
    } else {
       setShowMagnifier(false);
    }
  };

  return (
    <>
      <style>
        {`
          @keyframes pulse-ring {
            0% { transform: translate(-50%, -50%) scale(0.5); opacity: 0; }
            50% { opacity: 0.5; }
            100% { transform: translate(-50%, -50%) scale(1.5); opacity: 0; }
          }
        `}
      </style>
      <div 
        className={`fixed inset-0 bg-stone-900/40 backdrop-blur-sm z-[300] transition-opacity duration-500 ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`} 
        onClick={onClose}
        aria-hidden={!isOpen}
      />
      <div 
        className={`fixed top-0 right-0 h-full w-full max-sm:max-w-full max-w-sm bg-white dark:bg-[#0a0908] z-[310] transition-transform duration-500 transform border-l-4 border-amber-950 ${isOpen ? 'translate-x-0 shadow-2xl' : 'translate-x-full'}`}
        role="dialog"
        aria-modal="true"
        aria-label={language === 'CAT' ? "Menú lateral" : "Menú lateral"}
      >
        <div className="flex flex-col h-full overflow-hidden">
          <div className="p-6 border-b dark:border-stone-800 flex justify-between items-center bg-stone-50 dark:bg-[#1a1816]">
            {/* UPDATED TITLE */}
            <h2 className="cinzel font-black text-lg text-amber-950 dark:text-amber-500">MENÚ INDIBIL_IA</h2>
            <button onClick={onClose} className="p-2.5 bg-stone-100 dark:bg-stone-700 rounded-full" aria-label={language === 'CAT' ? "Tancar menú" : "Cerrar menú"}><svg className="h-5 w-5 text-stone-900 dark:text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M6 18L18 6M6 6l12 12" /></svg></button>
          </div>
          
          <div className="flex-1 overflow-y-auto p-6 custom-scrollbar relative">
            {activeTab === 'main' ? (
              <div className="space-y-3" role="navigation">
                {['report', 'track', 'map_img', 'badges', 'suggestions', 'faq'].map(id => (
                  <button 
                    key={id} 
                    onClick={() => setActiveTab(id as any)} 
                    className="w-full flex justify-between items-center p-5 bg-stone-50 dark:bg-stone-800/40 rounded-2xl font-black uppercase text-[10px] tracking-widest text-amber-950 dark:text-stone-300 border border-stone-200 dark:border-stone-800 transition-all hover:bg-stone-100 dark:hover:bg-stone-700"
                    aria-label={(content as any)[id] || id}
                  >
                    {(content as any)[id] || id} <span>→</span>
                  </button>
                ))}
                <div className="pt-8">
                  <button 
                    onClick={handleWhatsApp} 
                    className="w-full bg-red-600 hover:bg-red-700 text-white p-5 rounded-2xl font-black uppercase text-[10px] tracking-widest shadow-lg flex flex-col items-center justify-center gap-1 active:scale-95 transition-all"
                  >
                    <div className="flex items-center gap-2">
                      <div className="w-2.5 h-2.5 bg-white rounded-full animate-ping" />
                      {content.emergency}
                    </div>
                  </button>
                </div>
              </div>
            ) : activeTab === 'map_img' ? (
              <div className="animate-in slide-in-from-right duration-500">
                <BackBtn />
                <SectionTitle title={content.map_img} />
                <div 
                  className="relative bg-stone-100 dark:bg-stone-800 rounded-2xl overflow-hidden shadow-lg border border-stone-200 dark:border-stone-700 mb-4 cursor-crosshair touch-none"
                  onMouseMove={handleMouseMove}
                  onTouchMove={handleMouseMove}
                  onTouchStart={handleMouseMove}
                  onMouseLeave={() => setShowMagnifier(false)}
                  onTouchEnd={() => setShowMagnifier(false)}
                >
                    <img 
                      ref={imgRef}
                      src={MAP_IMG_URL}
                      alt={language === 'CAT' ? "Mapa oficial del Jaciment" : "Mapa oficial del Yacimiento"}
                      className="w-full h-auto object-cover"
                    />
                    {showMagnifier && (
                      <div 
                        style={{
                          position: 'absolute',
                          left: `${magnifierPos.x - 50}px`,
                          top: `${magnifierPos.y - 50}px`,
                          width: '100px',
                          height: '100px',
                          borderRadius: '50%',
                          border: '2px solid #fff',
                          boxShadow: '0 0 10px rgba(0,0,0,0.5)',
                          backgroundImage: `url('${MAP_IMG_URL}')`,
                          backgroundRepeat: 'no-repeat',
                          backgroundSize: `${imgSize.w * 2.5}px ${imgSize.h * 2.5}px`, 
                          backgroundPosition: `-${magnifierPos.x * 2.5 - 50}px -${magnifierPos.y * 2.5 - 50}px`,
                          pointerEvents: 'none',
                          zIndex: 10
                        }}
                      />
                    )}
                    <div className="p-3 bg-stone-200 dark:bg-stone-900 pointer-events-none">
                        <p className="text-[10px] text-stone-500 italic text-right">Font: Museu d'Arqueologia de Catalunya</p>
                    </div>
                </div>
                <div className="bg-stone-50 dark:bg-stone-900 rounded-xl p-4 border border-stone-200 dark:border-stone-800">
                    <h4 className="cinzel font-black text-amber-900 dark:text-amber-500 mb-3 text-xs uppercase tracking-widest border-b border-amber-900/10 pb-2">
                        {language === 'CAT' ? 'Punts d\'Interès' : 'Puntos de Interés'}
                    </h4>
                    <ul className="space-y-2">
                        {QUESTIONS.map((q) => (
                            <li 
                              key={q.id} 
                              className={`flex items-start gap-3 text-[11px] p-2 rounded-lg transition-all ${currentPointId && parseInt(currentPointId) === q.id ? 'bg-amber-100 dark:bg-amber-900/30 ring-2 ring-amber-500/50' : ''}`}
                            >
                                <span className="flex-shrink-0 w-5 h-5 rounded-full bg-amber-900 dark:bg-amber-600 text-white flex items-center justify-center font-bold text-[9px] shadow-sm">
                                    {q.id}
                                </span>
                                <span className="font-bold text-stone-700 dark:text-stone-300 pt-0.5">
                                    {language === 'CAT' ? q.zona.CAT : q.zona.CAS}
                                </span>
                            </li>
                        ))}
                    </ul>
                </div>
              </div>
            ) : activeTab === 'track' ? (
              <div className="flex flex-col h-full animate-in slide-in-from-right duration-500">
                <BackBtn />
                <SectionTitle title={content.track} />
                <div className="bg-amber-50 dark:bg-amber-950/20 p-4 rounded-xl mb-4 border border-amber-900/10 text-center">
                  <p className="text-[10px] font-black uppercase text-amber-950 dark:text-amber-500 mb-1">{content.distLabel}</p>
                  <p className="text-3xl font-black cinzel text-amber-950 dark:text-amber-200">{distance.toFixed(3)} <span className="text-xs">km</span></p>
                </div>
                <div id="track-map-inner" className="w-full h-72 rounded-2xl mb-4 border-4 border-white dark:border-stone-700 overflow-hidden shadow-2xl z-0 relative bg-stone-200">
                   {!trackMapRef.current && <div className="absolute inset-0 flex items-center justify-center text-xs text-stone-500">{language === 'CAT' ? 'Carregant Google Maps...' : 'Cargando Google Maps...'}</div>}
                </div>
                <div className="flex flex-col gap-2">
                   <div className="flex gap-2">
                       <button onClick={centerOnUser} disabled={locating} className="flex-1 bg-stone-100 dark:bg-stone-800 p-3.5 rounded-xl text-[9px] font-black uppercase text-amber-950 dark:text-amber-400 hover:bg-stone-200 transition-colors shadow-sm active:scale-95 border border-stone-200 dark:border-stone-700">
                         {locating ? content.locating : content.locate}
                       </button>
                       <button 
                        onClick={isTracking ? stopTracking : startTracking} 
                        disabled={isGeneratingPDF}
                        className={`flex-[2] py-4 rounded-xl font-black uppercase text-[10px] tracking-widest transition-all shadow-md active:scale-95 ${isTracking ? 'bg-red-600 text-white animate-pulse' : 'bg-amber-950 text-white'}`}
                       >
                         {isGeneratingPDF ? (language === 'CAT' ? 'GENERANT...' : 'GENERANDO...') : (isTracking ? content.stop : content.start)}
                       </button>
                   </div>
                   <p className="text-[9px] text-stone-400 text-center italic mt-2">
                     * {language === 'CAT' ? 'Mapa Satèl·lit de Google Maps integrat.' : 'Mapa Satélite de Google Maps integrado.'}
                   </p>
                </div>
              </div>
            ) : activeTab === 'badges' ? (
              <div className="animate-in slide-in-from-right duration-500">
                <BackBtn />
                <SectionTitle title={content.badges} />
                <div className="mb-6 bg-amber-50 dark:bg-amber-900/20 p-4 rounded-2xl border border-amber-900/10">
                   <h4 className="cinzel font-black text-amber-950 dark:text-amber-400 text-center mb-2">{content.badgesTitle}</h4>
                   <p className="text-[10px] text-center text-stone-600 dark:text-stone-300 mb-4">{content.badgesDesc}</p>
                   <div className="h-4 w-full bg-stone-200 dark:bg-stone-800 rounded-full overflow-hidden">
                     <div className="h-full bg-amber-600 transition-all duration-1000" style={{ width: `${(visitedPoints.length / 10) * 100}%` }} />
                   </div>
                   <div className="text-center mt-2 font-black text-xs">{visitedPoints.length} / 10</div>
                </div>
                {visitedPoints.length >= 10 && (
                   <div className="mb-6 p-6 bg-gradient-to-br from-amber-200 to-amber-500 rounded-2xl shadow-xl text-center animate-pulse">
                     <div className="text-4xl mb-2">🏆</div>
                     <p className="font-black text-amber-950 text-xs">{content.diploma}</p>
                   </div>
                )}
                <div className="grid grid-cols-2 gap-3">
                   {QUESTIONS.map(q => {
                     const isUnlocked = visitedPoints.includes(q.id);
                     return (
                       <div key={q.id} className={`p-3 rounded-xl border text-center transition-all ${isUnlocked ? 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800' : 'bg-stone-50 dark:bg-stone-800 border-stone-200 dark:border-stone-700 opacity-60'}`}>
                         <div className="text-xl mb-1">{isUnlocked ? '🔓' : '🔒'}</div>
                         <p className="text-[9px] font-bold text-stone-800 dark:text-stone-200">{language === 'CAT' ? q.zona.CAT : q.zona.CAS}</p>
                       </div>
                     )
                   })}
                </div>
              </div>
            ) : activeTab === 'report' ? (
              <div className="animate-in slide-in-from-right duration-500 h-full">
                <BackBtn />
                <SectionTitle title={content.report} />
                <ReportView language={language} isDarkMode={isDarkMode} />
              </div>
            ) : activeTab === 'suggestions' ? (
              <div className="animate-in slide-in-from-right duration-500">
                <BackBtn />
                <SectionTitle title={content.suggestions} />
                {sugSent ? <div className="p-10 text-center font-bold cinzel text-amber-900 dark:text-amber-500">{content.successSug}</div> : (
                  <form onSubmit={handleSugSubmit} className="space-y-4">
                    <input name="name" type="text" required placeholder={content.placeholderName} className="w-full p-4 bg-stone-50 dark:bg-stone-800 border-none rounded-xl text-xs outline-none focus:ring-2 focus:ring-amber-900/20" />
                    <input name="email" type="email" required placeholder={content.placeholderEmail} className="w-full p-4 bg-stone-50 dark:bg-stone-800 border-none rounded-xl text-xs outline-none focus:ring-2 focus:ring-amber-900/20" />
                    <textarea name="message" required rows={5} placeholder={content.placeholderSug} className="w-full p-4 bg-stone-50 dark:bg-stone-800 border-none rounded-xl text-xs outline-none focus:ring-2 focus:ring-amber-900/20" />
                    <button type="submit" className="w-full bg-amber-950 text-white py-4 rounded-xl font-black text-[10px] uppercase tracking-widest shadow-xl active:scale-95 transition-transform">{content.send}</button>
                  </form>
                )}
              </div>
            ) : activeTab === 'faq' ? (
              <div className="animate-in slide-in-from-right duration-500 space-y-4">
                <BackBtn />
                <SectionTitle title={content.faq} />
                <div className="space-y-4 pb-10">
                  {(content.faqs || []).map((faq, idx) => (
                    <div key={idx} className="p-4 bg-stone-50 dark:bg-stone-800/50 rounded-xl border border-stone-100 dark:border-stone-800">
                      <h4 className="font-bold text-amber-950 dark:text-amber-500 text-[11px] mb-2">{faq.q}</h4>
                      <p className="text-[10px] text-stone-600 dark:text-stone-300 leading-relaxed">{faq.a}</p>
                    </div>
                  ))}
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </>
  );
};

export default SidebarMenu;
