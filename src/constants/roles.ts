// src/constants/roles.ts

export const ROLES = {
  ADMIN: 'admin',
  USER: 'user',
  GUEST: 'guest',
} as const;

export const ROLE_LABELS: Record<string, string> = {
  [ROLES.ADMIN]: 'Administrador',
  [ROLES.USER]: 'Usuario',
  [ROLES.GUEST]: 'Invitado',
};

export const ROLE_PERMISSIONS = {
  [ROLES.ADMIN]: {
    canViewEvents: true,
    canBuyTickets: true,
    canReserveSeats: true,
    canBuyMerchandise: true,
    canManageEvents: true,
    canManageUsers: true,
    canManageTickets: true,
    canViewProfile: true,
    canViewDashboard: true,
  },
  [ROLES.USER]: {
    canViewEvents: true,
    canBuyTickets: true,
    canReserveSeats: true,
    canBuyMerchandise: true,
    canManageEvents: false,
    canManageUsers: false,
    canManageTickets: false,
    canViewProfile: true,
    canViewDashboard: false,
  },
  [ROLES.GUEST]: {
    canViewEvents: true,
    canBuyTickets: false,
    canReserveSeats: false,
    canBuyMerchandise: false,
    canManageEvents: false,
    canManageUsers: false,
    canManageTickets: false,
    canViewProfile: false,
    canViewDashboard: false,
  },
} as const;

export type Permission = keyof typeof ROLE_PERMISSIONS[typeof ROLES.ADMIN];
