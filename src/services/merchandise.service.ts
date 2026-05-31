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
};
