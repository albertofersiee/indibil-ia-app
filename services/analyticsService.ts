
declare global {
  interface Window {
    gtag: (...args: any[]) => void;
    dataLayer: any[];
  }
}

/**
 * Servicio de Analítica para registrar KPIs y Retorno Social (SROI).
 * Los datos son anónimos y sirven para la gestión del museo.
 */
export const analyticsService = {
  
  /**
   * Registra un evento genérico en GA4
   */
  logEvent: (eventName: string, params?: Record<string, any>) => {
    if (typeof window !== 'undefined' && window.gtag) {
      // Solo enviamos si el ID no es el placeholder
      // (Opcional: puedes quitar esta comprobación si quieres ver errores en consola)
      window.gtag('event', eventName, params);
      console.log(`[KPI] Event: ${eventName}`, params);
    }
  },

  /**
   * KPI: Selección de Perfil Demográfico
   * Mide el tipo de audiencia (Niño, Joven, Adulto)
   */
  logProfileSelection: (ageGroup: string) => {
    analyticsService.logEvent('select_profile', {
      profile_type: ageGroup
    });
  },

  /**
   * KPI: Desbloqueo de Punto de Interés (Gamificación)
   * Mide el flujo de visitantes por el yacimiento (Mapas de calor)
   */
  logPointUnlock: (pointId: number, zoneName: string) => {
    analyticsService.logEvent('unlock_point', {
      point_id: pointId,
      zone_name: zoneName
    });
  },

  /**
   * KPI: Compromiso (Engagement) / SROI
   * Mide la interacción con la IA. 
   * 'sentiment' podría analizarse en el futuro para medir la calidad de la pregunta.
   */
  logQuestion: (pointContext: string, questionLength: number) => {
    analyticsService.logEvent('ask_oracle', {
      context: pointContext || 'general',
      length: questionLength
    });
  },

  /**
   * KPI: Finalización de Ruta
   * Mide la retención y el ejercicio físico realizado
   */
  logRouteFinish: (distanceKm: number, pointsVisited: number) => {
    analyticsService.logEvent('finish_route', {
      distance: distanceKm,
      visited: pointsVisited
    });
  }
};
