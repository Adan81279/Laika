// src/components/layout/Header.tsx
import React, { useContext } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AccessibilityContext } from '../../context/AccessibilityContext';
import { colors } from '../../theme/colors';
import { spacing, layout } from '../../theme/spacing';
import { fontSizes, fontWeights } from '../../theme/typography';
import { shadows } from '../../theme/shadows';

interface HeaderProps {
  title: string;
  subtitle?: string;
  leftAction?: { icon: string; onPress: () => void; label: string };
  rightAction?: { icon: string; onPress: () => void; label: string; badge?: number };
  transparent?: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  title, subtitle, leftAction, rightAction, transparent = false,
}) => {
  const { highContrast, scaleFactor } = useContext(AccessibilityContext);
  const insets = useSafeAreaInsets();

  const bg = transparent
    ? 'transparent'
    : (highContrast ? colors.highContrast.surface : colors.background.surface);
  const textColor = highContrast ? colors.highContrast.text : colors.text.primary;

  return (
    <View style={[
      styles.container,
      { backgroundColor: bg, paddingTop: insets.top + spacing.sm },
      !transparent && shadows.sm,
    ]}>
      <View style={styles.left}>
        {leftAction && (
          <TouchableOpacity
            onPress={leftAction.onPress}
            style={styles.action}
            accessibilityRole="button"
            accessibilityLabel={leftAction.label}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Text style={[styles.actionIcon, { color: textColor }]}>{leftAction.icon}</Text>
          </TouchableOpacity>
        )}
      </View>

      <View style={styles.center}>
        <Text
          style={[styles.title, { color: textColor, fontSize: fontSizes.md * scaleFactor }]}
          accessibilityRole="header"
          numberOfLines={1}
        >
          {title}
        </Text>
        {subtitle && (
          <Text style={[styles.subtitle, { color: colors.text.secondary, fontSize: fontSizes.xs * scaleFactor }]}>
            {subtitle}
          </Text>
        )}
      </View>

      <View style={styles.right}>
        {rightAction && (
          <TouchableOpacity
            onPress={rightAction.onPress}
            style={styles.action}
            accessibilityRole="button"
            accessibilityLabel={
              rightAction.badge
                ? `${rightAction.label}, ${rightAction.badge} elementos`
                : rightAction.label
            }
          >
            <Text style={[styles.actionIcon, { color: textColor }]}>{rightAction.icon}</Text>
            {rightAction.badge !== undefined && rightAction.badge > 0 && (
              <View style={styles.badge}>
                <Text style={styles.badgeText}>
                  {rightAction.badge > 99 ? '99+' : rightAction.badge}
                </Text>
              </View>
            )}
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.base,
    paddingBottom: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.default,
  },
  left: { width: 44, alignItems: 'flex-start' },
  center: { flex: 1, alignItems: 'center' },
  right: { width: 44, alignItems: 'flex-end' },
  action: { padding: 8 },
  actionIcon: { fontSize: 22 },
  title: { fontWeight: fontWeights.semibold },
  subtitle: {},
  badge: {
    position: 'absolute',
    top: 0,
    right: 0,
    backgroundColor: colors.primary,
    borderRadius: 10,
    minWidth: 18,
    height: 18,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  badgeText: {
    color: colors.white,
    fontSize: 10,
    fontWeight: fontWeights.bold,
  },
});
