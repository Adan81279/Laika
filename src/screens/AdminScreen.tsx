// src/screens/AdminScreen.tsx
import React, { useEffect, useState, useContext } from 'react';
import {
  View, Text, ScrollView, StyleSheet, TouchableOpacity,
  Modal, ActivityIndicator, TextInput, Text as RNText,
} from 'react-native';
import { AccessibilityContext } from '../context/AccessibilityContext';
import { useAuth } from '../hooks/useAuth';
import { eventsService } from '../services/events.service';
import { authService } from '../services/auth.service';
import { Event } from '../types/event.types';
import { User } from '../types/user.types';
import { colors } from '../theme/colors';
import { spacing, borderRadius } from '../theme/spacing';
import { fontSizes, fontWeights } from '../theme/typography';
import { Header } from '../components/layout/Header';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Card';
import { formatDateShort } from '../utils/formatters';
import { ROLE_LABELS, ROLES } from '../constants/roles';

type AdminTab = 'events' | 'users' | 'tickets';

interface Props { onBack?: () => void }

export const AdminScreen: React.FC<Props> = ({ onBack }) => {
  const { highContrast, scaleFactor } = useContext(AccessibilityContext);
  const { user: currentUser } = useAuth();

  const [activeTab, setActiveTab] = useState<AdminTab>('events');
  const [events, setEvents] = useState<Event[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  // Modal de edición
  const [modalVisible, setModalVisible] = useState(false);
  const [editingEvent, setEditingEvent] = useState<Partial<Event> | null>(null);
  const [eventForm, setEventForm] = useState({ title: '', description: '', city: '' });
  const [deleteTarget, setDeleteTarget] = useState<Event | null>(null);
  const [formError, setFormError] = useState('');

  const bg = highContrast ? colors.highContrast.background : colors.background.dark;
  const textColor = highContrast ? colors.highContrast.text : colors.text.primary;
  const cardBg = highContrast ? colors.highContrast.card : colors.background.surface;

  useEffect(() => { loadData(); }, [activeTab]);

  const loadData = async () => {
    setLoading(true);
    try {
      if (activeTab === 'events' || activeTab === 'tickets') {
        const evts = await eventsService.getEvents();
        setEvents(evts);
      }
      if (activeTab === 'users') {
        const usrs = await authService.getUsers();
        setUsers(usrs);
      }
    } finally { setLoading(false); }
  };

  const handleDeleteEvent = (event: Event) => {
    setDeleteTarget(event);
  };

  const handleConfirmDelete = async () => {
    if (deleteTarget) {
      await eventsService.deleteEvent(deleteTarget.id);
      setDeleteTarget(null);
      loadData();
    }
  };

  const handleToggleUserStatus = async (usr: User) => {
    await authService.updateUser(usr.id, { isActive: !usr.isActive });
    loadData();
  };

  const handleChangeUserRole = async (usr: User, newRole: string) => {
    await authService.updateUser(usr.id, { role: newRole as any });
    loadData();
  };

  const handleSaveEvent = async () => {
    if (!eventForm.title.trim()) { setFormError('El título del evento es requerido'); return; }
    setFormError('');
    if (editingEvent?.id) {
      await eventsService.updateEvent(editingEvent.id, { title: eventForm.title, description: eventForm.description });
    } else {
      await eventsService.createEvent({
        title: eventForm.title, description: eventForm.description,
        date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
        venue: { id: 'v1', name: 'Foro Sol', city: eventForm.city || 'Ciudad de México', country: 'México', address: '', capacity: 50000 },
        artists: [], genres: ['pop'], imageUrl: 'https://picsum.photos/seed/new/800/400',
        isActive: true, isFeatured: false, tags: [], createdAt: new Date().toISOString(),
      });
    }
    setModalVisible(false);
    loadData();
  };

  const TABS: { key: AdminTab; label: string; icon: string }[] = [
    { key: 'events', label: 'Eventos', icon: '🎵' },
    { key: 'users', label: 'Usuarios', icon: '👥' },
    { key: 'tickets', label: 'Boletos', icon: '🎫' },
  ];

  return (
    <View style={[styles.container, { backgroundColor: bg }]}>
      <Header title="Panel Admin" subtitle={`Bienvenido, ${currentUser?.name?.split(' ')[0]}`} />

      {/* Tabs */}
      <View style={[styles.tabs, { backgroundColor: colors.background.surface }]}>
        {TABS.map(tab => {
          const active = activeTab === tab.key;
          return (
            <TouchableOpacity
              key={tab.key}
              style={[styles.tab, active && { borderBottomWidth: 2, borderBottomColor: colors.primary }]}
              onPress={() => setActiveTab(tab.key)}
              accessibilityRole="tab"
              accessibilityLabel={`Pestaña ${tab.label}`}
              accessibilityState={{ selected: active }}
            >
              <Text style={{ fontSize: fontSizes.lg }}>{tab.icon}</Text>
              <Text style={[styles.tabLabel, { color: active ? colors.primary : colors.text.secondary, fontSize: fontSizes.sm * scaleFactor }]}>
                {tab.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {loading ? (
        <View style={styles.loading}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.content}>
          {/* EVENTOS */}
          {activeTab === 'events' && (
            <>
              <Button label="+ Nuevo Evento" onPress={() => { setEditingEvent(null); setEventForm({ title: '', description: '', city: '' }); setModalVisible(true); }}
                variant="primary" style={{ marginBottom: spacing.md }}
                accessibilityHint="Abrir formulario para crear un nuevo evento" />
              {events.map(event => (
                <View key={event.id} style={[styles.card, { backgroundColor: cardBg }]}>
                  <View style={styles.cardHeader}>
                    <View style={{ flex: 1 }}>
                      <Text style={[{ color: textColor, fontWeight: fontWeights.semibold, fontSize: fontSizes.base * scaleFactor }]} numberOfLines={2}>
                        {event.title}
                      </Text>
                      <Text style={[{ color: colors.text.secondary, fontSize: fontSizes.xs * scaleFactor }]}>
                        {event.venue.city} · {formatDateShort(event.date)}
                      </Text>
                    </View>
                    <Badge label={event.isActive ? 'Activo' : 'Inactivo'} variant={event.isActive ? 'success' : 'error'} size="sm" />
                  </View>
                  <View style={styles.cardActions}>
                    <TouchableOpacity
                      style={[styles.actionBtn, { backgroundColor: colors.status.info + '22' }]}
                      onPress={() => { setEditingEvent(event); setEventForm({ title: event.title, description: event.description, city: event.venue.city }); setModalVisible(true); }}
                      accessibilityRole="button" accessibilityLabel={`Editar ${event.title}`}
                    >
                      <Text style={[{ color: colors.status.info, fontSize: fontSizes.sm * scaleFactor, fontWeight: fontWeights.semibold }]}>✏ Editar</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[styles.actionBtn, { backgroundColor: colors.status.warning + '22' }]}
                      onPress={() => eventsService.updateEvent(event.id, { isActive: !event.isActive }).then(loadData)}
                      accessibilityRole="button" accessibilityLabel={`${event.isActive ? 'Desactivar' : 'Activar'} ${event.title}`}
                    >
                      <Text style={[{ color: colors.status.warning, fontSize: fontSizes.sm * scaleFactor, fontWeight: fontWeights.semibold }]}>
                        {event.isActive ? '⏸ Pausar' : '▶ Activar'}
                      </Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[styles.actionBtn, { backgroundColor: colors.status.error + '22' }]}
                      onPress={() => handleDeleteEvent(event)}
                      accessibilityRole="button" accessibilityLabel={`Eliminar ${event.title}`}
                    >
                      <Text style={[{ color: colors.status.error, fontSize: fontSizes.sm * scaleFactor, fontWeight: fontWeights.semibold }]}>🗑 Eliminar</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              ))}
            </>
          )}

          {/* USUARIOS */}
          {activeTab === 'users' && users.map(usr => (
            <View key={usr.id} style={[styles.card, { backgroundColor: cardBg }]}>
              <View style={styles.cardHeader}>
                <View style={[styles.userAvatar, { backgroundColor: colors.primary }]}>
                  <Text style={{ color: colors.white, fontWeight: fontWeights.bold }}>{usr.name.charAt(0)}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[{ color: textColor, fontWeight: fontWeights.semibold, fontSize: fontSizes.base * scaleFactor }]}>{usr.name}</Text>
                  <Text style={[{ color: colors.text.secondary, fontSize: fontSizes.xs * scaleFactor }]}>{usr.email}</Text>
                </View>
                <Badge label={ROLE_LABELS[usr.role]} variant={usr.role === 'admin' ? 'primary' : 'info'} size="sm" />
              </View>
              <View style={styles.cardActions}>
                {usr.role !== ROLES.ADMIN && (
                  <TouchableOpacity
                    style={[styles.actionBtn, { backgroundColor: colors.status.info + '22' }]}
                    onPress={() => handleChangeUserRole(usr, usr.role === ROLES.USER ? ROLES.ADMIN : ROLES.USER)}
                    accessibilityRole="button" accessibilityLabel={`Cambiar rol de ${usr.name}`}
                  >
                    <Text style={[{ color: colors.status.info, fontSize: fontSizes.sm * scaleFactor, fontWeight: fontWeights.semibold }]}>
                      🔄 {usr.role === ROLES.USER ? 'Hacer Admin' : 'Hacer Usuario'}
                    </Text>
                  </TouchableOpacity>
                )}
                {usr.id !== currentUser?.id && (
                  <TouchableOpacity
                    style={[styles.actionBtn, { backgroundColor: (usr.isActive ? colors.status.error : colors.status.success) + '22' }]}
                    onPress={() => handleToggleUserStatus(usr)}
                    accessibilityRole="button" accessibilityLabel={`${usr.isActive ? 'Desactivar' : 'Activar'} cuenta de ${usr.name}`}
                  >
                    <Text style={[{ color: usr.isActive ? colors.status.error : colors.status.success, fontSize: fontSizes.sm * scaleFactor, fontWeight: fontWeights.semibold }]}>
                      {usr.isActive ? '🚫 Desactivar' : '✅ Activar'}
                    </Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>
          ))}

          {/* BOLETOS (resumen de disponibilidad por evento) */}
          {activeTab === 'tickets' && events.map(event => (
            <View key={event.id} style={[styles.card, { backgroundColor: cardBg }]}>
              <Text style={[{ color: textColor, fontWeight: fontWeights.semibold, fontSize: fontSizes.base * scaleFactor, marginBottom: spacing.sm }]} numberOfLines={1}>
                🎵 {event.title}
              </Text>
              <View style={styles.ticketRow}>
                <View style={[styles.ticketStat, { backgroundColor: colors.ticket.general + '18' }]}>
                  <Text style={[{ color: colors.ticket.general, fontWeight: fontWeights.bold }]}>🎟 General</Text>
                  <Text style={[{ color: colors.text.secondary, fontSize: fontSizes.xs * scaleFactor }]}>Disponibles</Text>
                </View>
                <View style={[styles.ticketStat, { backgroundColor: colors.ticket.vip + '18' }]}>
                  <Text style={[{ color: colors.ticket.vip, fontWeight: fontWeights.bold }]}>⭐ VIP</Text>
                  <Text style={[{ color: colors.text.secondary, fontSize: fontSizes.xs * scaleFactor }]}>Disponibles</Text>
                </View>
                <View style={[styles.ticketStat, { backgroundColor: colors.ticket.platinum + '18' }]}>
                  <Text style={[{ color: colors.ticket.platinum, fontWeight: fontWeights.bold }]}>💎 Platinum</Text>
                  <Text style={[{ color: colors.text.secondary, fontSize: fontSizes.xs * scaleFactor }]}>Disponibles</Text>
                </View>
              </View>
            </View>
          ))}
        </ScrollView>
      )}


      {/* Delete Confirmation Modal */}
      <Modal visible={deleteTarget !== null} transparent animationType="fade" onRequestClose={() => setDeleteTarget(null)}>
        <View style={deleteModalStyles.overlay}>
          <View style={deleteModalStyles.box}>
            <Text style={[{ color: colors.text.primary, fontSize: fontSizes.lg, fontWeight: fontWeights.bold, textAlign: 'center', marginBottom: spacing.sm }]}>
              Eliminar evento
            </Text>
            <Text style={[{ color: colors.text.secondary, textAlign: 'center', lineHeight: 22 }]}>
              {`¿Eliminar "${deleteTarget?.title}"? Esta acción no se puede deshacer.`}
            </Text>
            <View style={{ flexDirection: 'row', gap: spacing.md, marginTop: spacing.lg }}>
              <TouchableOpacity
                style={[deleteModalStyles.btn, { backgroundColor: colors.background.surface, borderWidth: 1, borderColor: colors.border.default }]}
                onPress={() => setDeleteTarget(null)}
                accessibilityRole="button" accessibilityLabel="Cancelar"
              >
                <Text style={{ color: colors.text.secondary, fontWeight: fontWeights.semibold }}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[deleteModalStyles.btn, { backgroundColor: colors.status.error }]}
                onPress={handleConfirmDelete}
                accessibilityRole="button" accessibilityLabel="Eliminar evento"
              >
                <Text style={{ color: colors.white, fontWeight: fontWeights.bold }}>Eliminar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Modal de edición */}
      <Modal visible={modalVisible} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setModalVisible(false)}>
        <View style={[styles.modal, { backgroundColor: bg }]}>
          <View style={styles.modalHeader}>
            <Text style={[styles.modalTitle, { color: textColor, fontSize: fontSizes.xl * scaleFactor }]} accessibilityRole="header">
              {editingEvent?.id ? 'Editar Evento' : 'Nuevo Evento'}
            </Text>
            <TouchableOpacity onPress={() => setModalVisible(false)} accessibilityRole="button" accessibilityLabel="Cerrar formulario">
              <Text style={{ color: colors.text.secondary, fontSize: fontSizes.xxl }}>✕</Text>
            </TouchableOpacity>
          </View>
          <ScrollView style={styles.modalContent}>
            <Text style={[styles.fieldLabel, { color: colors.text.secondary }]}>Título del evento *</Text>
            <TextInput
              style={[styles.textField, { color: textColor, backgroundColor: colors.background.input, borderColor: colors.border.default }]}
              value={eventForm.title}
              onChangeText={t => setEventForm(f => ({ ...f, title: t }))}
              placeholder="Ej: Bad Bunny: World Tour 2025"
              placeholderTextColor={colors.text.tertiary}
              accessibilityLabel="Título del evento, requerido"
            />
            <Text style={[styles.fieldLabel, { color: colors.text.secondary }]}>Descripción</Text>
            <TextInput
              style={[styles.textField, styles.textArea, { color: textColor, backgroundColor: colors.background.input, borderColor: colors.border.default }]}
              value={eventForm.description}
              onChangeText={t => setEventForm(f => ({ ...f, description: t }))}
              placeholder="Descripción del evento..."
              placeholderTextColor={colors.text.tertiary}
              multiline numberOfLines={4}
              accessibilityLabel="Descripción del evento"
            />
            <Text style={[styles.fieldLabel, { color: colors.text.secondary }]}>Ciudad</Text>
            <TextInput
              style={[styles.textField, { color: textColor, backgroundColor: colors.background.input, borderColor: colors.border.default }]}
              value={eventForm.city}
              onChangeText={t => setEventForm(f => ({ ...f, city: t }))}
              placeholder="Ej: Ciudad de México"
              placeholderTextColor={colors.text.tertiary}
              accessibilityLabel="Ciudad del evento"
            />
            {formError ? <Text style={{ color: colors.status.error, textAlign: 'center', marginBottom: spacing.sm }}>{formError}</Text> : null}
            <Button label={editingEvent?.id ? 'Guardar cambios' : 'Crear evento'} onPress={handleSaveEvent} fullWidth size="lg" style={{ marginTop: spacing.lg }} />
            <Button label="Cancelar" onPress={() => setModalVisible(false)} variant="ghost" fullWidth style={{ marginTop: spacing.sm }} />
          </ScrollView>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  tabs: { flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: colors.border.default },
  tab: { flex: 1, alignItems: 'center', paddingVertical: spacing.md, gap: 2 },
  tabLabel: { fontWeight: fontWeights.medium },
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  content: { padding: spacing.base, gap: spacing.md, paddingBottom: spacing.xxxl },
  card: { borderRadius: borderRadius.lg, padding: spacing.base, gap: spacing.md, borderWidth: 1, borderColor: colors.border.default },
  cardHeader: { flexDirection: 'row', gap: spacing.md, alignItems: 'flex-start' },
  cardActions: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  actionBtn: { borderRadius: borderRadius.full, paddingHorizontal: spacing.md, paddingVertical: spacing.xs },
  userAvatar: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  ticketRow: { flexDirection: 'row', gap: spacing.sm },
  ticketStat: { flex: 1, borderRadius: borderRadius.md, padding: spacing.sm, gap: 2, alignItems: 'center' },
  modal: { flex: 1 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: spacing.base, borderBottomWidth: 1, borderBottomColor: colors.border.default },
  modalTitle: { fontWeight: fontWeights.bold },
  modalContent: { padding: spacing.base },
  fieldLabel: { fontSize: fontSizes.sm, fontWeight: fontWeights.medium, marginBottom: spacing.xs, marginTop: spacing.md },
  textField: { borderRadius: borderRadius.md, borderWidth: 1.5, padding: spacing.md, fontSize: fontSizes.base },
  textArea: { height: 100, textAlignVertical: 'top' },
});

const deleteModalStyles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.75)', alignItems: 'center', justifyContent: 'center', padding: 24 },
  box:     { backgroundColor: colors.background.elevated, borderRadius: 16, padding: 24, width: '100%', maxWidth: 380, gap: 12, borderWidth: 1, borderColor: colors.border.default },
  btn:     { flex: 1, borderRadius: 12, paddingVertical: 14, alignItems: 'center' },
});
