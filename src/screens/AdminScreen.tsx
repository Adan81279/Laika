// src/screens/AdminScreen.tsx
import React, { useEffect, useState, useContext } from 'react';
import {
  View, Text, ScrollView, StyleSheet, TouchableOpacity,
  Modal, ActivityIndicator, TextInput,
} from 'react-native';
import { AccessibilityContext } from '../context/AccessibilityContext';
import { useAuth } from '../hooks/useAuth';
import { eventsService } from '../services/events.service';
import { merchandiseService } from '../services/merchandise.service';
import { authService } from '../services/auth.service';
import { Event, EventGenre } from '../types/event.types';
import { MerchandiseItem } from '../types/ticket.types';
import { User } from '../types/user.types';
import { colors } from '../theme/colors';
import { spacing, borderRadius } from '../theme/spacing';
import { fontSizes, fontWeights } from '../theme/typography';
import { Header } from '../components/layout/Header';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Card';
import { formatDateShort, formatPrice } from '../utils/formatters';
import { ROLE_LABELS, ROLES } from '../constants/roles';

type AdminTab = 'events' | 'merchandise' | 'users' | 'tickets';

const GENRE_OPTIONS: { key: EventGenre; label: string; icon: string }[] = [
  { key: 'pop', label: 'Pop', icon: '⭐' },
  { key: 'rock', label: 'Rock', icon: '🎸' },
  { key: 'electronic', label: 'Electrónica', icon: '🎧' },
  { key: 'regional', label: 'Regional', icon: '🤠' },
  { key: 'hiphop', label: 'Hip-Hop', icon: '🎤' },
  { key: 'latin', label: 'Latino', icon: '🌴' },
  { key: 'jazz', label: 'Jazz', icon: '🎷' },
  { key: 'classical', label: 'Clásica', icon: '🎻' },
];

const CATEGORY_OPTIONS: { key: MerchandiseItem['category']; label: string; icon: string }[] = [
  { key: 'shirt', label: 'Camiseta', icon: '👕' },
  { key: 'poster', label: 'Poster', icon: '🖼' },
  { key: 'accessory', label: 'Accesorio', icon: '💍' },
  { key: 'album', label: 'Álbum', icon: '💿' },
  { key: 'other', label: 'Otro', icon: '📦' },
];

interface Props { onBack?: () => void }

