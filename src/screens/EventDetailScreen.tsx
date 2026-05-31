// src/screens/EventDetailScreen.tsx
import React, { useEffect, useState, useContext } from 'react';
import {
  View, Text, ScrollView, StyleSheet, ActivityIndicator, Modal,
} from 'react-native';
import { AccessibilityContext } from '../context/AccessibilityContext';
import { useAuth } from '../hooks/useAuth';
import { useCart } from '../context/CartContext';
import { eventsService } from '../services/events.service';
import { ticketsService } from '../services/tickets.service';
import { Event } from '../types/event.types';
import { TicketTier, Seat } from '../types/ticket.types';
import { colors } from '../theme/colors';
import { spacing } from '../theme/spacing';
import { fontSizes, fontWeights } from '../theme/typography';
import { Header } from '../components/layout/Header';
import { TicketCard } from '../components/tickets/TicketCard';
import { SeatMap } from '../components/tickets/SeatMap';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Card';
import { formatPrice, formatDateTime } from '../utils/formatters';
import { TICKET_TYPES } from '../constants/ticketTypes';

interface Props {
  eventId: string;
  onBack: () => void;
  onCartPress: () => void;
}

export const EventDetailScreen: React.FC<Props> = ({ eventId, onBack, onCartPress }) => {
  const { highContrast, scaleFactor } = useContext(AccessibilityContext);
  const { hasPermission } = useAuth();
  const { addItem, totalItems } = useCart();

  const [event, setEvent] = useState<Event | null>(null);
  const [tiers, setTiers] = useState<TicketTier[]>([]);
  const [seats, setSeats] = useState<Seat[]>([]);
  const [selectedTier, setSelectedTier] = useState<TicketTier | null>(null);
  const [selectedSeats, setSelectedSeats] = useState<string[]>([]);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [addingToCart, setAddingToCart] = useState(false);
  const [toast, setToast] = useState<{ msg: string; type: 'success'|'error'|'warn' } | null>(null);
  const [addedModal, setAddedModal] = useState(false);

  const showToast = (msg: string, type: 'success'|'error'|'warn' = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const bg = highContrast ? colors.highContrast.background : colors.background.dark;
  const textColor = highContrast ? colors.highContrast.text : colors.text.primary;
  const canBuy = hasPermission('canBuyTickets');

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const [evt, t] = await Promise.all([
          eventsService.getEventById(eventId),
          ticketsService.getTiersForEvent(eventId),
        ]);
        setEvent(evt);
        setTiers(t);
      } catch (e: any) {
        showToast(e.message, 'error');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [eventId]);

  useEffect(() => {
    if (selectedTier?.requiresSeatSelection) {
      ticketsService.getSeatsForEvent(eventId).then(setSeats);
    }
  }, [selectedTier, eventId]);

  const handleSeatPress = (seat: Seat) => {
    setSelectedSeats(prev =>
      prev.includes(seat.id) ? prev.filter(id => id !== seat.id) : [...prev, seat.id]
    );
  };

  const handleAddToCart = async () => {
    if (!selectedTier || !event) return;
    if (selectedTier.requiresSeatSelection && selectedSeats.length === 0) {
      showToast('Selecciona al menos un asiento para continuar', 'warn');
      return;
      return;
    }
    setAddingToCart(true);
    const cartSeats = seats.filter(s => selectedSeats.includes(s.id));
    addItem({
      id: `${eventId}-${selectedTier.type}-${Date.now()}`,
      eventId,
      eventName: event.title,
      eventDate: event.date,
      ticketType: selectedTier.type,
      tierName: selectedTier.name,
      quantity: selectedTier.requiresSeatSelection ? selectedSeats.length : quantity,
      pricePerUnit: selectedTier.price,
      seats: cartSeats,
    });
    setAddingToCart(false);
    setAddedModal(true);
  };

  const totalSelected = selectedTier?.requiresSeatSelection ? selectedSeats.length : quantity;
  const totalCost = selectedTier ? selectedTier.price * totalSelected : 0;

  if (loading) return (
    <View style={[styles.loading, { backgroundColor: bg }]}>
      <ActivityIndicator size="large" color={colors.primary} />
    </View>
  );

  if (!event) return null;

  return (
    <View style={[styles.container, { backgroundColor: bg }]}>

      {/* Toast notification */}
      {toast && (
        <View style={{
          position: 'absolute', bottom: 100, left: 16, right: 16, zIndex: 999,
          backgroundColor: toast.type === 'error' ? colors.status.error : toast.type === 'warn' ? colors.status.warning : colors.status.success,
          borderRadius: 12, padding: 16, alignItems: 'center',
        }} accessibilityLiveRegion="polite">
          <Text style={{ color: colors.white, fontWeight: fontWeights.semibold, textAlign: 'center' }}>
            {toast.type === 'error' ? '❌ ' : toast.type === 'warn' ? '⚠ ' : '✓ '}{toast.msg}
          </Text>
        </View>
      )}

      {/* Added to cart modal */}
      <Modal visible={addedModal} transparent animationType="fade" onRequestClose={() => setAddedModal(false)}>
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
          <View style={{ backgroundColor: colors.background.elevated, borderRadius: 20, padding: 28, width: '100%', maxWidth: 380, alignItems: 'center', gap: 16, borderWidth: 1, borderColor: colors.border.default }}>
            <Text style={{ fontSize: 56 }}>🛒</Text>
            <Text style={{ color: colors.text.primary, fontSize: fontSizes.xl, fontWeight: fontWeights.bold, textAlign: 'center' }}>
              ¡Agregado al carrito!
            </Text>
            <Text style={{ color: colors.text.secondary, textAlign: 'center' }}>
              {selectedTier?.name} — {event?.title}
            </Text>
            <View style={{ flexDirection: 'row', gap: 12, marginTop: 4, width: '100%' }}>
              <TouchableOpacity
                style={{ flex: 1, borderRadius: 12, paddingVertical: 14, alignItems: 'center', backgroundColor: colors.background.surface, borderWidth: 1, borderColor: colors.border.default }}
                onPress={() => setAddedModal(false)}
                accessibilityRole="button" accessibilityLabel="Seguir comprando"
              >
                <Text style={{ color: colors.text.primary, fontWeight: fontWeights.semibold }}>Seguir comprando</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={{ flex: 1, borderRadius: 12, paddingVertical: 14, alignItems: 'center', backgroundColor: colors.primary }}
                onPress={() => { setAddedModal(false); onCartPress(); }}
                accessibilityRole="button" accessibilityLabel="Ver carrito"
              >
                <Text style={{ color: colors.white, fontWeight: fontWeights.bold }}>Ver carrito 🛒</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      <Header
        title="Detalle del Evento"
        leftAction={{ icon: '←', onPress: onBack, label: 'Volver a eventos' }}
        rightAction={{ icon: '🛒', onPress: onCartPress, label: 'Ver carrito', badge: totalItems }}
      />
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Info del evento */}
        <View style={[styles.eventInfo, { backgroundColor: colors.background.surface }]}>
          <Text style={[styles.eventTitle, { color: textColor, fontSize: fontSizes.xl * scaleFactor }]}
            accessibilityRole="header">
            {event.title}
          </Text>
          <View style={styles.tagsRow}>
            {event.genres.map(g => <Badge key={g} label={g} size="sm" />)}
            {event.ageRestriction && <Badge label={`+${event.ageRestriction}`} variant="warning" size="sm" />}
          </View>
          <View style={styles.metaGrid}>
            <View style={styles.metaItem}>
              <Text style={[styles.metaIcon]}>📅</Text>
              <View>
                <Text style={[styles.metaLabel, { color: colors.text.secondary, fontSize: fontSizes.xs * scaleFactor }]}>Fecha y hora</Text>
                <Text style={[styles.metaValue, { color: textColor, fontSize: fontSizes.sm * scaleFactor }]}>{formatDateTime(event.date)}</Text>
              </View>
            </View>
            <View style={styles.metaItem}>
              <Text style={styles.metaIcon}>📍</Text>
              <View>
                <Text style={[styles.metaLabel, { color: colors.text.secondary, fontSize: fontSizes.xs * scaleFactor }]}>Venue</Text>
                <Text style={[styles.metaValue, { color: textColor, fontSize: fontSizes.sm * scaleFactor }]}>{event.venue.name}</Text>
                <Text style={[{ color: colors.text.secondary, fontSize: fontSizes.xs * scaleFactor }]}>{event.venue.city}</Text>
              </View>
            </View>
          </View>
          <View style={styles.artistsRow}>
            {event.artists.map(a => (
              <View key={a.id} style={styles.artistChip}>
                <Text style={{ fontSize: fontSizes.lg }}>🎤</Text>
                <Text style={[{ color: colors.accent, fontSize: fontSizes.sm * scaleFactor, fontWeight: fontWeights.semibold }]}>{a.name}</Text>
              </View>
            ))}
          </View>
          <Text style={[styles.description, { color: colors.text.secondary, fontSize: fontSizes.sm * scaleFactor }]}>
            {event.description}
          </Text>
        </View>

        {/* Selección de boletos */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: textColor, fontSize: fontSizes.md * scaleFactor }]}
            accessibilityRole="header">
            Selecciona tu tipo de boleto
          </Text>
          {!canBuy && (
            <View style={[styles.guestBanner, { backgroundColor: colors.status.warning + '18', borderColor: colors.status.warning }]}>
              <Text style={{ color: colors.status.warning, fontSize: fontSizes.sm * scaleFactor, textAlign: 'center' }}>
                🔒 Inicia sesión para comprar boletos
              </Text>
            </View>
          )}
          {tiers.map(tier => (
            <TicketCard
              key={tier.type}
              tier={tier}
              selected={selectedTier?.type === tier.type}
              onSelect={() => {
                setSelectedTier(tier);
                setSelectedSeats([]);
                setQuantity(1);
              }}
            />
          ))}
        </View>

        {/* Mapa de asientos (solo VIP/Platinum) */}
        {selectedTier?.requiresSeatSelection && seats.length > 0 && (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: textColor, fontSize: fontSizes.md * scaleFactor }]}
              accessibilityRole="header">
              Selecciona tus asientos
            </Text>
            <SeatMap
              seats={seats}
              selectedSeats={selectedSeats}
              onSeatPress={handleSeatPress}
              maxSelectable={selectedTier.maxPerPurchase}
            />
          </View>
        )}

        {/* Cantidad (solo General) */}
        {selectedTier && !selectedTier.requiresSeatSelection && (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: textColor, fontSize: fontSizes.md * scaleFactor }]}>
              Cantidad de boletos
            </Text>
            <View style={styles.quantityRow}>
              <View style={[styles.quantityControl, { backgroundColor: colors.background.surface }]}>
                <Text
                  onPress={() => setQuantity(q => Math.max(1, q - 1))}
                  style={styles.quantityBtn}
                  accessibilityRole="button"
                  accessibilityLabel="Reducir cantidad"
                >−</Text>
                <Text style={[styles.quantityValue, { color: textColor, fontSize: fontSizes.xl * scaleFactor }]}
                  accessibilityLiveRegion="polite"
                  accessibilityLabel={`${quantity} boletos`}>
                  {quantity}
                </Text>
                <Text
                  onPress={() => setQuantity(q => Math.min(selectedTier.maxPerPurchase, q + 1))}
                  style={styles.quantityBtn}
                  accessibilityRole="button"
                  accessibilityLabel="Aumentar cantidad"
                >+</Text>
              </View>
              <Text style={[{ color: colors.text.secondary, fontSize: fontSizes.sm * scaleFactor }]}>
                Máx. {selectedTier.maxPerPurchase} por compra
              </Text>
            </View>
          </View>
        )}

        {/* Resumen y CTA */}
        {selectedTier && canBuy && (
          <View style={[styles.summary, { backgroundColor: colors.background.surface }]}>
            <View style={styles.summaryRow}>
              <Text style={[{ color: colors.text.secondary, fontSize: fontSizes.base * scaleFactor }]}>
                {totalSelected} × {selectedTier.name}
              </Text>
              <Text style={[styles.total, { color: textColor, fontSize: fontSizes.xl * scaleFactor }]}>
                {formatPrice(totalCost)}
              </Text>
            </View>
            <Button
              label="Agregar al carrito 🛒"
              onPress={handleAddToCart}
              loading={addingToCart}
              fullWidth
              size="lg"
              accessibilityHint={`Agregar ${totalSelected} boleto${totalSelected > 1 ? 's' : ''} por ${formatPrice(totalCost)}`}
            />
          </View>
        )}
        <View style={{ height: spacing.xxxl }} />
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  eventInfo: { padding: spacing.base, gap: spacing.md },
  eventTitle: { fontWeight: fontWeights.extrabold },
  tagsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  metaGrid: { gap: spacing.md },
  metaItem: { flexDirection: 'row', gap: spacing.sm, alignItems: 'flex-start' },
  metaIcon: { fontSize: fontSizes.lg, marginTop: 2 },
  metaLabel: { fontWeight: fontWeights.medium },
  metaValue: { fontWeight: fontWeights.semibold },
  artistsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  artistChip: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: colors.background.elevated, padding: spacing.sm, borderRadius: 20 },
  description: { lineHeight: 22 },
  section: { padding: spacing.base, paddingTop: spacing.lg },
  sectionTitle: { fontWeight: fontWeights.bold, marginBottom: spacing.md },
  guestBanner: { borderWidth: 1, borderRadius: 12, padding: spacing.md, marginBottom: spacing.md },
  quantityRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.lg },
  quantityControl: { flexDirection: 'row', alignItems: 'center', borderRadius: 12, overflow: 'hidden' },
  quantityBtn: { fontSize: fontSizes.xl, color: colors.primary, fontWeight: fontWeights.bold, paddingHorizontal: spacing.lg, paddingVertical: spacing.md },
  quantityValue: { fontWeight: fontWeights.extrabold, minWidth: 40, textAlign: 'center' },
  summary: { margin: spacing.base, borderRadius: 16, padding: spacing.base, gap: spacing.md },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  total: { fontWeight: fontWeights.extrabold },
});
