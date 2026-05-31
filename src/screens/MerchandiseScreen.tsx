// src/screens/MerchandiseScreen.tsx
import React, { useEffect, useState, useContext } from 'react';
import {
  View, Text, ScrollView, StyleSheet, Image,
  TouchableOpacity, ActivityIndicator, Modal,
} from 'react-native';
import { AccessibilityContext } from '../context/AccessibilityContext';
import { useAuth } from '../hooks/useAuth';
import { useCart } from '../context/CartContext';
import { merchandiseService } from '../services/merchandise.service';
import { eventsService } from '../services/events.service';
import { MerchandiseItem } from '../types/ticket.types';
import { Event } from '../types/event.types';
import { colors } from '../theme/colors';
import { spacing, borderRadius } from '../theme/spacing';
import { fontSizes, fontWeights } from '../theme/typography';
import { shadows } from '../theme/shadows';
import { Header } from '../components/layout/Header';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Card';
import { formatPrice } from '../utils/formatters';

interface Props {
  onBack: () => void;
  onCartPress: () => void;
  eventId?: string;
}

const CATEGORY_LABELS: Record<string, string> = {
  shirt: '👕 Camisetas',
  poster: '🖼 Posters',
  accessory: '💍 Accesorios',
  album: '💿 Álbumes',
  other: '📦 Otros',
};

