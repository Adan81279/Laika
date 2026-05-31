// src/constants/ticketTypes.ts
import { colors } from '../theme/colors';

export const TICKET_TYPES = {
  GENERAL: 'general',
  VIP: 'vip',
  PLATINUM: 'platinum',
} as const;

export const TICKET_TIERS_CONFIG = [
  {
    type: TICKET_TYPES.GENERAL,
    name: 'General',
    description: 'Área abierta sin asiento asignado. Vive la experiencia completa.',
    benefits: [
      'Acceso al área general',
      'Zona de food & drinks',
      'Pantallas gigantes',
    ],
    color: colors.ticket.general,
    colorDark: colors.ticket.generalDark,
    icon: '🎟️',
    requiresSeatSelection: false,
    maxPerPurchase: 10,
  },
  {
    type: TICKET_TYPES.VIP,
    name: 'VIP',
    description: 'Zona preferencial con asiento asignado y acceso anticipado al venue.',
    benefits: [
      'Asiento asignado en zona VIP',
      'Acceso anticipado 1h antes',
      'Área VIP exclusiva',
      'Bar con consumo incluido',
      'Meet & Greet con artistas',
    ],
    color: colors.ticket.vip,
    colorDark: colors.ticket.vipDark,
    icon: '⭐',
    requiresSeatSelection: true,
    maxPerPurchase: 6,
  },
  {
    type: TICKET_TYPES.PLATINUM,
    name: 'Platinum',
    description: 'La experiencia definitiva. Vista privilegiada, mercancía exclusiva y más.',
    benefits: [
      'Asiento premium frente al escenario',
      'Acceso anticipado 2h antes',
      'Lounge Platinum privado',
      'Open bar premium',
      'Meet & Greet VIP con foto',
      'Kit de mercancía exclusiva',
      'Estacionamiento incluido',
    ],
    color: colors.ticket.platinum,
    colorDark: colors.ticket.platinumDark,
    icon: '💎',
    requiresSeatSelection: true,
    maxPerPurchase: 4,
  },
] as const;
