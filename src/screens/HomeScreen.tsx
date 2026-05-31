// src/screens/HomeScreen.tsx
import React, { useEffect, useState, useContext } from 'react';
import {
  View, Text, ScrollView, StyleSheet,
  TouchableOpacity, ActivityIndicator,
} from 'react-native';
import { AccessibilityContext } from '../context/AccessibilityContext';
import { useAuth } from '../hooks/useAuth';
import { useResponsive } from '../hooks/useResponsive';
import { eventsService } from '../services/events.service';
import { Event } from '../types/event.types';
import { colors } from '../theme/colors';
import { spacing } from '../theme/spacing';
import { fontSizes, fontWeights } from '../theme/typography';
import { EventCard } from '../components/events/EventCard';
import { Badge } from '../components/ui/Card';
import { formatDateShort } from '../utils/formatters';

const GENRES = [
  { key: 'all', label: 'Todos', icon: '🎵' },
  { key: 'latin', label: 'Latino', icon: '🌴' },
  { key: 'pop', label: 'Pop', icon: '⭐' },
  { key: 'rock', label: 'Rock', icon: '🎸' },
  { key: 'electronic', label: 'Electrónica', icon: '🎧' },
  { key: 'regional', label: 'Regional', icon: '🤠' },
  { key: 'hiphop', label: 'Hip-Hop', icon: '🎤' },
];

interface Props { onEventPress: (eventId: string) => void }

