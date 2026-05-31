// src/screens/CartScreen.tsx
import React, { useContext, useState } from 'react';
import {
  View, Text, ScrollView, StyleSheet, TouchableOpacity,
  Platform, Modal,
} from 'react-native';
import { AccessibilityContext } from '../context/AccessibilityContext';
import { useCart } from '../context/CartContext';
import { colors } from '../theme/colors';
import { spacing, borderRadius } from '../theme/spacing';
import { fontSizes, fontWeights } from '../theme/typography';
import { Button } from '../components/ui/Button';
import { Header } from '../components/layout/Header';
import { formatPrice, formatDateShort } from '../utils/formatters';

interface Props { onBack: () => void; onCheckout: () => void }

// Modal de confirmación propio (compatible con web + móvil)
const ConfirmModal: React.FC<{
  visible: boolean;
  title: string;
  message: string;
  confirmLabel: string;
  confirmColor?: string;
  onConfirm: () => void;
  onCancel: () => void;
}> = ({ visible, title, message, confirmLabel, confirmColor, onConfirm, onCancel }) => {
  const { scaleFactor } = useContext(AccessibilityContext);
  if (!visible) return null;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onCancel}
      accessibilityViewIsModal
    >
      <View style={modal.overlay}>
        <View style={modal.box}>
          <Text style={[modal.title, { fontSize: fontSizes.lg * scaleFactor }]}
            accessibilityRole="header">
            {title}
          </Text>
          <Text style={[modal.message, { fontSize: fontSizes.base * scaleFactor }]}>
            {message}
          </Text>
          <View style={modal.actions}>
            <TouchableOpacity
              style={[modal.btn, modal.cancelBtn]}
              onPress={onCancel}
              accessibilityRole="button"
              accessibilityLabel="Cancelar"
            >
              <Text style={[modal.cancelText, { fontSize: fontSizes.base * scaleFactor }]}>
                Cancelar
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[modal.btn, { backgroundColor: confirmColor ?? colors.primary }]}
              onPress={onConfirm}
              accessibilityRole="button"
              accessibilityLabel={confirmLabel}
            >
              <Text style={[modal.confirmText, { fontSize: fontSizes.base * scaleFactor }]}>
                {confirmLabel}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const modal = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
  },
  box: {
    backgroundColor: colors.background.elevated,
    borderRadius: borderRadius.xl,
    padding: spacing.xl,
    width: '100%',
    maxWidth: 400,
    gap: spacing.md,
    borderWidth: 1,
    borderColor: colors.border.default,
  },
  title:   { color: colors.text.primary, fontWeight: fontWeights.bold, textAlign: 'center' },
  message: { color: colors.text.secondary, textAlign: 'center', lineHeight: 22 },
  actions: { flexDirection: 'row', gap: spacing.md, marginTop: spacing.sm },
  btn:     { flex: 1, borderRadius: borderRadius.md, paddingVertical: spacing.md, alignItems: 'center' },
  cancelBtn:   { backgroundColor: colors.background.surface, borderWidth: 1, borderColor: colors.border.default },
  cancelText:  { color: colors.text.secondary, fontWeight: fontWeights.semibold },
  confirmText: { color: colors.white, fontWeight: fontWeights.bold },
});

