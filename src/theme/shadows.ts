// src/theme/shadows.ts
import { Platform } from 'react-native';

const createShadow = (elevation: number) => {
  if (Platform.OS === 'android') {
    return { elevation };
  }
  const opacity = 0.1 + elevation * 0.02;
  const radius = elevation * 2;
  const offset = elevation;
  return {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: offset },
    shadowOpacity: opacity,
    shadowRadius: radius,
  };
};

export const shadows = {
  none: {},
  sm: createShadow(2),
  md: createShadow(4),
  lg: createShadow(8),
  xl: createShadow(16),
  // Sombras con color de marca
  primary: Platform.select({
    ios: {
      shadowColor: '#E63946',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.3,
      shadowRadius: 12,
    },
    android: { elevation: 8 },
    default: {},
  }),
  accent: Platform.select({
    ios: {
      shadowColor: '#F4A261',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.25,
      shadowRadius: 10,
    },
    android: { elevation: 6 },
    default: {},
  }),
} as const;