export const HomeScreen: React.FC<Props> = ({ onEventPress }) => {
  const { user } = useAuth();
  const { highContrast, scaleFactor } = useContext(AccessibilityContext);
  const { numColumns, cardWidth, isTablet } = useResponsive();

  const [events, setEvents] = useState<Event[]>([]);
  const [featured, setFeatured] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeGenre, setActiveGenre] = useState('all');
  const [featuredIndex, setFeaturedIndex] = useState(0);

  const bg = highContrast ? colors.highContrast.background : colors.background.dark;
  const textColor = highContrast ? colors.highContrast.text : colors.text.primary;

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      const [evts, feat] = await Promise.all([
        eventsService.getEvents(),
        eventsService.getFeaturedEvents(),
      ]);
      setEvents(evts);
      setFeatured(feat);
      setLoading(false);
    };
    load();
  }, []);

  const filteredEvents = activeGenre === 'all'
    ? events
    : events.filter(e => e.genres.includes(activeGenre as any));

  const currentFeatured = featured[featuredIndex];

  if (loading) return (
    <View style={[styles.loading, { backgroundColor: bg }]}>
      <ActivityIndicator size="large" color={colors.primary} />
      <Text style={{ color: colors.text.secondary, marginTop: spacing.md }}>Cargando eventos...</Text>
    </View>
  );

  return (
    <ScrollView style={[styles.container, { backgroundColor: bg }]} showsVerticalScrollIndicator={false}>
      {/* Saludo */}
      <View style={styles.greeting}>
        <Text style={[styles.greetingText, { color: textColor, fontSize: fontSizes.xl * scaleFactor }]}>
          {user?.role === 'guest' ? '👋 Explora eventos' : `¡Hola, ${user?.name?.split(' ')[0]}! 🎉`}
        </Text>
        <Text style={[{ color: colors.text.secondary, fontSize: fontSizes.base * scaleFactor }]}>
          {user?.role === 'guest' ? 'Regístrate para comprar boletos' : 'Descubre los mejores eventos'}
        </Text>
        {user?.role === 'guest' && (
          <Badge label="Modo Invitado — Funciones limitadas" variant="warning" />
        )}
      </View>

      {/* Banner evento destacado */}
      {currentFeatured && (
        <TouchableOpacity
          style={[styles.banner, { backgroundColor: colors.background.surface }]}
          onPress={() => onEventPress(currentFeatured.id)}
          accessibilityRole="button"
          accessibilityLabel={`Evento destacado: ${currentFeatured.title}`}
          accessibilityHint="Toca para ver detalles del evento"
          activeOpacity={0.9}
        >
          <View style={styles.bannerContent}>
            <View style={styles.bannerText}>
              <Badge label="🔥 DESTACADO" variant="primary" />
              <Text style={[styles.bannerTitle, { color: textColor, fontSize: fontSizes.lg * scaleFactor }]}
                numberOfLines={2}>
                {currentFeatured.title}
              </Text>
              <Text style={[{ color: colors.accent, fontSize: fontSizes.sm * scaleFactor, fontWeight: fontWeights.medium }]}>
                🎤 {currentFeatured.artists.map(a => a.name).join(' & ')}
              </Text>
              <Text style={[{ color: colors.text.secondary, fontSize: fontSizes.xs * scaleFactor }]}>
                📅 {formatDateShort(currentFeatured.date)} · 📍 {currentFeatured.venue.city}
              </Text>
            </View>
            <View style={styles.bannerEmoji}>
              <Text style={{ fontSize: 60 }}>🎫</Text>
            </View>
          </View>

          {/* Indicadores */}
          {featured.length > 1 && (
            <View style={styles.dots}>
              {featured.map((_, i) => (
                <TouchableOpacity
                  key={i}
                  onPress={() => setFeaturedIndex(i)}
                  style={[styles.dot, { backgroundColor: i === featuredIndex ? colors.primary : colors.border.default }]}
                  accessibilityRole="radio"
                  accessibilityLabel={`Evento ${i + 1} de ${featured.length}`}
                  accessibilityState={{ checked: i === featuredIndex }}
                />
              ))}
            </View>
          )}
        </TouchableOpacity>
      )}

      {/* Géneros */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: textColor, fontSize: fontSizes.md * scaleFactor }]}
          accessibilityRole="header">
          Géneros
        </Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: spacing.sm }}>
          {GENRES.map(g => {
            const active = activeGenre === g.key;
            return (
              <TouchableOpacity
                key={g.key}
                onPress={() => setActiveGenre(g.key)}
                style={[styles.genreChip, {
                  backgroundColor: active
                    ? (highContrast ? colors.highContrast.primary : colors.primary)
                    : (highContrast ? colors.highContrast.surface : colors.background.surface),
                  borderColor: active ? colors.primary : colors.border.default,
                }]}
                accessibilityRole="radio"
                accessibilityLabel={`Género: ${g.label}`}
                accessibilityState={{ checked: active }}
              >
                <Text style={{ fontSize: fontSizes.base }}>{g.icon}</Text>
                <Text style={[styles.genreLabel, {
                  color: active ? colors.white : colors.text.secondary,
                  fontSize: fontSizes.sm * scaleFactor,
                }]}>
                  {g.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* Próximos eventos */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: textColor, fontSize: fontSizes.md * scaleFactor }]}
            accessibilityRole="header">
            Próximos Eventos
          </Text>
          <Text style={[{ color: colors.text.secondary, fontSize: fontSizes.sm * scaleFactor }]}>
            {filteredEvents.length} eventos
          </Text>
        </View>

        {filteredEvents.length === 0 ? (
          <View style={styles.empty}>
            <Text style={{ fontSize: 48 }}>🎵</Text>
            <Text style={[{ color: colors.text.secondary, fontSize: fontSizes.base * scaleFactor, textAlign: 'center' }]}>
              No hay eventos en esta categoría
            </Text>
          </View>
        ) : (
          <View style={[styles.grid, { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md }]}>
            {filteredEvents.map(event => (
              <EventCard
                key={event.id}
                event={event}
                onPress={() => onEventPress(event.id)}
                width={numColumns === 1 ? undefined : cardWidth}
              />
            ))}
          </View>
        )}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  greeting: { padding: spacing.base, gap: spacing.xs, paddingTop: spacing.xl },
  greetingText: { fontWeight: fontWeights.bold },
  banner: {
    margin: spacing.base, borderRadius: 16,
    overflow: 'hidden', borderWidth: 1, borderColor: colors.border.default,
  },
  bannerContent: { flexDirection: 'row', alignItems: 'center', padding: spacing.base, gap: spacing.md },
  bannerText: { flex: 1, gap: 6 },
  bannerTitle: { fontWeight: fontWeights.bold },
  bannerEmoji: { alignItems: 'center', justifyContent: 'center' },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 6, paddingBottom: spacing.md },
  dot: { width: 8, height: 8, borderRadius: 4 },
  section: { paddingHorizontal: spacing.base, marginBottom: spacing.xl },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.sm },
  sectionTitle: { fontWeight: fontWeights.bold },
  genreChip: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    paddingHorizontal: spacing.md, paddingVertical: spacing.sm,
    borderRadius: 20, borderWidth: 1.5, marginRight: spacing.sm,
  },
  genreLabel: { fontWeight: fontWeights.medium },
  grid: {},
  empty: { alignItems: 'center', paddingVertical: spacing.xxxl, gap: spacing.md },
});