export const CartScreen: React.FC<Props> = ({ onBack, onCheckout }) => {
  const { items, totalItems, totalPrice, removeItem, updateQuantity, clearCart } = useCart();
  const { highContrast, scaleFactor } = useContext(AccessibilityContext);

  const [checkoutModal, setCheckoutModal] = useState(false);
  const [clearModal, setClearModal]       = useState(false);
  const [removeId, setRemoveId]           = useState<string | null>(null);
  const [successModal, setSuccessModal]   = useState(false);

  const bg      = highContrast ? colors.highContrast.background : colors.background.dark;
  const textColor = highContrast ? colors.highContrast.text    : colors.text.primary;
  const cardBg  = highContrast ? colors.highContrast.card      : colors.background.card;

  const handleConfirmCheckout = () => {
    setCheckoutModal(false);
    clearCart();
    setSuccessModal(true);
  };

  const handleSuccessClose = () => {
    setSuccessModal(false);
    onCheckout();
  };

  // ── Empty state ──────────────────────────────────────────────
  if (items.length === 0 && !successModal) {
    return (
      <View style={[styles.container, { backgroundColor: bg }]}>
        <Header
          title="Mi Carrito"
          leftAction={{ icon: '←', onPress: onBack, label: 'Volver a eventos' }}
        />
        <View style={styles.empty}>
          <Text style={{ fontSize: 72 }}>🛒</Text>
          <Text style={[styles.emptyTitle, { color: textColor, fontSize: fontSizes.xl * scaleFactor }]}>
            Carrito vacío
          </Text>
          <Text style={[{ color: colors.text.secondary, fontSize: fontSizes.base * scaleFactor, textAlign: 'center' }]}>
            Agrega boletos o mercancía para continuar
          </Text>
          <Button
            label="Explorar eventos"
            onPress={onBack}
            variant="outline"
            style={{ marginTop: spacing.lg }}
          />
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: bg }]}>
      {/* ── Modales ──────────────────────────────────────────── */}
      <ConfirmModal
        visible={checkoutModal}
        title="¿Confirmar compra?"
        message={`Total: ${formatPrice(totalPrice * 1.1)}\n\nDemo: en producción se conectaría con Stripe o MercadoPago.`}
        confirmLabel="Confirmar pago ✓"
        confirmColor={colors.status.success}
        onConfirm={handleConfirmCheckout}
        onCancel={() => setCheckoutModal(false)}
      />

      <ConfirmModal
        visible={clearModal}
        title="¿Vaciar carrito?"
        message="Se eliminarán todos los artículos. Esta acción no se puede deshacer."
        confirmLabel="Vaciar"
        confirmColor={colors.status.error}
        onConfirm={() => { clearCart(); setClearModal(false); }}
        onCancel={() => setClearModal(false)}
      />

      <ConfirmModal
        visible={removeId !== null}
        title="¿Eliminar artículo?"
        message="¿Deseas eliminar este artículo del carrito?"
        confirmLabel="Eliminar"
        confirmColor={colors.status.error}
        onConfirm={() => { if (removeId) removeItem(removeId); setRemoveId(null); }}
        onCancel={() => setRemoveId(null)}
      />

      {/* Modal de éxito */}
      <Modal
        visible={successModal}
        transparent
        animationType="fade"
        onRequestClose={handleSuccessClose}
      >
        <View style={modal.overlay}>
          <View style={[modal.box, { alignItems: 'center', gap: spacing.lg }]}>
            <Text style={{ fontSize: 64 }}>🎉</Text>
            <Text style={[modal.title, { fontSize: fontSizes.xl * scaleFactor }]}>
              ¡Compra exitosa!
            </Text>
            <Text style={[modal.message, { fontSize: fontSizes.base * scaleFactor }]}>
              Tus boletos han sido reservados. Recibirás un correo de confirmación.
            </Text>
            <TouchableOpacity
              style={[modal.btn, { backgroundColor: colors.primary, marginTop: spacing.sm }]}
              onPress={handleSuccessClose}
              accessibilityRole="button"
              accessibilityLabel="Ver más eventos"
            >
              <Text style={[modal.confirmText, { fontSize: fontSizes.base * scaleFactor }]}>
                Ver más eventos
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* ── Contenido ────────────────────────────────────────── */}
      <Header
        title={`Mi Carrito (${totalItems})`}
        leftAction={{ icon: '←', onPress: onBack, label: 'Volver a eventos' }}
      />

      <ScrollView contentContainerStyle={styles.scroll}>
        {items.map(item => (
          <View key={item.id} style={[styles.cartItem, { backgroundColor: cardBg }]}>
            <View style={styles.itemHeader}>
              <Text style={{ fontSize: fontSizes.xl }}>
                {item.isMerchandise ? '👕' : '🎫'}
              </Text>
              <View style={styles.itemInfo}>
                <Text
                  style={[styles.itemName, { color: textColor, fontSize: fontSizes.base * scaleFactor }]}
                  numberOfLines={2}
                >
                  {item.eventName}
                </Text>
                <Text style={[{ color: colors.accent, fontSize: fontSizes.sm * scaleFactor, fontWeight: fontWeights.medium }]}>
                  {item.tierName}
                </Text>
                <Text style={[{ color: colors.text.secondary, fontSize: fontSizes.xs * scaleFactor }]}>
                  📅 {formatDateShort(item.eventDate)}
                </Text>
                {item.seats && item.seats.length > 0 && (
                  <Text style={[{ color: colors.text.secondary, fontSize: fontSizes.xs * scaleFactor }]}>
                    Asientos: {item.seats.map(s => `${s.row}-${s.number}`).join(', ')}
                  </Text>
                )}
              </View>
            </View>

            <View style={styles.itemFooter}>
              {!item.seats?.length && (
                <View style={styles.quantityRow}>
                  <TouchableOpacity
                    style={styles.qBtn}
                    onPress={() => updateQuantity(item.id, item.quantity - 1)}
                    accessibilityRole="button"
                    accessibilityLabel="Reducir cantidad"
                  >
                    <Text style={styles.qBtnText}>−</Text>
                  </TouchableOpacity>
                  <Text
                    style={[{ color: textColor, fontWeight: fontWeights.bold, fontSize: fontSizes.base * scaleFactor }]}
                    accessibilityLiveRegion="polite"
                    accessibilityLabel={`Cantidad: ${item.quantity}`}
                  >
                    {item.quantity}
                  </Text>
                  <TouchableOpacity
                    style={styles.qBtn}
                    onPress={() => updateQuantity(item.id, item.quantity + 1)}
                    accessibilityRole="button"
                    accessibilityLabel="Aumentar cantidad"
                  >
                    <Text style={styles.qBtnText}>+</Text>
                  </TouchableOpacity>
                </View>
              )}

              <View style={{ flex: 1 }} />

              <Text style={[styles.itemPrice, { color: colors.primary, fontSize: fontSizes.lg * scaleFactor }]}>
                {formatPrice(item.pricePerUnit * item.quantity)}
              </Text>

              <TouchableOpacity
                style={styles.removeBtn}
                onPress={() => setRemoveId(item.id)}
                accessibilityRole="button"
                accessibilityLabel={`Eliminar ${item.tierName} del carrito`}
              >
                <Text style={{ color: colors.status.error, fontSize: fontSizes.lg }}>🗑</Text>
              </TouchableOpacity>
            </View>
          </View>
        ))}

        {/* ── Resumen ──────────────────────────────────────────── */}
        <View style={[styles.summary, { backgroundColor: cardBg }]}>
          <Text
            style={[styles.summaryTitle, { color: textColor, fontSize: fontSizes.md * scaleFactor }]}
            accessibilityRole="header"
          >
            Resumen de compra
          </Text>

          <View style={styles.summaryRow}>
            <Text style={[{ color: colors.text.secondary, fontSize: fontSizes.base * scaleFactor }]}>
              Subtotal ({totalItems} artículos)
            </Text>
            <Text style={[{ color: textColor, fontSize: fontSizes.base * scaleFactor, fontWeight: fontWeights.semibold }]}>
              {formatPrice(totalPrice)}
            </Text>
          </View>

          <View style={styles.summaryRow}>
            <Text style={[{ color: colors.text.secondary, fontSize: fontSizes.base * scaleFactor }]}>
              Cargo por servicio (10%)
            </Text>
            <Text style={[{ color: textColor, fontSize: fontSizes.base * scaleFactor, fontWeight: fontWeights.semibold }]}>
              {formatPrice(totalPrice * 0.1)}
            </Text>
          </View>

          <View style={[styles.summaryRow, styles.totalRow]}>
            <Text style={[{ color: textColor, fontSize: fontSizes.lg * scaleFactor, fontWeight: fontWeights.bold }]}>
              Total
            </Text>
            <Text style={[styles.totalPrice, { color: colors.primary, fontSize: fontSizes.xl * scaleFactor }]}>
              {formatPrice(totalPrice * 1.1)}
            </Text>
          </View>

          <Button
            label="Proceder al pago →"
            onPress={() => setCheckoutModal(true)}
            fullWidth
            size="lg"
            accessibilityHint={`Confirmar pago de ${formatPrice(totalPrice * 1.1)}`}
          />

          <Button
            label="Vaciar carrito"
            onPress={() => setClearModal(true)}
            variant="ghost"
            fullWidth
            size="sm"
            accessibilityHint="Eliminar todos los artículos del carrito"
          />
        </View>

        <View style={{ height: spacing.xxxl }} />
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container:   { flex: 1 },
  scroll:      { padding: spacing.base, gap: spacing.md },
  empty:       { flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.md, padding: spacing.base },
  emptyTitle:  { fontWeight: fontWeights.bold },
  cartItem:    { borderRadius: borderRadius.lg, padding: spacing.base, gap: spacing.md, borderWidth: 1, borderColor: colors.border.default },
  itemHeader:  { flexDirection: 'row', gap: spacing.md, alignItems: 'flex-start' },
  itemInfo:    { flex: 1, gap: 3 },
  itemName:    { fontWeight: fontWeights.semibold },
  itemFooter:  { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  quantityRow: {
    flexDirection: 'row', alignItems: 'center', gap: spacing.md,
    backgroundColor: colors.background.surface, borderRadius: 20, paddingHorizontal: spacing.md,
  },
  qBtn:        { paddingVertical: spacing.sm },
  qBtnText:    { color: colors.primary, fontSize: fontSizes.xl, fontWeight: fontWeights.bold },
  itemPrice:   { fontWeight: fontWeights.extrabold },
  removeBtn:   { padding: spacing.sm },
  summary:     { borderRadius: borderRadius.lg, padding: spacing.base, gap: spacing.md, borderWidth: 1, borderColor: colors.border.default },
  summaryTitle:{ fontWeight: fontWeights.bold, marginBottom: spacing.sm },
  summaryRow:  { flexDirection: 'row', justifyContent: 'space-between' },
  totalRow:    { borderTopWidth: 1, borderTopColor: colors.border.default, paddingTop: spacing.md },
  totalPrice:  { fontWeight: fontWeights.extrabold },
});
