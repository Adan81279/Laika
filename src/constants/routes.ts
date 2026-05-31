// src/constants/routes.ts

export const ROUTES = {
  // Auth
  LOGIN: '/auth/login',
  REGISTER: '/auth/register',
  GUEST: '/auth/guest',

  // Main tabs
  HOME: '/(tabs)/home',
  EVENTS: '/(tabs)/events',
  TICKETS: '/(tabs)/tickets',
  CART: '/(tabs)/cart',
  PROFILE: '/(tabs)/profile',

  // Event detail
  EVENT_DETAIL: '/event/[id]',

  // Ticket flow
  TICKET_SELECT: '/ticket/select',
  SEAT_MAP: '/ticket/seats',
  CHECKOUT: '/ticket/checkout',

  // Merchandise
  MERCHANDISE: '/merchandise',

  // Admin
  ADMIN_DASHBOARD: '/admin/dashboard',
  ADMIN_EVENTS: '/admin/events',
  ADMIN_USERS: '/admin/users',
  ADMIN_TICKETS: '/admin/tickets',

  // Profile
  ACCESSIBILITY: '/profile/accessibility',
  PURCHASE_HISTORY: '/profile/history',
} as const;
