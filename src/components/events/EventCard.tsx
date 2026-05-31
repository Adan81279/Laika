// src/components/events/EventCard.tsx
import React, { useContext } from 'react';
import {
  View, Text, Image, TouchableOpacity, StyleSheet,
} from 'react-native';
import { AccessibilityContext } from '../../context/AccessibilityContext';
import { colors } from '../../theme/colors';
import { borderRadius, spacing } from '../../theme/spacing';
import { fontSizes, fontWeights } from '../../theme/typography';
import { shadows } from '../../theme/shadows';
import { Event } from '../../types/event.types';
import { formatDateShort } from '../../utils/formatters';
import { Badge } from '../ui/Card';

interface EventCardProps {
  event: Event;
  onPress: () => void;
  width?: number;
  horizontal?: boolean;
}

export const EventCard: React.FC<EventCardProps> = ({ event, onPress, width, horizontal = false }) => {
  const { highContrast, scaleFactor } = useContext(AccessibilityContext);
  const bg = highContrast ? colors.highContrast.card : colors.background.card;
  const textColor = highContrast ? colors.highContrast.text : colors.text.primary;
  const subColor = highContrast ? colors.highContrast.text : colors.text.secondary;

  const artistNames = event.artists.map(a => a.name).join(' & ');
  const a11yLabel = `${event.title}, por ${artistNames}, en ${event.venue.city}, ${formatDateShort(event.date)}`;

  if (horizontal) {
    return (
      <TouchableOpacity
        onPress={onPress}
        style={[styles.horizontal, { backgroundColor: bg, width: width ?? 280 }, shadows.md]}
        accessibilityRole="button"
        accessibilityLabel={a11yLabel}
        accessibilityHint="Toca para ver detalles y comprar boletos"
        activeOpacity={0.85}
      >
        <Image
          source={{ uri: event.imageUrl }}
          style={styles.horizontalImage}
          accessibilityElementsHidden
          importantForAccessibility="no"
        />
        <View style={styles.horizontalContent}>
          {event.isFeatured && <Badge label="Destacado" variant="primary" size="sm" />}
          <Text style={[styles.title, { color: textColor, fontSize: fontSizes.md * scaleFactor }]} numberOfLines={2}>
            {event.title}
          </Text>
          <Text style={[styles.artist, { color: colors.accent, fontSize: fontSizes.sm * scaleFactor }]} numberOfLines={1}>
            {artistNames}
          </Text>
          <View style={styles.meta}>
            <Text style={[styles.metaText, { color: subColor, fontSize: fontSizes.xs * scaleFactor }]}>
              📅 {formatDateShort(event.date)}
            </Text>
            <Text style={[styles.metaText, { color: subColor, fontSize: fontSizes.xs * scaleFactor }]}>
              📍 {event.venue.city}
            </Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity
      onPress={onPress}
      style={[styles.card, { backgroundColor: bg, width }, shadows.md]}
      accessibilityRole="button"
      accessibilityLabel={a11yLabel}
      accessibilityHint="Toca para ver detalles y comprar boletos"
      activeOpacity={0.85}
    >
      <View style={styles.imageContainer}>
        <Image
          source={{ uri: event.imageUrl }}
          style={styles.image}
          accessibilityElementsHidden
          importantForAccessibility="no"
        />
        {event.isFeatured && (
          <View style={styles.featuredBadge}>
            <Badge label="⭐ Destacado" variant="primary" size="sm" />
          </View>
        )}
        <View style={styles.dateBadge}>
          <Text style={styles.dateDay}>{new Date(event.date).getDate()}</Text>
          <Text style={styles.dateMonth}>
            {new Date(event.date).toLocaleString('es', { month: 'short' }).toUpperCase()}
          </Text>
        </View>
      </View>
      <View style={styles.content}>
        <Text style={[styles.title, { color: textColor, fontSize: fontSizes.base * scaleFactor }]} numberOfLines={2}>
          {event.title}
        </Text>
        <Text style={[styles.artist, { color: colors.accent, fontSize: fontSizes.sm * scaleFactor }]} numberOfLines={1}>
          🎤 {artistNames}
        </Text>
        <View style={styles.meta}>
          <Text style={[styles.metaText, { color: subColor, fontSize: fontSizes.xs * scaleFactor }]}>
            📍 {event.venue.name}, {event.venue.city}
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: borderRadius.lg,
    overflow: 'hidden',
    marginBottom: spacing.md,
  },
  imageContainer: { position: 'relative' },
  image: { width: '100%', height: 160, resizeMode: 'cover' },
  featuredBadge: { position: 'absolute', top: 10, left: 10 },
  dateBadge: {
    position: 'absolute', top: 10, right: 10,
    backgroundColor: colors.primary,
    borderRadius: borderRadius.md, padding: 8,
    alignItems: 'center', minWidth: 44,
  },
  dateDay: { color: colors.white, fontSize: fontSizes.lg, fontWeight: fontWeights.extrabold, lineHeight: 22 },
  dateMonth: { color: colors.white, fontSize: fontSizes.xs, fontWeight: fontWeights.semibold },
  content: { padding: spacing.base },
  title: { fontWeight: fontWeights.bold, marginBottom: 4 },
  artist: { fontWeight: fontWeights.medium, marginBottom: 6 },
  meta: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  metaText: {},
  // Horizontal variant
  horizontal: {
    borderRadius: borderRadius.lg, overflow: 'hidden',
    flexDirection: 'row', marginRight: spacing.md,
  },
  horizontalImage: { width: 100, height: '100%', resizeMode: 'cover' },
  horizontalContent: { flex: 1, padding: spacing.md, gap: 4 },
});
