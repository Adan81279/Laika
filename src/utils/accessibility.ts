// src/utils/accessibility.ts
import { AccessibilityProps } from 'react-native';

// Helpers para etiquetar elementos accesibles de forma consistente

export const a11yButton = (label: string, hint?: string): AccessibilityProps => ({
  accessible: true,
  accessibilityRole: 'button',
  accessibilityLabel: label,
  ...(hint ? { accessibilityHint: hint } : {}),
});

export const a11yImage = (label: string): AccessibilityProps => ({
  accessible: true,
  accessibilityRole: 'image',
  accessibilityLabel: label,
});

export const a11yDecorative = (): AccessibilityProps => ({
  accessible: false,
  accessibilityElementsHidden: true,
  importantForAccessibility: 'no-hide-descendants' as const,
});

export const a11yHeading = (label: string): AccessibilityProps => ({
  accessible: true,
  accessibilityRole: 'header',
  accessibilityLabel: label,
});

export const a11yText = (label?: string): AccessibilityProps => ({
  accessible: true,
  accessibilityRole: 'text',
  ...(label ? { accessibilityLabel: label } : {}),
});

export const a11yLink = (label: string, hint?: string): AccessibilityProps => ({
  accessible: true,
  accessibilityRole: 'link',
  accessibilityLabel: label,
  ...(hint ? { accessibilityHint: hint } : {}),
});

export const a11ySwitch = (label: string, value: boolean): AccessibilityProps => ({
  accessible: true,
  accessibilityRole: 'switch',
  accessibilityLabel: label,
  accessibilityState: { checked: value },
});

export const a11yTab = (label: string, selected: boolean): AccessibilityProps => ({
  accessible: true,
  accessibilityRole: 'tab',
  accessibilityLabel: label,
  accessibilityState: { selected },
});
