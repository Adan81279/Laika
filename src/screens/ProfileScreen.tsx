// src/screens/ProfileScreen.tsx
import React, { useContext, useState } from 'react';
import {
  View, Text, ScrollView, StyleSheet, Switch,
  TouchableOpacity, Modal,
} from 'react-native';
import { AccessibilityContext, TEXT_SCALE_LABELS, TextScaleOption } from '../context/AccessibilityContext';
import { useAuth } from '../hooks/useAuth';
import { colors } from '../theme/colors';
import { spacing, borderRadius } from '../theme/spacing';
import { fontSizes, fontWeights } from '../theme/typography';
import { Header } from '../components/layout/Header';
import { Button } from '../components/ui/Button';
import { formatDateShort, formatPrice } from '../utils/formatters';
import { ROLE_LABELS } from '../constants/roles';

interface Props { onBack?: () => void }

// Reutilizable: modal de confirmación (sin Alert.alert)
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
      <View style={ms.overlay}>
        <View style={ms.box}>
          <Text style={[ms.title, { fontSize: fontSizes.lg * scaleFactor }]} accessibilityRole="header">
            {title}
          </Text>
          <Text style={[ms.message, { fontSize: fontSizes.base * scaleFactor }]}>
            {message}
          </Text>
          <View style={ms.actions}>
            <TouchableOpacity
              style={[ms.btn, ms.cancelBtn]}
              onPress={onCancel}
              accessibilityRole="button"
              accessibilityLabel="Cancelar"
            >
              <Text style={[ms.cancelText, { fontSize: fontSizes.base * scaleFactor }]}>Cancelar</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[ms.btn, { backgroundColor: confirmColor ?? colors.primary }]}
              onPress={onConfirm}
              accessibilityRole="button"
              accessibilityLabel={confirmLabel}
            >
              <Text style={[ms.confirmText, { fontSize: fontSizes.base * scaleFactor }]}>{confirmLabel}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const ms = StyleSheet.create({
  overlay:     { flex: 1, backgroundColor: 'rgba(0,0,0,0.75)', alignItems: 'center', justifyContent: 'center', padding: spacing.xl },
  box:         { backgroundColor: colors.background.elevated, borderRadius: borderRadius.xl, padding: spacing.xl, width: '100%', maxWidth: 400, gap: spacing.md, borderWidth: 1, borderColor: colors.border.default },
  title:       { color: colors.text.primary, fontWeight: fontWeights.bold, textAlign: 'center' },
  message:     { color: colors.text.secondary, textAlign: 'center', lineHeight: 22 },
  actions:     { flexDirection: 'row', gap: spacing.md, marginTop: spacing.sm },
  btn:         { flex: 1, borderRadius: borderRadius.md, paddingVertical: spacing.md, alignItems: 'center' },
  cancelBtn:   { backgroundColor: colors.background.surface, borderWidth: 1, borderColor: colors.border.default },
  cancelText:  { color: colors.text.secondary, fontWeight: fontWeights.semibold },
  confirmText: { color: colors.white, fontWeight: fontWeights.bold },
});

