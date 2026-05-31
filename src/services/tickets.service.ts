// src/services/tickets.service.ts
import { TicketTier, Seat } from '../types/ticket.types';
import { MOCK_TICKET_TIERS } from './mockData';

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

const seatsCache: Record<string, Seat[]> = {};

export const ticketsService = {
  async getTiersForEvent(eventId: string): Promise<TicketTier[]> {
    await new Promise(r => setTimeout(r, 400));
    return MOCK_TICKET_TIERS[eventId] || MOCK_TICKET_TIERS['default'] || [];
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
