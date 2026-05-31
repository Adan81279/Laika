// src/services/events.service.ts
import { Event, EventFilters } from '../types/event.types';
import { MOCK_EVENTS } from './mockData';

let eventsDB: Event[] = [...MOCK_EVENTS];

export const eventsService = {
  async getEvents(filters?: EventFilters): Promise<Event[]> {
    await new Promise(r => setTimeout(r, 600));
    let results = eventsDB.filter(e => e.isActive);
    if (filters?.genre) results = results.filter(e => e.genres.includes(filters.genre!));
    if (filters?.city) results = results.filter(e => e.venue.city.toLowerCase().includes(filters.city!.toLowerCase()));
    if (filters?.searchQuery) {
      const q = filters.searchQuery.toLowerCase();
      results = results.filter(e =>
        e.title.toLowerCase().includes(q) ||
        e.artists.some(a => a.name.toLowerCase().includes(q)) ||
        e.tags.some(t => t.includes(q))
      );
    }
    if (filters?.priceMin !== undefined || filters?.priceMax !== undefined) {
      // Filtro de precio aplicado a nivel de tiers en componente
    }
    return results;
  },

  async getFeaturedEvents(): Promise<Event[]> {
    await new Promise(r => setTimeout(r, 400));
    return eventsDB.filter(e => e.isFeatured && e.isActive);
  },

  async getEventById(id: string): Promise<Event> {
    await new Promise(r => setTimeout(r, 300));
    const event = eventsDB.find(e => e.id === id);
    if (!event) throw new Error('Evento no encontrado.');
    return event;
  },

  async createEvent(data: Omit<Event, 'id' | 'createdAt'>): Promise<Event> {
    await new Promise(r => setTimeout(r, 700));
    const newEvent: Event = {
      ...data,
      id: `e${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    eventsDB.push(newEvent);
    return newEvent;
  },

  async updateEvent(id: string, data: Partial<Event>): Promise<Event> {
    await new Promise(r => setTimeout(r, 600));
    const idx = eventsDB.findIndex(e => e.id === id);
    if (idx === -1) throw new Error('Evento no encontrado.');
    eventsDB[idx] = { ...eventsDB[idx], ...data };
    return eventsDB[idx];
  },

  async deleteEvent(id: string): Promise<void> {
    await new Promise(r => setTimeout(r, 500));
    eventsDB = eventsDB.filter(e => e.id !== id);
  },
};