export const ProfileScreen: React.FC<Props> = ({ onBack }) => {
  const { user, logout } = useAuth();
  const {
    highContrast, textScale, scaleFactor,
    toggleHighContrast, setTextScale,
    reduceMotion, toggleReduceMotion,
    resetSettings,
  } = useContext(AccessibilityContext);

  // Modales de estado local (sin Alert.alert)
  const [logoutModal, setLogoutModal]   = useState(false);
  const [resetModal, setResetModal]     = useState(false);

  const bg       = highContrast ? colors.highContrast.background : colors.background.dark;
  const textColor = highContrast ? colors.highContrast.text      : colors.text.primary;
  const cardBg   = highContrast ? colors.highContrast.card       : colors.background.surface;
  const subColor = highContrast ? colors.highContrast.text       : colors.text.secondary;

  // Logout: async correctamente esperado
  const handleConfirmLogout = async () => {
    setLogoutModal(false);
    try {
      await logout();
    } catch (e) {
      console.warn('Error al cerrar sesión:', e);
    }
  };

  const handleConfirmReset = () => {
    resetSettings();
    setResetModal(false);
  };

  // ── Sub-componentes locales ─────────────────────────────────
  const Section: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
    <View style={styles.section}>
      <Text style={[styles.sectionTitle, { color: subColor, fontSize: fontSizes.xs * scaleFactor }]}>
        {title}
      </Text>
      <View style={[
        styles.sectionCard,
        { backgroundColor: cardBg, borderColor: highContrast ? colors.highContrast.border : colors.border.default },
      ]}>
        {children}
      </View>
    </View>
  );

  const SettingRow: React.FC<{
    icon: string; label: string;
    value?: boolean; onToggle?: () => void;
    onPress?: () => void; last?: boolean;
  }> = ({ icon, label, value, onToggle, onPress, last = false }) => (
    <TouchableOpacity
      style={[
        styles.row,
        !last && { borderBottomWidth: 1, borderBottomColor: highContrast ? colors.highContrast.border : colors.border.default },
      ]}
      onPress={onPress ?? onToggle}
      activeOpacity={onPress || onToggle ? 0.7 : 1}
      accessibilityRole={onToggle ? 'switch' : 'button'}
      accessibilityLabel={label}
      accessibilityState={onToggle ? { checked: value } : undefined}
    >
      <Text style={styles.rowIcon}>{icon}</Text>
      <Text style={[styles.rowLabel, { color: textColor, fontSize: fontSizes.base * scaleFactor }]}>
        {label}
      </Text>
      {onToggle && (
        <Switch
          value={value}
          onValueChange={onToggle}
          trackColor={{ false: colors.border.default, true: colors.primary }}
          thumbColor={colors.white}
          accessibilityElementsHidden
        />
      )}
      {onPress && <Text style={{ color: colors.text.secondary }}>›</Text>}
    </TouchableOpacity>
  );

  const scaleOptions: TextScaleOption[] = ['small', 'normal', 'large', 'xlarge'];

  return (
    <View style={[styles.container, { backgroundColor: bg }]}>
      {/* ── Modales ──────────────────────────────────────────── */}
      <ConfirmModal
        visible={logoutModal}
        title="Cerrar sesión"
        message="¿Deseas salir de tu cuenta en este dispositivo?"
        confirmLabel="Salir"
        confirmColor={colors.status.error}
        onConfirm={handleConfirmLogout}
        onCancel={() => setLogoutModal(false)}
      />
      <ConfirmModal
        visible={resetModal}
        title="Restablecer accesibilidad"
        message="¿Deseas volver a la configuración predeterminada?"
        confirmLabel="Restablecer"
        onConfirm={handleConfirmReset}
        onCancel={() => setResetModal(false)}
      />

      {onBack && (
        <Header
          title="Mi Perfil"
          leftAction={{ icon: '←', onPress: onBack, label: 'Volver' }}
        />
      )}

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* ── Avatar ───────────────────────────────────────── */}
        <View style={[styles.profileHeader, { backgroundColor: colors.background.surface }]}>
          <View style={[styles.avatar, { backgroundColor: colors.primary }]}>
            <Text style={styles.avatarText}>
              {user?.name?.charAt(0).toUpperCase() ?? '?'}
            </Text>
          </View>
          <Text
            style={[styles.name, { color: textColor, fontSize: fontSizes.xl * scaleFactor }]}
            accessibilityRole="header"
          >
            {user?.name}
          </Text>
          <Text style={[{ color: colors.text.secondary, fontSize: fontSizes.sm * scaleFactor }]}>
            {user?.email}
          </Text>
          <View style={[styles.roleBadge, { backgroundColor: colors.primary + '22' }]}>
            <Text style={[{ color: colors.primaryLight, fontSize: fontSizes.sm * scaleFactor, fontWeight: fontWeights.semibold }]}>
              {ROLE_LABELS[user?.role ?? 'user']}
            </Text>
          </View>
        </View>

        {/* ── Info ─────────────────────────────────────────── */}
        <Section title="INFORMACIÓN DE LA CUENTA">
          <SettingRow icon="📧" label={user?.email ?? '—'} />
          <SettingRow icon="📱" label={user?.phone ?? 'Sin teléfono registrado'} />
          <SettingRow icon="📅" label={`Miembro desde ${formatDateShort(user?.createdAt ?? '')}`} last />
        </Section>

        {/* ── Historial ────────────────────────────────────── */}
        {user?.role !== 'guest' && (
          <Section title="HISTORIAL DE COMPRAS">
            {!user?.purchaseHistory?.length ? (
              <View style={styles.emptyHistory}>
                <Text style={{ fontSize: 36 }}>🎫</Text>
                <Text style={[{ color: colors.text.secondary, fontSize: fontSizes.sm * scaleFactor }]}>
                  Aún no has comprado boletos
                </Text>
              </View>
            ) : (
              user.purchaseHistory.map((purchase, i) => (
                <View
                  key={purchase.id}
                  style={[
                    styles.row,
                    i < user.purchaseHistory.length - 1 && {
                      borderBottomWidth: 1, borderBottomColor: colors.border.default,
                    },
                  ]}
                >
                  <Text style={styles.rowIcon}>🎫</Text>
                  <View style={{ flex: 1 }}>
                    <Text style={[{ color: textColor, fontSize: fontSizes.sm * scaleFactor, fontWeight: fontWeights.semibold }]} numberOfLines={1}>
                      {purchase.eventName}
                    </Text>
                    <Text style={[{ color: colors.text.secondary, fontSize: fontSizes.xs * scaleFactor }]}>
                      {purchase.ticketType.toUpperCase()} · {purchase.quantity} boleto{purchase.quantity > 1 ? 's' : ''} · {formatPrice(purchase.totalPrice)}
                    </Text>
                    <Text style={[{
                      color: purchase.status === 'confirmed' ? colors.status.success : colors.status.warning,
                      fontSize: fontSizes.xs * scaleFactor, fontWeight: fontWeights.medium,
                    }]}>
                      {purchase.status === 'confirmed' ? '✓ Confirmado' : '⏳ Pendiente'}
                    </Text>
                  </View>
                </View>
              ))
            )}
          </Section>
        )}

        {/* ── Accesibilidad ─────────────────────────────────── */}
        <Section title="♿ ACCESIBILIDAD">
          <SettingRow
            icon="🌗"
            label="Modo alto contraste"
            value={highContrast}
            onToggle={toggleHighContrast}
          />
          <SettingRow
            icon="🎬"
            label="Reducir animaciones"
            value={reduceMotion}
            onToggle={toggleReduceMotion}
          />

          {/* Tamaño de texto */}
          <View style={[
            styles.row,
            {
              flexDirection: 'column', alignItems: 'flex-start', gap: spacing.md,
              borderBottomWidth: 1,
              borderBottomColor: highContrast ? colors.highContrast.border : colors.border.default,
            },
          ]}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
              <Text style={styles.rowIcon}>🔤</Text>
              <Text style={[styles.rowLabel, { color: textColor, fontSize: fontSizes.base * scaleFactor }]}>
                Tamaño de texto
              </Text>
            </View>
            <View style={styles.scaleRow}>
              {scaleOptions.map(option => (
                <TouchableOpacity
                  key={option}
                  onPress={() => setTextScale(option)}
                  style={[styles.scaleBtn, {
                    backgroundColor: textScale === option ? colors.primary : colors.background.input,
                    borderColor:     textScale === option ? colors.primary : colors.border.default,
                  }]}
                  accessibilityRole="radio"
                  accessibilityLabel={`Texto ${TEXT_SCALE_LABELS[option]}`}
                  accessibilityState={{ checked: textScale === option }}
                >
                  <Text style={[{
                    color: textScale === option ? colors.white : colors.text.secondary,
                    fontSize: fontSizes.xs * scaleFactor, fontWeight: fontWeights.semibold,
                  }]}>
                    {TEXT_SCALE_LABELS[option]}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            <Text style={[{ color: colors.text.secondary, fontSize: fontSizes.sm * scaleFactor }]}>
              Vista previa: Tamaño {TEXT_SCALE_LABELS[textScale]}
            </Text>
          </View>

          {/* Lector de pantalla */}
          <View style={styles.row}>
            <Text style={styles.rowIcon}>📱</Text>
            <View style={{ flex: 1 }}>
              <Text style={[styles.rowLabel, { color: textColor, fontSize: fontSizes.base * scaleFactor }]}>
                Lector de pantalla
              </Text>
              <Text style={[{ color: colors.text.secondary, fontSize: fontSizes.xs * scaleFactor }]}>
                Compatible con TalkBack (Android) y VoiceOver (iOS).
              </Text>
            </View>
          </View>
        </Section>

        {/* ── Acciones ──────────────────────────────────────── */}
        <View style={styles.actions}>
          <Button
            label="Restablecer accesibilidad"
            onPress={() => setResetModal(true)}
            variant="outline"
            fullWidth
          />
          <Button
            label="Cerrar sesión"
            onPress={() => setLogoutModal(true)}
            variant="danger"
            fullWidth
            accessibilityHint="Salir de tu cuenta en este dispositivo"
          />
        </View>

        <View style={{ height: spacing.xxxl }} />
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container:     { flex: 1 },
  profileHeader: { alignItems: 'center', padding: spacing.xl, gap: spacing.sm, marginBottom: spacing.md },
  avatar:        { width: 88, height: 88, borderRadius: 44, alignItems: 'center', justifyContent: 'center' },
  avatarText:    { color: colors.white, fontSize: fontSizes.xxl, fontWeight: fontWeights.extrabold },
  name:          { fontWeight: fontWeights.extrabold, marginTop: spacing.sm },
  roleBadge:     { borderRadius: 20, paddingHorizontal: spacing.md, paddingVertical: spacing.xs, marginTop: spacing.xs },
  section:       { marginBottom: spacing.lg, paddingHorizontal: spacing.base },
  sectionTitle:  { letterSpacing: 1.2, fontWeight: fontWeights.semibold, marginBottom: spacing.sm },
  sectionCard:   { borderRadius: borderRadius.lg, borderWidth: 1, overflow: 'hidden' },
  row:           { flexDirection: 'row', alignItems: 'center', padding: spacing.base, gap: spacing.md, minHeight: 56 },
  rowIcon:       { fontSize: fontSizes.lg, width: 28, textAlign: 'center' },
  rowLabel:      { flex: 1, fontWeight: fontWeights.medium },
  emptyHistory:  { alignItems: 'center', gap: spacing.sm, paddingVertical: spacing.xl },
  scaleRow:      { flexDirection: 'row', gap: spacing.sm, flexWrap: 'wrap' },
  scaleBtn:      { borderRadius: borderRadius.full, paddingHorizontal: spacing.md, paddingVertical: spacing.xs, borderWidth: 1.5 },
  actions:       { paddingHorizontal: spacing.base, gap: spacing.md, marginBottom: spacing.lg },
});
