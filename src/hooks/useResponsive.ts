// src/hooks/useResponsive.ts
import { useState, useEffect } from 'react';
import { Dimensions, ScaledSize } from 'react-native';
import { breakpoints, gridColumns } from '../theme/spacing';

interface ResponsiveInfo {
  width: number;
  height: number;
  isPhone: boolean;
  isTablet: boolean;
  isLandscape: boolean;
  isPortrait: boolean;
  numColumns: number;
  scale: number;
  cardWidth: number;
}

const getInfo = (screen: ScaledSize): ResponsiveInfo => {
  const { width, height, scale } = screen;
  const isLandscape = width > height;
  const isTablet = width >= breakpoints.tablet;
  const isPhone = !isTablet;

  let numColumns: number;
  if (isTablet && isLandscape) numColumns = gridColumns.tabletLandscape;
  else if (isTablet) numColumns = gridColumns.tabletPortrait;
  else if (isLandscape) numColumns = gridColumns.phoneLandscape;
  else numColumns = gridColumns.phonePortrait;

  const horizontalPadding = 16 * 2 + (numColumns - 1) * 12;
  const cardWidth = (width - horizontalPadding) / numColumns;

  return {
    width, height, scale,
    isPhone, isTablet,
    isLandscape, isPortrait: !isLandscape,
    numColumns, cardWidth,
  };
};

export const useResponsive = (): ResponsiveInfo => {
  const [info, setInfo] = useState(() => getInfo(Dimensions.get('screen')));

  useEffect(() => {
    const sub = Dimensions.addEventListener('change', ({ screen }) => {
      setInfo(getInfo(screen));
    });
    return () => sub.remove();
  }, []);

  return info;
};
