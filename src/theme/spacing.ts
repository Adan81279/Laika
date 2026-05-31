// src/theme/spacing.ts

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  base: 16,
  lg: 20,
  xl: 24,
  xxl: 32,
  xxxl: 48,
  huge: 64,
} as const;

export type SpacingKey = keyof typeof spacing;

export const borderRadius = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  full: 9999,
} as const;

export const iconSizes = {
  xs: 14,
  sm: 18,
  md: 22,
  lg: 28,
  xl: 36,
  xxl: 48,
} as const;

export const layout = {
  screenPaddingH: 16,
  screenPaddingV: 20,
  cardPadding: 16,
  sectionGap: 24,
  tabBarHeight: 64,
  headerHeight: 60,
  inputHeight: 52,
  buttonHeight: 52,
  buttonHeightSm: 40,
} as const;

// Breakpoints para responsividad
export const breakpoints = {
  phone: 480,
  tablet: 768,
  desktop: 1024,
} as const;

// Columnas del grid por tipo de dispositivo/orientación
export const gridColumns = {
  phonePortrait: 1,
  phoneLandscape: 2,
  tabletPortrait: 2,
  tabletLandscape: 3,
} as const;
