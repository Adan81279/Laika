// src/types/ticket.types.ts
import { TICKET_TYPES } from '../constants/ticketTypes';

export type TicketType = typeof TICKET_TYPES[keyof typeof TICKET_TYPES];

export type SeatStatus = 'available' | 'selected' | 'occupied' | 'reserved';

export interface Seat {
  id: string;
  row: string;
  number: number;
  section: string;
  status: SeatStatus;
  price: number;
  ticketType: TicketType;
}

export interface TicketTier {
  type: TicketType;
  name: string;
  description: string;
  price: number;
  originalPrice?: number;  // Para mostrar descuento
  benefits: string[];
  availability: number;    // Boletos disponibles
  maxPerPurchase: number;
  color: string;
  icon: string;
  requiresSeatSelection: boolean;
}

export interface CartItem {
  id: string;
  eventId: string;
  eventName: string;
  eventDate: string;
  ticketType: TicketType;
  tierName: string;
  quantity: number;
  pricePerUnit: number;
  seats?: Seat[];
  isMerchandise?: boolean;
  merchandiseSize?: string;
}

export interface MerchandiseItem {
  id: string;
  eventId: string;
  name: string;
  description: string;
  price: number;
  imageUrl: string;
  stock: number;
  sizes?: string[];
  category: 'shirt' | 'poster' | 'accessory' | 'album' | 'other';
}
