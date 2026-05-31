// src/types/user.types.ts
import { ROLES } from '../constants/roles';

export type UserRole = typeof ROLES[keyof typeof ROLES];

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar?: string;
  phone?: string;
  createdAt: string;
  isActive: boolean;
  purchaseHistory: PurchaseHistoryItem[];
}

export interface PurchaseHistoryItem {
  id: string;
  eventId: string;
  eventName: string;
  ticketType: string;
  quantity: number;
  totalPrice: number;
  purchaseDate: string;
  status: 'confirmed' | 'pending' | 'cancelled';
  seatNumbers?: string[];
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  name: string;
  email: string;
  password: string;
  phone?: string;
}
