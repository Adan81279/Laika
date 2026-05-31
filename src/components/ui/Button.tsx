// src/components/ui/Button.tsx
import React, { useContext } from 'react';
import {
  TouchableOpacity, Text, ActivityIndicator,
  StyleSheet, ViewStyle, TextStyle, View,
} from 'react-native';
import { AccessibilityContext } from '../../context/AccessibilityContext';
import { colors } from '../../theme/colors';
import { borderRadius, layout } from '../../theme/spacing';
import { fontSizes, fontWeights } from '../../theme/typography';
import { shadows } from '../../theme/shadows';
import { a11yButton } from '../../utils/accessibility';

type Variant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
type Size = 'sm' | 'md' | 'lg';

interface ButtonProps {
  label: string;
  onPress: () => void;
  variant?: Variant;
  size?: Size;
  disabled?: boolean;
  loading?: boolean;
  fullWidth?: boolean;
  icon?: React.ReactNode;
  iconPosition?: 'left' | 'right';
  style?: ViewStyle;
  accessibilityHint?: string;
}

export const Button: React.FC<ButtonProps> = ({
  label, onPress, variant = 'primary', size = 'md',
  disabled = false, loading = false, fullWidth = false,
  icon, iconPosition = 'left', style, accessibilityHint,
}) => {
  const { highContrast, scaleFactor } = useContext(AccessibilityContext);

  const getColors = () => {
    if (highContrast) {
      return {
        primary: { bg: colors.highContrast.primary, text: colors.highContrast.text, border: 'transparent' },
        secondary: { bg: colors.highContrast.surface, text: colors.highContrast.text, border: colors.highContrast.border },
        outline: { bg: 'transparent', text: colors.highContrast.text, border: colors.highContrast.border },
        ghost: { bg: 'transparent', text: colors.highContrast.text, border: 'transparent' },
        danger: { bg: colors.highContrast.error, text: colors.highContrast.text, border: 'transparent' },
      }[variant];
    }
    return {
      primary: { bg: colors.primary, text: colors.white, border: 'transparent' },
      secondary: { bg: colors.background.surface, text: colors.text.primary, border: colors.border.default },
      outline: { bg: 'transparent', text: colors.primary, border: colors.primary },
      ghost: { bg: 'transparent', text: colors.text.secondary, border: 'transparent' },
      danger: { bg: colors.status.error, text: colors.white, border: 'transparent' },
    }[variant];
  };

  const heights: Record<Size, number> = { sm: 40, md: layout.buttonHeight, lg: 60 };
  const fontSizeMap: Record<Size, number> = {
    sm: fontSizes.sm * scaleFactor,
    md: fontSizes.base * scaleFactor,
    lg: fontSizes.md * scaleFactor,
  };

  const c = getColors();
  const isDisabled = disabled || loading;

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={isDisabled}
      style={[
        styles.base,
        {
          backgroundColor: c.bg,
          borderColor: c.border,
          height: heights[size],
          opacity: isDisabled ? 0.5 : 1,
          ...(fullWidth ? { alignSelf: 'stretch' as const } : {}),
          ...(variant === 'primary' ? shadows.primary : {}),
        },
        style,
      ]}
      activeOpacity={0.75}
      {...a11yButton(label, accessibilityHint)}
      accessibilityState={{ disabled: isDisabled, busy: loading }}
    >
      {loading ? (
        <ActivityIndicator color={c.text} size="small" />
      ) : (
        <View style={styles.content}>
          {icon && iconPosition === 'left' && <View style={styles.iconLeft}>{icon}</View>}
          <Text style={[styles.label, { color: c.text, fontSize: fontSizeMap[size] }]}>
            {label}
          </Text>
          {icon && iconPosition === 'right' && <View style={styles.iconRight}>{icon}</View>}
        </View>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  base: {
    borderRadius: borderRadius.md,
    borderWidth: 1.5,
    paddingHorizontal: 20,
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 80,
  },
  content: { flexDirection: 'row', alignItems: 'center' },
  label: { fontWeight: fontWeights.semibold, textAlign: 'center' },
  iconLeft: { marginRight: 8 },
  iconRight: { marginLeft: 8 },
});
