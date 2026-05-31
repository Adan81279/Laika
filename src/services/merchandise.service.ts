// src/services/merchandise.service.ts
import AsyncStorage from '@react-native-async-storage/async-storage';
import { MerchandiseItem } from '../types/ticket.types';
import { MOCK_MERCHANDISE } from './mockData';

const STORAGE_KEY = '@ticketmaster:merchandise';
let merchandiseDB: MerchandiseItem[] | null = null;

const ensureLoaded = async () => {
  if (merchandiseDB) return;
  try {
    const stored = await AsyncStorage.getItem(STORAGE_KEY);
    if (stored) {
      merchandiseDB = JSON.parse(stored);
    } else {
      merchandiseDB = [...MOCK_MERCHANDISE];
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(merchandiseDB));
    }
  } catch {
    merchandiseDB = [...MOCK_MERCHANDISE];
  }
};

const persist = async () => {
  if (merchandiseDB) {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(merchandiseDB));
  }
};

export const merchandiseService = {
  async getMerchandiseByEvent(eventId: string): Promise<MerchandiseItem[]> {
    await ensureLoaded();
    return merchandiseDB!.filter(m => m.eventId === eventId && m.stock > 0);
  },

  async getAllMerchandise(): Promise<MerchandiseItem[]> {
    await ensureLoaded();
    return [...merchandiseDB!];
  },

  async createMerchandise(data: Omit<MerchandiseItem, 'id'>): Promise<MerchandiseItem> {
    await ensureLoaded();
    const newItem: MerchandiseItem = {
      ...data,
      id: `m${Date.now()}`,
    };
    merchandiseDB!.push(newItem);
    await persist();
    return newItem;
  },

  async updateMerchandise(id: string, data: Partial<MerchandiseItem>): Promise<MerchandiseItem> {
    await ensureLoaded();
    const idx = merchandiseDB!.findIndex(m => m.id === id);
    if (idx === -1) throw new Error('Producto no encontrado.');
    merchandiseDB![idx] = { ...merchandiseDB![idx], ...data };
    await persist();
    return merchandiseDB![idx];
  },

  async deleteMerchandise(id: string): Promise<void> {
    await ensureLoaded();
    merchandiseDB = merchandiseDB!.filter(m => m.id !== id);
    await persist();
  },
};
