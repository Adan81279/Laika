// src/theme/index.ts
// Exportación unificada del sistema de diseño

export * from './colors';
export * from './typography';
export * from './spacing';
export * from './shadows';

import { colors } from './colors';
import { fontSizes, fontWeights, lineHeights, textStyles, getScaledSize } from './typography';
import { spacing, borderRadius, iconSizes, layout, breakpoints, gridColumns } from './spacing';
import { shadows } from './shadows';

export const theme = {
  colors,
  fontSizes,
  fontWeights,
  lineHeights,
  textStyles,
  getScaledSize,
  spacing,
  borderRadius,
  iconSizes,
  layout,
  breakpoints,
  gridColumns,
  shadows,
} as const;

export type Theme = typeof theme;
