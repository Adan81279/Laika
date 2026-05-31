// src/services/events.service.ts
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Event, EventFilters } from '../types/event.types';
import { MOCK_EVENTS } from './mockData';

const STORAGE_KEY = '@ticketmaster:events';
let eventsDB: Event[] | null = null;

const ensureLoaded = async () => {
  if (eventsDB) return;
  try {
    const stored = await AsyncStorage.getItem(STORAGE_KEY);
    if (stored) {
      eventsDB = JSON.parse(stored);
    } else {
      eventsDB = [...MOCK_EVENTS];
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(eventsDB));
    }
  } catch {
    eventsDB = [...MOCK_EVENTS];
  }
};

const persist = async () => {
  if (eventsDB) {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(eventsDB));
  }
};

export const eventsService = {
  async getEvents(filters?: EventFilters): Promise<Event[]> {
    await ensureLoaded();
    let results = eventsDB!.filter(e => e.isActive);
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
    await ensureLoaded();
    return eventsDB!.filter(e => e.isFeatured && e.isActive);
  },

  async getEventById(id: string): Promise<Event> {
    await ensureLoaded();
    const event = eventsDB!.find(e => e.id === id);
    if (!event) throw new Error('Evento no encontrado.');
    return event;
  },

  async createEvent(data: Omit<Event, 'id' | 'createdAt'>): Promise<Event> {
    await ensureLoaded();
    const newEvent: Event = {
      ...data,
      id: `e${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    eventsDB!.push(newEvent);
    await persist();
    return newEvent;
  },

  async updateEvent(id: string, data: Partial<Event>): Promise<Event> {
    await ensureLoaded();
    const idx = eventsDB!.findIndex(e => e.id === id);
    if (idx === -1) throw new Error('Evento no encontrado.');
    eventsDB![idx] = { ...eventsDB![idx], ...data };
    await persist();
    return eventsDB![idx];
  },

  async deleteEvent(id: string): Promise<void> {
    await ensureLoaded();
    eventsDB = eventsDB!.filter(e => e.id !== id);
    await persist();
  },
};
