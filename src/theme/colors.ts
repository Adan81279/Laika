// src/theme/colors.ts
// Paleta principal con variantes accesibles WCAG AA (4.5:1 contraste mínimo)

export const colors = {
  // Colores de marca
  primary: '#E63946',        // Rojo vibrante — acción principal
  primaryDark: '#C1121F',    // Rojo oscuro para hover/press
  primaryLight: '#FF6B6B',   // Rojo claro — AAA sobre fondos oscuros
  secondary: '#1D3557',      // Azul oscuro — profundidad
  secondaryLight: '#457B9D', // Azul medio
  accent: '#F4A261',         // Naranja — destacados y badges
  accentDark: '#E76F51',     // Naranja oscuro

  // Fondos (dark-first)
  background: {
    dark: '#0A0A0F',         // Fondo principal
    card: '#16161E',         // Fondo de tarjetas
    surface: '#1F1F2E',      // Superficies elevadas
    elevated: '#2A2A3E',     // Modales, drawers
    input: '#12121A',        // Campos de entrada
  },

  // Texto
  text: {
    primary: '#FFFFFF',      // Contraste 21:1 sobre dark bg
    secondary: '#A8A8B3',    // Contraste 5.8:1 sobre dark bg ✓ AA
    tertiary: '#6B6B7B',     // Contraste 3.5:1 — solo texto grande
    disabled: '#3A3A4E',
    inverse: '#0A0A0F',      // Texto oscuro sobre fondos claros
  },

  // Estados semánticos
  status: {
    success: '#2ECC71',
    successDark: '#27AE60',
    warning: '#F39C12',
    warningDark: '#D68910',
    error: '#E74C3C',
    errorDark: '#C0392B',
    info: '#3498DB',
    infoDark: '#2980B9',
  },

  // Tipos de boleto
  ticket: {
    general: '#4ECDC4',      // Teal — General
    generalDark: '#2EB3AA',
    vip: '#F4A261',          // Naranja — VIP
    vipDark: '#E76F51',
    platinum: '#A8DADC',     // Platino/azul claro — Platinum
    platinumDark: '#84C9CB',
  },

  // Asientos (mapa)
  seat: {
    available: '#2ECC71',
    selected: '#E63946',
    occupied: '#3A3A4E',
    hover: '#F4A261',
  },

  // Alto contraste (modo accesibilidad)
  highContrast: {
    background: '#000000',
    surface: '#0F0F0F',
    card: '#1A1A1A',
    primary: '#FF4444',
    text: '#FFFFFF',
    secondary: '#FFFF00',   // Amarillo — contraste máximo
    border: '#FFFFFF',
    success: '#00FF88',
    warning: '#FFD700',
    error: '#FF3333',
  },

  // Bordes
  border: {
    default: '#2A2A3E',
    focus: '#E63946',
    subtle: '#1F1F2E',
  },

  // Géneros musicales (chips de categoría)
  genre: {
    pop: '#FF6B9D',
    rock: '#FF8C42',
    electronic: '#A78BFA',
    regional: '#34D399',
    jazz: '#60A5FA',
    classical: '#F9A8D4',
    hiphop: '#FCD34D',
    latin: '#FB923C',
  },

  transparent: 'transparent',
  white: '#FFFFFF',
  black: '#000000',
} as const;

export type ColorKeys = typeof colors;
