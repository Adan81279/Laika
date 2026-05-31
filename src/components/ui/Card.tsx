// src/components/ui/Card.tsx
// Exports: Card, Badge, Typography, Separator
import React, { useContext } from 'react';
import { View, Text, StyleSheet, ViewStyle, TextStyle } from 'react-native';
import { AccessibilityContext } from '../../context/AccessibilityContext';
import { colors } from '../../theme/colors';
import { borderRadius, spacing } from '../../theme/spacing';
import { shadows } from '../../theme/shadows';
import { fontSizes, fontWeights, TextStyleKey, textStyles } from '../../theme/typography';

// ─────────────────────────────────────────────────────────────
// Card
// ─────────────────────────────────────────────────────────────
interface CardProps {
  children: React.ReactNode;
  style?: ViewStyle;
  elevated?: boolean;
  padding?: number;
}

export const Card: React.FC<CardProps> = ({
  children, style, elevated = false, padding = spacing.base,
}) => {
  const { highContrast } = useContext(AccessibilityContext);
  const bg = highContrast ? colors.highContrast.card : colors.background.card;
  const border = highContrast ? colors.highContrast.border : colors.border.subtle;

  return (
    <View style={[
      cardStyles.card,
      { backgroundColor: bg, borderColor: border, padding },
      elevated ? shadows.md : shadows.sm,
      style,
    ]}>
      {children}
    </View>
  );
};

const cardStyles = StyleSheet.create({
  card: {
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    overflow: 'hidden',
  },
});

// ─────────────────────────────────────────────────────────────
// Badge
// ─────────────────────────────────────────────────────────────
type BadgeVariant = 'primary' | 'success' | 'warning' | 'error' | 'info' | 'general' | 'vip' | 'platinum';

interface BadgeProps {
  label: string;
  variant?: BadgeVariant;
  size?: 'sm' | 'md';
}

const BADGE_COLORS: Record<BadgeVariant, { bg: string; text: string }> = {
  primary:  { bg: colors.primary + '22',            text: colors.primaryLight },
  success:  { bg: colors.status.success + '22',     text: colors.status.success },
  warning:  { bg: colors.status.warning + '22',     text: colors.status.warning },
  error:    { bg: colors.status.error + '22',       text: colors.status.error },
  info:     { bg: colors.status.info + '22',        text: colors.status.info },
  general:  { bg: colors.ticket.general + '22',     text: colors.ticket.general },
  vip:      { bg: colors.ticket.vip + '22',         text: colors.ticket.vip },
  platinum: { bg: colors.ticket.platinum + '22',    text: colors.ticket.platinum },
};

export const Badge: React.FC<BadgeProps> = ({ label, variant = 'primary', size = 'md' }) => {
  const { highContrast } = useContext(AccessibilityContext);
  const c = highContrast
    ? { bg: colors.highContrast.surface, text: colors.highContrast.secondary }
    : BADGE_COLORS[variant];
  const fontSize = size === 'sm' ? fontSizes.xs : fontSizes.sm;

  return (
    <View style={{
      backgroundColor: c.bg,
      borderRadius: borderRadius.full,
      paddingHorizontal: size === 'sm' ? 8 : 12,
      paddingVertical: size === 'sm' ? 2 : 4,
      alignSelf: 'flex-start',
    }}>
      <Text
        style={{ color: c.text, fontSize, fontWeight: fontWeights.semibold }}
        accessibilityRole="text"
      >
        {label}
      </Text>
    </View>
  );
};

// ─────────────────────────────────────────────────────────────
// Typography
// ─────────────────────────────────────────────────────────────
interface TypographyProps {
  variant?: TextStyleKey;
  color?: string;
  style?: TextStyle;
  children: React.ReactNode;
  numberOfLines?: number;
  accessibilityRole?: 'text' | 'header' | 'label' | 'summary' | 'link' | 'none';
}

export const Typography: React.FC<TypographyProps> = ({
  variant = 'body', color, style, children, numberOfLines, accessibilityRole = 'text',
}) => {
  const { highContrast, scaleFactor } = useContext(AccessibilityContext);
  const base = textStyles[variant];
  const textColor = color ?? (highContrast ? colors.highContrast.text : colors.text.primary);

  return (
    <Text
      style={[
        base,
        {
          fontSize: (base.fontSize as number) * scaleFactor,
          lineHeight: (base.lineHeight as number) * scaleFactor,
          color: textColor,
        },
        style,
      ]}
      numberOfLines={numberOfLines}
      accessibilityRole={accessibilityRole}
    >
      {children}
    </Text>
  );
};

// ─────────────────────────────────────────────────────────────
// Separator
// ─────────────────────────────────────────────────────────────
export const Separator: React.FC<{ style?: ViewStyle }> = ({ style }) => {
  const { highContrast } = useContext(AccessibilityContext);
  return (
    <View style={[{
      height: 1,
      backgroundColor: highContrast ? colors.highContrast.border : colors.border.default,
      marginVertical: spacing.md,
    }, style]} />
  );
};
