// src/context/AccessibilityContext.tsx
import React, { createContext, useState, useEffect, useCallback, useContext } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type TextScaleOption = 'small' | 'normal' | 'large' | 'xlarge';

export const TEXT_SCALE_VALUES: Record<TextScaleOption, number> = {
  small: 0.85,
  normal: 1.0,
  large: 1.2,
  xlarge: 1.45,
};

export const TEXT_SCALE_LABELS: Record<TextScaleOption, string> = {
  small: 'Pequeño',
  normal: 'Normal',
  large: 'Grande',
  xlarge: 'Extra Grande',
};

interface AccessibilitySettings {
  textScale: TextScaleOption;
  highContrast: boolean;
  reduceMotion: boolean;
  screenReaderHints: boolean;
}

interface AccessibilityContextType extends AccessibilitySettings {
  scaleFactor: number;
  setTextScale: (scale: TextScaleOption) => void;
  toggleHighContrast: () => void;
  toggleReduceMotion: () => void;
  toggleScreenReaderHints: () => void;
  resetSettings: () => void;
}

const DEFAULT_SETTINGS: AccessibilitySettings = {
  textScale: 'normal',
  highContrast: false,
  reduceMotion: false,
  screenReaderHints: true,
};

const STORAGE_KEY = '@ticketmaster:accessibility';

export const AccessibilityContext = createContext<AccessibilityContextType>({} as AccessibilityContextType);

export const AccessibilityProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [settings, setSettings] = useState<AccessibilitySettings>(DEFAULT_SETTINGS);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY).then(stored => {
      if (stored) setSettings(JSON.parse(stored));
    });
  }, []);

  const save = (updated: AccessibilitySettings) => {
    setSettings(updated);
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  };

  const setTextScale = useCallback((scale: TextScaleOption) => {
    save({ ...settings, textScale: scale });
  }, [settings]);

  const toggleHighContrast = useCallback(() => {
    save({ ...settings, highContrast: !settings.highContrast });
  }, [settings]);

  const toggleReduceMotion = useCallback(() => {
    save({ ...settings, reduceMotion: !settings.reduceMotion });
  }, [settings]);

  const toggleScreenReaderHints = useCallback(() => {
    save({ ...settings, screenReaderHints: !settings.screenReaderHints });
  }, [settings]);

  const resetSettings = useCallback(() => {
    save(DEFAULT_SETTINGS);
  }, []);

  return (
    <AccessibilityContext.Provider value={{
      ...settings,
      scaleFactor: TEXT_SCALE_VALUES[settings.textScale],
      setTextScale,
      toggleHighContrast,
      toggleReduceMotion,
      toggleScreenReaderHints,
      resetSettings,
    }}>
      {children}
    </AccessibilityContext.Provider>
  );
};

export const useAccessibility = () => useContext(AccessibilityContext);