export const AdminScreen: React.FC<Props> = ({ onBack }) => {
  const { highContrast, scaleFactor } = useContext(AccessibilityContext);
  const { user: currentUser } = useAuth();

  const [activeTab, setActiveTab] = useState<AdminTab>('events');
  const [events, setEvents] = useState<Event[]>([]);
  const [merchandise, setMerchandise] = useState<MerchandiseItem[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  // Event modal
  const [eventModalVisible, setEventModalVisible] = useState(false);
  const [editingEvent, setEditingEvent] = useState<Partial<Event> | null>(null);
  const [eventForm, setEventForm] = useState({
    title: '', description: '', city: '', date: '', venue: '',
    imageUrl: '', artistsText: '', ageRestriction: '',
    genres: [] as EventGenre[], isFeatured: false,
  });

  // Merchandise modal
  const [merchModalVisible, setMerchModalVisible] = useState(false);
  const [editingMerch, setEditingMerch] = useState<Partial<MerchandiseItem> | null>(null);
  const [merchForm, setMerchForm] = useState({
    name: '', description: '', price: '', stock: '', eventId: '',
    category: 'other' as MerchandiseItem['category'],
    sizes: '', imageUrl: '',
  });

  // Delete state
  const [deleteTarget, setDeleteTarget] = useState<{ type: 'event' | 'merch'; item: any } | null>(null);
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
      if (activeTab === 'merchandise') {
        const [merch, evts] = await Promise.all([
          merchandiseService.getAllMerchandise(),
          eventsService.getEvents(),
        ]);
        setMerchandise(merch);
        setEvents(evts);
      }
      if (activeTab === 'users') {
        const usrs = await authService.getUsers();
        setUsers(usrs);
      }
    } finally { setLoading(false); }
  };

  // ── Event CRUD ──────────────────────────────────────────────

  const handleNewEvent = () => {
    setEditingEvent(null);
    setEventForm({ title: '', description: '', city: '', date: '', venue: '', imageUrl: '', artistsText: '', ageRestriction: '', genres: [], isFeatured: false });
    setEventModalVisible(true);
  };

  const handleEditEvent = (event: Event) => {
    setEditingEvent(event);
    setEventForm({
      title: event.title,
      description: event.description,
      city: event.venue.city,
      date: event.date,
      venue: event.venue.name,
      imageUrl: event.imageUrl,
      artistsText: event.artists.map(a => a.name).join(', '),
      ageRestriction: event.ageRestriction?.toString() ?? '',
      genres: event.genres,
      isFeatured: event.isFeatured,
    });
    setEventModalVisible(true);
  };

  const toggleGenre = (genre: EventGenre) => {
    setEventForm(f => ({
      ...f,
      genres: f.genres.includes(genre)
        ? f.genres.filter(g => g !== genre)
        : [...f.genres, genre],
    }));
  };

  const handleSaveEvent = async () => {
    if (!eventForm.title.trim()) { setFormError('El título es requerido'); return; }
    if (eventForm.genres.length === 0) { setFormError('Selecciona al menos un género'); return; }
    setFormError('');

    const artistNames = eventForm.artistsText.split(',').map(s => s.trim()).filter(Boolean);
    const artists = artistNames.map((name, i) => ({
      id: `a${Date.now()}-${i}`,
      name,
      genre: eventForm.genres[0] || 'pop',
      imageUrl: '',
      bio: '',
    }));

    const eventData = {
      title: eventForm.title,
      description: eventForm.description,
      date: eventForm.date || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
      venue: {
        id: 'v-custom',
        name: eventForm.venue || 'Recinto',
        city: eventForm.city || 'Ciudad de México',
        country: 'México',
        address: '',
        capacity: 50000,
      },
      artists,
      genres: eventForm.genres,
      imageUrl: eventForm.imageUrl || 'https://picsum.photos/seed/event/800/400',
      isActive: true,
      isFeatured: eventForm.isFeatured,
      tags: eventForm.genres,
      ageRestriction: eventForm.ageRestriction ? parseInt(eventForm.ageRestriction) : undefined,
      createdAt: new Date().toISOString(),
    };

    if (editingEvent?.id) {
      await eventsService.updateEvent(editingEvent.id, eventData);
    } else {
      await eventsService.createEvent(eventData as any);
    }
    setEventModalVisible(false);
    loadData();
  };

  const handleDeleteEvent = (event: Event) => {
    setDeleteTarget({ type: 'event', item: event });
  };

  // ── Merchandise CRUD ────────────────────────────────────────

  const handleNewMerch = () => {
    setEditingMerch(null);
    setMerchForm({ name: '', description: '', price: '', stock: '', eventId: '', category: 'other', sizes: '', imageUrl: '' });
    setMerchModalVisible(true);
  };

  const handleEditMerch = (item: MerchandiseItem) => {
    setEditingMerch(item);
    setMerchForm({
      name: item.name,
      description: item.description,
      price: item.price.toString(),
      stock: item.stock.toString(),
      eventId: item.eventId,
      category: item.category,
      sizes: (item.sizes ?? []).join(', '),
      imageUrl: item.imageUrl,
    });
    setMerchModalVisible(true);
  };

  const handleSaveMerch = async () => {
    if (!merchForm.name.trim()) { setFormError('El nombre es requerido'); return; }
    if (!merchForm.price.trim() || isNaN(Number(merchForm.price))) { setFormError('Precio inválido'); return; }
    setFormError('');

    const merchData = {
      name: merchForm.name,
      description: merchForm.description,
      price: Number(merchForm.price),
      stock: parseInt(merchForm.stock) || 0,
      eventId: merchForm.eventId,
      category: merchForm.category,
      sizes: merchForm.sizes.split(',').map(s => s.trim()).filter(Boolean),
      imageUrl: merchForm.imageUrl || 'https://picsum.photos/seed/merch/300/300',
    };

    if (editingMerch?.id) {
      await merchandiseService.updateMerchandise(editingMerch.id, merchData);
    } else {
      await merchandiseService.createMerchandise(merchData);
    }
    setMerchModalVisible(false);
    loadData();
  };

  const handleDeleteMerch = (item: MerchandiseItem) => {
    setDeleteTarget({ type: 'merch', item });
  };

  // ── Delete confirmation ─────────────────────────────────────

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    if (deleteTarget.type === 'event') {
      await eventsService.deleteEvent(deleteTarget.item.id);
    } else {
      await merchandiseService.deleteMerchandise(deleteTarget.item.id);
    }
    setDeleteTarget(null);
    loadData();
  };

  // ── User actions ────────────────────────────────────────────

  const handleToggleUserStatus = async (usr: User) => {
    await authService.updateUser(usr.id, { isActive: !usr.isActive });
    loadData();
  };

  const handleChangeUserRole = async (usr: User, newRole: string) => {
    await authService.updateUser(usr.id, { role: newRole as any });
    loadData();
  };

  const TABS: { key: AdminTab; label: string; icon: string }[] = [
    { key: 'events', label: 'Eventos', icon: '🎵' },
    { key: 'merchandise', label: 'Mercancía', icon: '👕' },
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
          {/* ── EVENTOS ── */}
          {activeTab === 'events' && (
            <>
              <Button label="+ Nuevo Evento" onPress={handleNewEvent}
                variant="primary" style={{ marginBottom: spacing.md }}
                accessibilityHint="Abrir formulario para crear un nuevo evento" />
              {events.map(event => (
                <View key={event.id} style={[styles.card, { backgroundColor: cardBg }]}>
                  <View style={styles.cardHeader}>
                    <View style={{ flex: 1 }}>
                      <Text style={[{ fontWeight: fontWeights.semibold }, { color: textColor, fontSize: fontSizes.base * scaleFactor }]} numberOfLines={2}>
                        {event.title}
                      </Text>
                      <Text style={[{ color: colors.text.secondary, fontSize: fontSizes.xs * scaleFactor }]}>
                        {event.venue.city} · {formatDateShort(event.date)}
                      </Text>
                      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 4, marginTop: 4 }}>
                        {event.genres.map(g => <Badge key={g} label={g} size="sm" />)}
                      </View>
                    </View>
                    <Badge label={event.isActive ? 'Activo' : 'Inactivo'} variant={event.isActive ? 'success' : 'error'} size="sm" />
                  </View>
                  <View style={styles.cardActions}>
                    <TouchableOpacity
                      style={[styles.actionBtn, { backgroundColor: colors.status.info + '22' }]}
                      onPress={() => handleEditEvent(event)}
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

          {/* ── MERCANCÍA ── */}
          {activeTab === 'merchandise' && (
            <>
              <Button label="+ Nuevo Producto" onPress={handleNewMerch}
                variant="primary" style={{ marginBottom: spacing.md }}
                accessibilityHint="Abrir formulario para crear un nuevo producto" />
              {merchandise.map(item => {
                const event = events.find(e => e.id === item.eventId);
                return (
                  <View key={item.id} style={[styles.card, { backgroundColor: cardBg }]}>
                    <View style={styles.cardHeader}>
                      <View style={{ flex: 1 }}>
                        <Text style={[{ fontWeight: fontWeights.semibold }, { color: textColor, fontSize: fontSizes.base * scaleFactor }]} numberOfLines={1}>
                          {item.name}
                        </Text>
                        <Text style={[{ color: colors.text.secondary, fontSize: fontSizes.xs * scaleFactor }]}>
                          {formatPrice(item.price)} · {event?.title ?? 'Sin evento'}
                        </Text>
                        <View style={{ flexDirection: 'row', gap: 4, marginTop: 4 }}>
                          <Badge label={item.category} size="sm" />
                          <Badge label={item.stock > 0 ? `Stock: ${item.stock}` : 'Agotado'} variant={item.stock > 0 ? 'success' : 'error'} size="sm" />
                        </View>
                      </View>
                    </View>
                    <View style={styles.cardActions}>
                      <TouchableOpacity
                        style={[styles.actionBtn, { backgroundColor: colors.status.info + '22' }]}
                        onPress={() => handleEditMerch(item)}
                        accessibilityRole="button" accessibilityLabel={`Editar ${item.name}`}
                      >
                        <Text style={[{ color: colors.status.info, fontSize: fontSizes.sm * scaleFactor, fontWeight: fontWeights.semibold }]}>✏ Editar</Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={[styles.actionBtn, { backgroundColor: colors.status.error + '22' }]}
                        onPress={() => handleDeleteMerch(item)}
                        accessibilityRole="button" accessibilityLabel={`Eliminar ${item.name}`}
                      >
                        <Text style={[{ color: colors.status.error, fontSize: fontSizes.sm * scaleFactor, fontWeight: fontWeights.semibold }]}>🗑 Eliminar</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                );
              })}
            </>
          )}

          {/* ── USUARIOS ── */}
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

          {/* ── BOLETOS ── */}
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

      {/* ── Delete Modal ── */}
      <Modal visible={deleteTarget !== null} transparent animationType="fade" onRequestClose={() => setDeleteTarget(null)}>
        <View style={deleteModalStyles.overlay}>
          <View style={deleteModalStyles.box}>
            <Text style={[{ color: colors.text.primary, fontSize: fontSizes.lg, fontWeight: fontWeights.bold, textAlign: 'center', marginBottom: spacing.sm }]}>
              {deleteTarget?.type === 'event' ? 'Eliminar evento' : 'Eliminar producto'}
            </Text>
            <Text style={[{ color: colors.text.secondary, textAlign: 'center', lineHeight: 22 }]}>
              {deleteTarget && `¿Eliminar "${deleteTarget.item.title ?? deleteTarget.item.name}"? Esta acción no se puede deshacer.`}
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
                accessibilityRole="button" accessibilityLabel="Confirmar eliminación"
              >
                <Text style={{ color: colors.white, fontWeight: fontWeights.bold }}>Eliminar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* ── Event Form Modal ── */}
      <Modal visible={eventModalVisible} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setEventModalVisible(false)}>
        <View style={[styles.modal, { backgroundColor: bg }]}>
          <View style={styles.modalHeader}>
            <Text style={[styles.modalTitle, { color: textColor, fontSize: fontSizes.xl * scaleFactor }]} accessibilityRole="header">
              {editingEvent?.id ? 'Editar Evento' : 'Nuevo Evento'}
            </Text>
            <TouchableOpacity onPress={() => setEventModalVisible(false)} accessibilityRole="button" accessibilityLabel="Cerrar formulario">
              <Text style={{ color: colors.text.secondary, fontSize: fontSizes.xxl }}>✕</Text>
            </TouchableOpacity>
          </View>
          <ScrollView style={styles.modalContent}>
            <Text style={[styles.fieldLabel, { color: colors.text.secondary }]}>Título del evento *</Text>
            <TextInput style={[styles.textField, { color: textColor, backgroundColor: colors.background.input, borderColor: colors.border.default }]}
              value={eventForm.title} onChangeText={t => setEventForm(f => ({ ...f, title: t }))}
              placeholder="Ej: Bad Bunny: World Tour 2025" placeholderTextColor={colors.text.tertiary} />

            <Text style={[styles.fieldLabel, { color: colors.text.secondary }]}>Descripción</Text>
            <TextInput style={[styles.textField, styles.textArea, { color: textColor, backgroundColor: colors.background.input, borderColor: colors.border.default }]}
              value={eventForm.description} onChangeText={t => setEventForm(f => ({ ...f, description: t }))}
              placeholder="Descripción del evento..." placeholderTextColor={colors.text.tertiary} multiline numberOfLines={3} />

            <Text style={[styles.fieldLabel, { color: colors.text.secondary }]}>Artistas (separados por coma)</Text>
            <TextInput style={[styles.textField, { color: textColor, backgroundColor: colors.background.input, borderColor: colors.border.default }]}
              value={eventForm.artistsText} onChangeText={t => setEventForm(f => ({ ...f, artistsText: t }))}
              placeholder="Ej: Bad Bunny, Karol G" placeholderTextColor={colors.text.tertiary} />

            <Text style={[styles.fieldLabel, { color: colors.text.secondary }]}>Fecha (ISO: YYYY-MM-DDTHH:MM)</Text>
            <TextInput style={[styles.textField, { color: textColor, backgroundColor: colors.background.input, borderColor: colors.border.default }]}
              value={eventForm.date} onChangeText={t => setEventForm(f => ({ ...f, date: t }))}
              placeholder="Ej: 2025-08-15T21:00:00" placeholderTextColor={colors.text.tertiary} />

            <Text style={[styles.fieldLabel, { color: colors.text.secondary }]}>Lugar / Recinto</Text>
            <TextInput style={[styles.textField, { color: textColor, backgroundColor: colors.background.input, borderColor: colors.border.default }]}
              value={eventForm.venue} onChangeText={t => setEventForm(f => ({ ...f, venue: t }))}
              placeholder="Ej: Foro Sol" placeholderTextColor={colors.text.tertiary} />

            <Text style={[styles.fieldLabel, { color: colors.text.secondary }]}>Ciudad</Text>
            <TextInput style={[styles.textField, { color: textColor, backgroundColor: colors.background.input, borderColor: colors.border.default }]}
              value={eventForm.city} onChangeText={t => setEventForm(f => ({ ...f, city: t }))}
              placeholder="Ej: Ciudad de México" placeholderTextColor={colors.text.tertiary} />

            <Text style={[styles.fieldLabel, { color: colors.text.secondary }]}>URL de imagen</Text>
            <TextInput style={[styles.textField, { color: textColor, backgroundColor: colors.background.input, borderColor: colors.border.default }]}
              value={eventForm.imageUrl} onChangeText={t => setEventForm(f => ({ ...f, imageUrl: t }))}
              placeholder="https://..." placeholderTextColor={colors.text.tertiary} />

            <Text style={[styles.fieldLabel, { color: colors.text.secondary }]}>Restricción de edad</Text>
            <TextInput style={[styles.textField, { color: textColor, backgroundColor: colors.background.input, borderColor: colors.border.default }]}
              value={eventForm.ageRestriction} onChangeText={t => setEventForm(f => ({ ...f, ageRestriction: t }))}
              placeholder="Ej: 18 (dejar vacío si no aplica)" placeholderTextColor={colors.text.tertiary} keyboardType="numeric" />

            <Text style={[styles.fieldLabel, { color: colors.text.secondary }]}>Géneros musicales *</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginBottom: spacing.md }}>
              {GENRE_OPTIONS.map(g => {
                const selected = eventForm.genres.includes(g.key);
                return (
                  <TouchableOpacity key={g.key} onPress={() => toggleGenre(g.key)}
                    style={[styles.genreChip, {
                      backgroundColor: selected ? colors.primary : colors.background.surface,
                      borderColor: selected ? colors.primary : colors.border.default,
                    }]}
                    accessibilityRole="switch" accessibilityLabel={`${g.label}${selected ? ', seleccionado' : ''}`}
                    accessibilityState={{ checked: selected }}
                  >
                    <Text style={{ fontSize: fontSizes.sm }}>{g.icon}</Text>
                    <Text style={{ color: selected ? colors.white : colors.text.secondary, fontSize: fontSizes.sm * scaleFactor }}>{g.label}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <TouchableOpacity
              onPress={() => setEventForm(f => ({ ...f, isFeatured: !f.isFeatured }))}
              style={[styles.featuredToggle, { backgroundColor: eventForm.isFeatured ? colors.status.success + '22' : colors.background.surface, borderColor: eventForm.isFeatured ? colors.status.success : colors.border.default }]}
              accessibilityRole="switch" accessibilityLabel="Evento destacado" accessibilityState={{ checked: eventForm.isFeatured }}
            >
              <Text style={{ fontSize: fontSizes.base }}>{eventForm.isFeatured ? '🔥' : '📌'}</Text>
              <Text style={{ color: eventForm.isFeatured ? colors.status.success : colors.text.secondary, fontSize: fontSizes.sm * scaleFactor, fontWeight: fontWeights.semibold }}>
                {eventForm.isFeatured ? 'Destacado' : 'Marcar como destacado'}
              </Text>
            </TouchableOpacity>

            {formError ? <Text style={{ color: colors.status.error, textAlign: 'center', marginVertical: spacing.sm }}>{formError}</Text> : null}
            <Button label={editingEvent?.id ? 'Guardar cambios' : 'Crear evento'} onPress={handleSaveEvent} fullWidth size="lg" style={{ marginTop: spacing.lg }} />
            <Button label="Cancelar" onPress={() => setEventModalVisible(false)} variant="ghost" fullWidth style={{ marginTop: spacing.sm }} />
            <View style={{ height: spacing.xxxl }} />
          </ScrollView>
        </View>
      </Modal>

      {/* ── Merchandise Form Modal ── */}
      <Modal visible={merchModalVisible} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setMerchModalVisible(false)}>
        <View style={[styles.modal, { backgroundColor: bg }]}>
          <View style={styles.modalHeader}>
            <Text style={[styles.modalTitle, { color: textColor, fontSize: fontSizes.xl * scaleFactor }]} accessibilityRole="header">
              {editingMerch?.id ? 'Editar Producto' : 'Nuevo Producto'}
            </Text>
            <TouchableOpacity onPress={() => setMerchModalVisible(false)} accessibilityRole="button" accessibilityLabel="Cerrar formulario">
              <Text style={{ color: colors.text.secondary, fontSize: fontSizes.xxl }}>✕</Text>
            </TouchableOpacity>
          </View>
          <ScrollView style={styles.modalContent}>
            <Text style={[styles.fieldLabel, { color: colors.text.secondary }]}>Nombre del producto *</Text>
            <TextInput style={[styles.textField, { color: textColor, backgroundColor: colors.background.input, borderColor: colors.border.default }]}
              value={merchForm.name} onChangeText={t => setMerchForm(f => ({ ...f, name: t }))}
              placeholder="Ej: Camiseta Bad Bunny Tour" placeholderTextColor={colors.text.tertiary} />

            <Text style={[styles.fieldLabel, { color: colors.text.secondary }]}>Descripción</Text>
            <TextInput style={[styles.textField, styles.textArea, { color: textColor, backgroundColor: colors.background.input, borderColor: colors.border.default }]}
              value={merchForm.description} onChangeText={t => setMerchForm(f => ({ ...f, description: t }))}
              placeholder="Descripción del producto..." placeholderTextColor={colors.text.tertiary} multiline numberOfLines={3} />

            <Text style={[styles.fieldLabel, { color: colors.text.secondary }]}>Precio *</Text>
            <TextInput style={[styles.textField, { color: textColor, backgroundColor: colors.background.input, borderColor: colors.border.default }]}
              value={merchForm.price} onChangeText={t => setMerchForm(f => ({ ...f, price: t }))}
              placeholder="Ej: 650" placeholderTextColor={colors.text.tertiary} keyboardType="numeric" />

            <Text style={[styles.fieldLabel, { color: colors.text.secondary }]}>Stock (cantidad)</Text>
            <TextInput style={[styles.textField, { color: textColor, backgroundColor: colors.background.input, borderColor: colors.border.default }]}
              value={merchForm.stock} onChangeText={t => setMerchForm(f => ({ ...f, stock: t }))}
              placeholder="Ej: 200" placeholderTextColor={colors.text.tertiary} keyboardType="numeric" />

            <Text style={[styles.fieldLabel, { color: colors.text.secondary }]}>Tallas (separadas por coma, opcional)</Text>
            <TextInput style={[styles.textField, { color: textColor, backgroundColor: colors.background.input, borderColor: colors.border.default }]}
              value={merchForm.sizes} onChangeText={t => setMerchForm(f => ({ ...f, sizes: t }))}
              placeholder="Ej: XS, S, M, L, XL" placeholderTextColor={colors.text.tertiary} />

            <Text style={[styles.fieldLabel, { color: colors.text.secondary }]}>URL de imagen</Text>
            <TextInput style={[styles.textField, { color: textColor, backgroundColor: colors.background.input, borderColor: colors.border.default }]}
              value={merchForm.imageUrl} onChangeText={t => setMerchForm(f => ({ ...f, imageUrl: t }))}
              placeholder="https://..." placeholderTextColor={colors.text.tertiary} />

            <Text style={[styles.fieldLabel, { color: colors.text.secondary }]}>Categoría</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginBottom: spacing.md }}>
              {CATEGORY_OPTIONS.map(cat => {
                const selected = merchForm.category === cat.key;
                return (
                  <TouchableOpacity key={cat.key} onPress={() => setMerchForm(f => ({ ...f, category: cat.key }))}
                    style={[styles.genreChip, {
                      backgroundColor: selected ? colors.accent : colors.background.surface,
                      borderColor: selected ? colors.accent : colors.border.default,
                    }]}
                    accessibilityRole="radio" accessibilityLabel={cat.label} accessibilityState={{ checked: selected }}
                  >
                    <Text style={{ fontSize: fontSizes.sm }}>{cat.icon}</Text>
                    <Text style={{ color: selected ? colors.white : colors.text.secondary, fontSize: fontSizes.sm * scaleFactor }}>{cat.label}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <Text style={[styles.fieldLabel, { color: colors.text.secondary }]}>Evento asociado</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginBottom: spacing.md }}>
              <TouchableOpacity onPress={() => setMerchForm(f => ({ ...f, eventId: '' }))}
                style={[styles.genreChip, {
                  backgroundColor: !merchForm.eventId ? colors.primary : colors.background.surface,
                  borderColor: !merchForm.eventId ? colors.primary : colors.border.default,
                }]}
                accessibilityRole="radio" accessibilityLabel="Sin evento específico" accessibilityState={{ checked: !merchForm.eventId }}
              >
                <Text style={{ color: !merchForm.eventId ? colors.white : colors.text.secondary, fontSize: fontSizes.sm * scaleFactor }}>📦 General</Text>
              </TouchableOpacity>
              {events.filter(e => e.isActive).map(ev => {
                const selected = merchForm.eventId === ev.id;
                return (
                  <TouchableOpacity key={ev.id} onPress={() => setMerchForm(f => ({ ...f, eventId: ev.id }))}
                    style={[styles.genreChip, {
                      backgroundColor: selected ? colors.primary : colors.background.surface,
                      borderColor: selected ? colors.primary : colors.border.default,
                    }]}
                    accessibilityRole="radio" accessibilityLabel={ev.title} accessibilityState={{ checked: selected }}
                  >
                    <Text style={{ color: selected ? colors.white : colors.text.secondary, fontSize: fontSizes.sm * scaleFactor, maxWidth: 120 }} numberOfLines={1}>
                      🎵 {ev.title}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            {formError ? <Text style={{ color: colors.status.error, textAlign: 'center', marginVertical: spacing.sm }}>{formError}</Text> : null}
            <Button label={editingMerch?.id ? 'Guardar cambios' : 'Crear producto'} onPress={handleSaveMerch} fullWidth size="lg" style={{ marginTop: spacing.lg }} />
            <Button label="Cancelar" onPress={() => setMerchModalVisible(false)} variant="ghost" fullWidth style={{ marginTop: spacing.sm }} />
            <View style={{ height: spacing.xxxl }} />
          </ScrollView>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  tabs: { flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: colors.border.default },
  tab: { flex: 1, alignItems: 'center', paddingVertical: spacing.md, gap: 2 },
  tabLabel: { fontWeight: fontWeights.medium as any },
  content: { padding: spacing.base, gap: spacing.md, paddingBottom: spacing.xxxl },
  card: { borderRadius: borderRadius.lg, padding: spacing.base, gap: spacing.md, borderWidth: 1, borderColor: colors.border.default },
  defaultCard: { backgroundColor: colors.background.surface },
  highContrastCard: { backgroundColor: colors.highContrast.card },
  cardHeader: { flexDirection: 'row', gap: spacing.md, alignItems: 'flex-start' },
  cardActions: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  actionBtn: { borderRadius: borderRadius.full, paddingHorizontal: spacing.md, paddingVertical: spacing.xs },
  userAvatar: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  ticketRow: { flexDirection: 'row', gap: spacing.sm },
  ticketStat: { flex: 1, borderRadius: borderRadius.md, padding: spacing.sm, gap: 2, alignItems: 'center' },
  modal: { flex: 1 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: spacing.base, borderBottomWidth: 1, borderBottomColor: colors.border.default },
  modalTitle: { fontWeight: fontWeights.bold as any },
  modalContent: { padding: spacing.base },
  fieldLabel: { fontSize: fontSizes.sm, fontWeight: fontWeights.medium as any, marginBottom: spacing.xs, marginTop: spacing.md },
  textField: { borderRadius: borderRadius.md, borderWidth: 1.5, padding: spacing.md, fontSize: fontSizes.base },
  textArea: { height: 90, textAlignVertical: 'top' },
  genreChip: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    paddingHorizontal: spacing.md, paddingVertical: spacing.sm,
    borderRadius: 20, borderWidth: 1.5,
  },
  featuredToggle: {
    flexDirection: 'row', alignItems: 'center', gap: spacing.sm,
    padding: spacing.md, borderRadius: borderRadius.md, borderWidth: 1.5, marginBottom: spacing.md,
  },
});

const deleteModalStyles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.75)', alignItems: 'center', justifyContent: 'center', padding: 24 },
  box: { backgroundColor: colors.background.elevated, borderRadius: 16, padding: 24, width: '100%', maxWidth: 380, gap: 12, borderWidth: 1, borderColor: colors.border.default },
  btn: { flex: 1, borderRadius: 12, paddingVertical: 14, alignItems: 'center' },
});