export const MerchandiseScreen: React.FC<Props> = ({ onBack, onCartPress, eventId }) => {
  const { highContrast, scaleFactor } = useContext(AccessibilityContext);
  const { hasPermission } = useAuth();
  const { addItem, totalItems } = useCart();

  const [merchandise, setMerchandise] = useState<MerchandiseItem[]>([]);
  const [events, setEvents] = useState<Event[]>([]);
  const [selectedEventId, setSelectedEventId] = useState<string | undefined>(eventId);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedSizes, setSelectedSizes] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<{ msg: string; type: 'success'|'warn' } | null>(null);
  const [addedModal, setAddedModal] = useState<string | null>(null); // item name

  const showToast = (msg: string, type: 'success'|'warn' = 'warn') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const bg = highContrast ? colors.highContrast.background : colors.background.dark;
  const textColor = highContrast ? colors.highContrast.text : colors.text.primary;
  const cardBg = highContrast ? colors.highContrast.card : colors.background.card;
  const canBuy = hasPermission('canBuyMerchandise');

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      const [merch, evts] = await Promise.all([
        selectedEventId
          ? merchandiseService.getMerchandiseByEvent(selectedEventId)
          : merchandiseService.getAllMerchandise(),
        eventsService.getEvents(),
      ]);
      setMerchandise(merch);
      setEvents(evts);
      setLoading(false);
    };
    load();
  }, [selectedEventId]);

  const categories = ['all', ...Array.from(new Set(merchandise.map(m => m.category)))];
  const filtered = selectedCategory === 'all'
    ? merchandise
    : merchandise.filter(m => m.category === selectedCategory);

  const handleAddToCart = (item: MerchandiseItem) => {
    if (!canBuy) {
      showToast('Inicia sesión para comprar mercancía', 'warn');
      return;
      return;
    }
    const size = selectedSizes[item.id];
    if (item.sizes && item.sizes.length > 0 && !size) {
      showToast('Selecciona una talla antes de agregar al carrito', 'warn');
      return;
      return;
    }
    addItem({
      id: `merch-${item.id}-${Date.now()}`,
      eventId: item.eventId,
      eventName: item.name,
      eventDate: new Date().toISOString(),
      ticketType: 'general',
      tierName: item.name + (size ? ` (${size})` : ''),
      quantity: 1,
      pricePerUnit: item.price,
      isMerchandise: true,
      merchandiseSize: size,
    });
    setAddedModal(item.name);
  };

  return (
    <View style={[styles.container, { backgroundColor: bg }]}>

      {/* Toast */}
      {toast && (
        <View style={{
          position: 'absolute', bottom: 90, left: 16, right: 16, zIndex: 999,
          backgroundColor: toast.type === 'warn' ? colors.status.warning : colors.status.success,
          borderRadius: 12, padding: 14, alignItems: 'center',
        }} accessibilityLiveRegion="polite">
          <Text style={{ color: colors.white, fontWeight: fontWeights.semibold }}>
            {toast.type === 'warn' ? '⚠ ' : '✓ '}{toast.msg}
          </Text>
        </View>
      )}

      {/* Added to cart modal */}
      <Modal visible={addedModal !== null} transparent animationType="fade" onRequestClose={() => setAddedModal(null)}>
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
          <View style={{ backgroundColor: colors.background.elevated, borderRadius: 20, padding: 28, width: '100%', maxWidth: 380, alignItems: 'center', gap: 16, borderWidth: 1, borderColor: colors.border.default }}>
            <Text style={{ fontSize: 52 }}>🛒</Text>
            <Text style={{ color: colors.text.primary, fontSize: fontSizes.lg, fontWeight: fontWeights.bold, textAlign: 'center' }}>
              ¡Agregado!
            </Text>
            <Text style={{ color: colors.text.secondary, textAlign: 'center' }}>
              {addedModal} se agregó al carrito
            </Text>
            <View style={{ flexDirection: 'row', gap: 12, width: '100%' }}>
              <TouchableOpacity
                style={{ flex: 1, borderRadius: 12, paddingVertical: 14, alignItems: 'center', backgroundColor: colors.background.surface, borderWidth: 1, borderColor: colors.border.default }}
                onPress={() => setAddedModal(null)}
                accessibilityRole="button" accessibilityLabel="Seguir comprando"
              >
                <Text style={{ color: colors.text.primary, fontWeight: fontWeights.semibold }}>Seguir comprando</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={{ flex: 1, borderRadius: 12, paddingVertical: 14, alignItems: 'center', backgroundColor: colors.primary }}
                onPress={() => { setAddedModal(null); onCartPress(); }}
                accessibilityRole="button" accessibilityLabel="Ver carrito"
              >
                <Text style={{ color: colors.white, fontWeight: fontWeights.bold }}>Ver carrito 🛒</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      <Header
        title="Tienda Oficial"
        leftAction={{ icon: '←', onPress: onBack, label: 'Volver' }}
        rightAction={{ icon: '🛒', onPress: onCartPress, label: 'Ver carrito', badge: totalItems }}
      />

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Filtro por evento */}
        <View style={styles.filterSection}>
          <Text style={[styles.filterLabel, { color: colors.text.secondary, fontSize: fontSizes.xs * scaleFactor }]}>
            FILTRAR POR EVENTO
          </Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: spacing.sm }}>
            <TouchableOpacity
              style={[styles.filterChip, {
                backgroundColor: !selectedEventId ? colors.primary : colors.background.surface,
                borderColor: !selectedEventId ? colors.primary : colors.border.default,
              }]}
              onPress={() => setSelectedEventId(undefined)}
              accessibilityRole="radio"
              accessibilityLabel="Todos los eventos"
              accessibilityState={{ checked: !selectedEventId }}
            >
              <Text style={[styles.filterChipText, { color: !selectedEventId ? colors.white : colors.text.secondary, fontSize: fontSizes.sm * scaleFactor }]}>
                🎵 Todos
              </Text>
            </TouchableOpacity>
            {events.map(ev => (
              <TouchableOpacity
                key={ev.id}
                style={[styles.filterChip, {
                  backgroundColor: selectedEventId === ev.id ? colors.primary : colors.background.surface,
                  borderColor: selectedEventId === ev.id ? colors.primary : colors.border.default,
                }]}
                onPress={() => setSelectedEventId(ev.id)}
                accessibilityRole="radio"
                accessibilityLabel={`Evento: ${ev.title}`}
                accessibilityState={{ checked: selectedEventId === ev.id }}
              >
                <Text
                  style={[styles.filterChipText, {
                    color: selectedEventId === ev.id ? colors.white : colors.text.secondary,
                    fontSize: fontSizes.sm * scaleFactor,
                  }]}
                  numberOfLines={1}
                >
                  {ev.artists[0]?.name ?? ev.title}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Filtro por categoría */}
        <View style={styles.filterSection}>
          <Text style={[styles.filterLabel, { color: colors.text.secondary, fontSize: fontSizes.xs * scaleFactor }]}>
            CATEGORÍA
          </Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: spacing.sm }}>
            {categories.map(cat => (
              <TouchableOpacity
                key={cat}
                style={[styles.filterChip, {
                  backgroundColor: selectedCategory === cat ? colors.accent : colors.background.surface,
                  borderColor: selectedCategory === cat ? colors.accent : colors.border.default,
                }]}
                onPress={() => setSelectedCategory(cat)}
                accessibilityRole="radio"
                accessibilityLabel={cat === 'all' ? 'Todas las categorías' : CATEGORY_LABELS[cat] ?? cat}
                accessibilityState={{ checked: selectedCategory === cat }}
              >
                <Text style={[styles.filterChipText, {
                  color: selectedCategory === cat ? colors.white : colors.text.secondary,
                  fontSize: fontSizes.sm * scaleFactor,
                }]}>
                  {cat === 'all' ? '📦 Todos' : CATEGORY_LABELS[cat] ?? cat}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Productos */}
        {loading ? (
          <View style={styles.loading}>
            <ActivityIndicator size="large" color={colors.primary} />
          </View>
        ) : filtered.length === 0 ? (
          <View style={styles.empty}>
            <Text style={{ fontSize: 56 }}>👕</Text>
            <Text style={[{ color: colors.text.secondary, fontSize: fontSizes.base * scaleFactor, textAlign: 'center' }]}>
              No hay mercancía disponible en esta categoría
            </Text>
          </View>
        ) : (
          <View style={styles.grid}>
            {filtered.map(item => {
              const selectedSize = selectedSizes[item.id];
              const needsSize = item.sizes && item.sizes.length > 0;

              return (
                <View
                  key={item.id}
                  style={[styles.productCard, { backgroundColor: cardBg }, shadows.md]}
                  accessible
                  accessibilityLabel={`${item.name}, ${formatPrice(item.price)}, ${item.stock > 0 ? 'en stock' : 'agotado'}`}
                >
                  {/* Imagen */}
                  <Image
                    source={{ uri: item.imageUrl }}
                    style={styles.productImage}
                    accessibilityElementsHidden
                    importantForAccessibility="no"
                  />

                  {/* Badge stock */}
                  <View style={styles.stockBadge}>
                    <Badge
                      label={item.stock === 0 ? 'Agotado' : item.stock <= 10 ? '¡Últimos!' : 'En stock'}
                      variant={item.stock === 0 ? 'error' : item.stock <= 10 ? 'warning' : 'success'}
                      size="sm"
                    />
                  </View>

                  <View style={styles.productInfo}>
                    <Text style={[styles.productName, { color: textColor, fontSize: fontSizes.base * scaleFactor }]} numberOfLines={2}>
                      {item.name}
                    </Text>
                    <Text style={[{ color: colors.text.secondary, fontSize: fontSizes.xs * scaleFactor }]} numberOfLines={2}>
                      {item.description}
                    </Text>
                    <Text style={[styles.productPrice, { color: colors.primary, fontSize: fontSizes.lg * scaleFactor }]}>
                      {formatPrice(item.price)}
                    </Text>

                    {/* Selector de tallas */}
                    {needsSize && (
                      <View>
                        <Text style={[{ color: colors.text.secondary, fontSize: fontSizes.xs * scaleFactor, marginBottom: spacing.xs }]}>
                          Talla: {selectedSize ?? 'Selecciona'}
                        </Text>
                        <View style={styles.sizesRow}>
                          {item.sizes!.map(size => (
                            <TouchableOpacity
                              key={size}
                              style={[styles.sizeBtn, {
                                backgroundColor: selectedSize === size ? colors.primary : colors.background.input,
                                borderColor: selectedSize === size ? colors.primary : colors.border.default,
                              }]}
                              onPress={() => setSelectedSizes(prev => ({ ...prev, [item.id]: size }))}
                              accessibilityRole="radio"
                              accessibilityLabel={`Talla ${size}`}
                              accessibilityState={{ checked: selectedSize === size }}
                            >
                              <Text style={[{
                                color: selectedSize === size ? colors.white : colors.text.secondary,
                                fontSize: fontSizes.xs * scaleFactor,
                                fontWeight: fontWeights.semibold,
                              }]}>
                                {size}
                              </Text>
                            </TouchableOpacity>
                          ))}
                        </View>
                      </View>
                    )}

                    <Button
                      label={item.stock === 0 ? 'Agotado' : '🛒 Agregar'}
                      onPress={() => handleAddToCart(item)}
                      disabled={item.stock === 0}
                      size="sm"
                      fullWidth
                      accessibilityHint={item.stock === 0 ? undefined : `Agregar ${item.name} al carrito por ${formatPrice(item.price)}`}
                    />
                  </View>
                </View>
              );
            })}
          </View>
        )}

        <View style={{ height: spacing.xxxl }} />
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  filterSection: { paddingHorizontal: spacing.base, marginTop: spacing.md },
  filterLabel: { letterSpacing: 1.2, fontWeight: fontWeights.semibold },
  filterChip: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    paddingHorizontal: spacing.md, paddingVertical: spacing.sm,
    borderRadius: 20, borderWidth: 1.5, marginRight: spacing.sm,
    maxWidth: 160,
  },
  filterChipText: { fontWeight: fontWeights.medium },
  loading: { alignItems: 'center', justifyContent: 'center', paddingVertical: spacing.xxxl },
  empty: { alignItems: 'center', gap: spacing.md, paddingVertical: spacing.xxxl, paddingHorizontal: spacing.xl },
  grid: {
    flexDirection: 'row', flexWrap: 'wrap',
    paddingHorizontal: spacing.base, gap: spacing.md,
    marginTop: spacing.lg,
  },
  productCard: {
    width: '47%', borderRadius: borderRadius.lg,
    overflow: 'hidden', borderWidth: 1, borderColor: colors.border.default,
  },
  productImage: { width: '100%', height: 150, resizeMode: 'cover' },
  stockBadge: { position: 'absolute', top: spacing.sm, left: spacing.sm },
  productInfo: { padding: spacing.md, gap: spacing.sm },
  productName: { fontWeight: fontWeights.bold },
  productPrice: { fontWeight: fontWeights.extrabold },
  sizesRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs },
  sizeBtn: {
    borderRadius: borderRadius.xs, borderWidth: 1.5,
    paddingHorizontal: spacing.sm, paddingVertical: 3,
  },
});
