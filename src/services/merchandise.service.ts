// src/services/merchandise.service.ts
import { MerchandiseItem } from '../types/ticket.types';
import { MOCK_MERCHANDISE } from './mockData';

let merchandiseDB: MerchandiseItem[] = [...MOCK_MERCHANDISE];

export const merchandiseService = {
  async getMerchandiseByEvent(eventId: string): Promise<MerchandiseItem[]> {
    await new Promise(r => setTimeout(r, 400));
    return merchandiseDB.filter(m => m.eventId === eventId && m.stock > 0);
  },

  async getAllMerchandise(): Promise<MerchandiseItem[]> {
    await new Promise(r => setTimeout(r, 400));
    return [...merchandiseDB];
  },

  async createMerchandise(data: Omit<MerchandiseItem, 'id'>): Promise<MerchandiseItem> {
    await new Promise(r => setTimeout(r, 500));
    const newItem: MerchandiseItem = {
      ...data,
      id: `m${Date.now()}`,
    };
    merchandiseDB.push(newItem);
    return newItem;
  },

  async updateMerchandise(id: string, data: Partial<MerchandiseItem>): Promise<MerchandiseItem> {
    await new Promise(r => setTimeout(r, 500));
    const idx = merchandiseDB.findIndex(m => m.id === id);
    if (idx === -1) throw new Error('Producto no encontrado.');
    merchandiseDB[idx] = { ...merchandiseDB[idx], ...data };
    return merchandiseDB[idx];
  },

  async deleteMerchandise(id: string): Promise<void> {
    await new Promise(r => setTimeout(r, 400));
    merchandiseDB = merchandiseDB.filter(m => m.id !== id);
  },
};
