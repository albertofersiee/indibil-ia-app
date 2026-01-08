
import { get, set, clear } from 'idb-keyval';

// Prefix keys to avoid collisions
const KEYS = {
  AUDIO: 'audio_',
  TEXT: 'text_'
};

export const storageService = {
  /**
   * Recupera una respuesta de texto cacheada
   */
  async getTextResponse(key: string): Promise<any | undefined> {
    try {
      return await get(KEYS.TEXT + key);
    } catch (e) {
      console.warn("Storage Error (Text):", e);
      return undefined;
    }
  },

  /**
   * Guarda una respuesta de texto
   */
  async setTextResponse(key: string, value: any): Promise<void> {
    try {
      await set(KEYS.TEXT + key, value);
    } catch (e) {
      console.warn("Storage Write Error (Text):", e);
    }
  },

  /**
   * Recupera un audio (base64) cacheado
   */
  async getAudio(key: string): Promise<string | undefined> {
    try {
      return await get(KEYS.AUDIO + key);
    } catch (e) {
      console.warn("Storage Error (Audio):", e);
      return undefined;
    }
  },

  /**
   * Guarda un audio (base64)
   */
  async setAudio(key: string, value: string): Promise<void> {
    try {
      await set(KEYS.AUDIO + key, value);
    } catch (e) {
      console.warn("Storage Write Error (Audio):", e);
    }
  },

  /**
   * Limpia TODA la base de datos IndexedDB
   */
  async clearAll(): Promise<void> {
    try {
      await clear();
    } catch (e) {
      console.warn("Storage Clear Error:", e);
    }
  }
};
