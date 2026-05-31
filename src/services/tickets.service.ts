// src/services/tickets.service.ts
import { TicketTier, Seat } from '../types/ticket.types';
import { MOCK_TICKET_TIERS } from './mockData';
import { TICKET_TYPES } from '../constants/ticketTypes';
import { colors } from '../theme/colors';

// Genera un mapa de asientos para un evento
const generateSeats = (eventId: string): Seat[] => {
  const seats: Seat[] = [];
  const sections = ['A', 'B', 'C', 'D'];
  const occupiedRatio = 0.35; // 35% ocupados aleatoriamente

  sections.forEach(section => {
    for (let row = 1; row <= 8; row++) {
      for (let num = 1; num <= 10; num++) {
        const isOccupied = Math.random() < occupiedRatio;
        const isVip = section === 'A' || section === 'B';
        seats.push({
          id: `${eventId}-${section}${row}-${num}`,
          row: `${section}${row}`,
          number: num,
          section,
          status: isOccupied ? 'occupied' : 'available',
          price: isVip ? 2400 : 1200,
          ticketType: isVip ? 'vip' : 'general',
        });
      }
    }
  });
  return seats;
};

const DEFAULT_TIERS: TicketTier[] = [
  { type: TICKET_TYPES.GENERAL, name: 'General', description: 'Acceso al área general del evento', price: 750, benefits: ['Área general', 'Barras', 'Pantallas'], availability: 10000, maxPerPurchase: 10, color: colors.ticket.general, icon: '🎟️', requiresSeatSelection: false },
  { type: TICKET_TYPES.VIP, name: 'VIP', description: 'Zona preferencial con asiento', price: 2000, benefits: ['Asiento VIP', 'Barra incluida', 'Acceso anticipado'], availability: 1000, maxPerPurchase: 6, color: colors.ticket.vip, icon: '⭐', requiresSeatSelection: true },
  { type: TICKET_TYPES.PLATINUM, name: 'Platinum', description: 'Experiencia premium completa', price: 4500, benefits: ['Asiento premium', 'Open bar', 'Meet & Greet', 'Merch'], availability: 300, maxPerPurchase: 4, color: colors.ticket.platinum, icon: '💎', requiresSeatSelection: true },
];

const seatsCache: Record<string, Seat[]> = {};
const tiersCache: Record<string, TicketTier[]> = { ...MOCK_TICKET_TIERS };

export const ticketsService = {
  async getTiersForEvent(eventId: string): Promise<TicketTier[]> {
    await new Promise(r => setTimeout(r, 400));
    if (!tiersCache[eventId]) {
      tiersCache[eventId] = DEFAULT_TIERS.map(t => ({ ...t, availability: Math.floor(t.availability * (0.7 + Math.random() * 0.3)) }));
    }
    return [...tiersCache[eventId]];
  },

  async getSeatsForEvent(eventId: string): Promise<Seat[]> {
    await new Promise(r => setTimeout(r, 500));
    if (!seatsCache[eventId]) {
      seatsCache[eventId] = generateSeats(eventId);
    }
    return [...seatsCache[eventId]];
  },

  async reserveSeat(eventId: string, seatId: string): Promise<void> {
    await new Promise(r => setTimeout(r, 300));
    if (seatsCache[eventId]) {
      const seat = seatsCache[eventId].find(s => s.id === seatId);
      if (seat) seat.status = 'selected';
    }
  },

  async releaseSeat(eventId: string, seatId: string): Promise<void> {
    await new Promise(r => setTimeout(r, 200));
    if (seatsCache[eventId]) {
      const seat = seatsCache[eventId].find(s => s.id === seatId);
      if (seat && seat.status === 'selected') seat.status = 'available';
    }
  },
};
