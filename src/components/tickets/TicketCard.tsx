// src/components/tickets/TicketCard.tsx
import React, { useContext } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { AccessibilityContext } from '../../context/AccessibilityContext';
import { colors } from '../../theme/colors';
import { borderRadius, spacing } from '../../theme/spacing';
import { fontSizes, fontWeights } from '../../theme/typography';
import { shadows } from '../../theme/shadows';
import { TicketTier } from '../../types/ticket.types';
import { formatPrice, formatAvailability } from '../../utils/formatters';

interface TicketCardProps {
  tier: TicketTier;
  selected?: boolean;
  onSelect: () => void;
}

export const TicketCard: React.FC<TicketCardProps> = ({ tier, selected = false, onSelect }) => {
  const { highContrast, scaleFactor } = useContext(AccessibilityContext);
  const bg = highContrast ? colors.highContrast.card : colors.background.card;
  const textColor = highContrast ? colors.highContrast.text : colors.text.primary;
  const tierColor = highContrast ? colors.highContrast.secondary : tier.color;

  const availabilityLabel = formatAvailability(tier.availability);
  const isLow = tier.availability <= 50;

  return (
    <TouchableOpacity
      onPress={onSelect}
      style={[
        styles.card,
        { backgroundColor: bg, borderColor: selected ? tierColor : colors.border.default },
        selected && { borderWidth: 2, ...shadows.primary },
      ]}
      accessibilityRole="radio"
      accessibilityLabel={`Boleto ${tier.name}, ${formatPrice(tier.price)}, ${availabilityLabel}`}
      accessibilityHint="Toca para seleccionar este tipo de boleto"
      accessibilityState={{ selected, checked: selected }}
      activeOpacity={0.85}
    >
      {/* Header */}
      <View style={[styles.header, { backgroundColor: tierColor + '18', borderBottomColor: tierColor + '40' }]}>
        <View style={styles.headerLeft}>
          <Text style={[styles.icon, { fontSize: fontSizes.xxl * scaleFactor }]}>{tier.icon}</Text>
          <View style={{ marginLeft: spacing.sm }}>
            <Text style={[styles.tierName, { color: tierColor, fontSize: fontSizes.lg * scaleFactor }]}>
              {tier.name}
            </Text>
            <Text style={[styles.description, { color: textColor, fontSize: fontSizes.xs * scaleFactor }]} numberOfLines={2}>
              {tier.description}
            </Text>
          </View>
        </View>
        <View style={styles.priceContainer}>
          {tier.originalPrice && (
            <Text style={[styles.originalPrice, { fontSize: fontSizes.sm * scaleFactor }]}>
              {formatPrice(tier.originalPrice)}
            </Text>
          )}
          <Text style={[styles.price, { color: tierColor, fontSize: fontSizes.xl * scaleFactor }]}>
            {formatPrice(tier.price)}
          </Text>
          <Text style={[styles.perTicket, { fontSize: fontSizes.xs * scaleFactor }]}>por boleto</Text>
        </View>
      </View>

      {/* Benefits */}
      <View style={styles.benefits}>
        {tier.benefits.map((b, i) => (
          <View key={i} style={styles.benefitRow}>
            <Text style={[styles.checkIcon, { color: tierColor }]}>✓</Text>
            <Text style={[styles.benefitText, { color: textColor, fontSize: fontSizes.sm * scaleFactor }]}>{b}</Text>
          </View>
        ))}
      </View>

      {/* Footer */}
      <View style={styles.footer}>
        <Text style={[
          styles.availability,
          { color: isLow ? colors.status.warning : colors.status.success, fontSize: fontSizes.xs * scaleFactor }
        ]}>
          {isLow ? '⚠ ' : '● '}{availabilityLabel}
        </Text>
        {selected && (
          <View style={[styles.selectedBadge, { backgroundColor: tierColor }]}>
            <Text style={styles.selectedText}>Seleccionado ✓</Text>
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: borderRadius.lg, borderWidth: 1.5,
    marginBottom: spacing.md, overflow: 'hidden',
  },
  header: {
    flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between',
    padding: spacing.base, borderBottomWidth: 1,
  },
  headerLeft: { flexDirection: 'row', alignItems: 'center', flex: 1, marginRight: spacing.sm },
  icon: { lineHeight: undefined },
  tierName: { fontWeight: fontWeights.extrabold },
  description: { marginTop: 2, color: colors.text.secondary },
  priceContainer: { alignItems: 'flex-end' },
  price: { fontWeight: fontWeights.extrabold },
  originalPrice: { color: colors.text.tertiary, textDecorationLine: 'line-through', textAlign: 'right' },
  perTicket: { color: colors.text.secondary },
  benefits: { padding: spacing.base, gap: 6 },
  benefitRow: { flexDirection: 'row', alignItems: 'flex-start' },
  checkIcon: { fontWeight: fontWeights.bold, marginRight: 8, marginTop: 1 },
  benefitText: {},
  footer: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: spacing.base, paddingBottom: spacing.base,
  },
  availability: { fontWeight: fontWeights.medium },
  selectedBadge: {
    borderRadius: borderRadius.full, paddingHorizontal: 12, paddingVertical: 4,
  },
  selectedText: { color: colors.white, fontSize: fontSizes.xs, fontWeight: fontWeights.bold },
});
