// src/components/tickets/SeatMap.tsx
import React, { useContext } from 'react';
import {
  View, Text, TouchableOpacity, ScrollView, StyleSheet,
} from 'react-native';
import { AccessibilityContext } from '../../context/AccessibilityContext';
import { colors } from '../../theme/colors';
import { borderRadius, spacing } from '../../theme/spacing';
import { fontSizes, fontWeights } from '../../theme/typography';
import { Seat } from '../../types/ticket.types';

interface SeatMapProps {
  seats: Seat[];
  selectedSeats: string[];
  onSeatPress: (seat: Seat) => void;
  maxSelectable?: number;
}

export const SeatMap: React.FC<SeatMapProps> = ({
  seats, selectedSeats, onSeatPress, maxSelectable = 4,
}) => {
  const { highContrast, scaleFactor } = useContext(AccessibilityContext);

  // Agrupar por fila
  const rows: Record<string, Seat[]> = {};
  seats.forEach(seat => {
    if (!rows[seat.row]) rows[seat.row] = [];
    rows[seat.row].push(seat);
  });
  const sortedRows = Object.keys(rows).sort();

  const getSeatColor = (seat: Seat) => {
    if (selectedSeats.includes(seat.id)) return highContrast ? colors.highContrast.primary : colors.seat.selected;
    if (seat.status === 'occupied') return highContrast ? '#333' : colors.seat.occupied;
    if (seat.status === 'available') return highContrast ? colors.highContrast.success : colors.seat.available;
    return colors.seat.occupied;
  };

  const getSeatIcon = (seat: Seat) => {
    if (selectedSeats.includes(seat.id)) return '★';
    if (seat.status === 'occupied') return '×';
    return '○';
  };

  const canSelect = (seat: Seat) =>
    seat.status === 'available' &&
    (selectedSeats.includes(seat.id) || selectedSeats.length < maxSelectable);

  return (
    <View style={styles.container}>
      {/* Escenario */}
      <View style={styles.stage} accessibilityRole="image" accessibilityLabel="Escenario">
        <Text style={styles.stageText}>🎤 ESCENARIO</Text>
      </View>

      {/* Leyenda */}
      <View style={styles.legend}>
        {[
          { color: colors.seat.available, label: 'Disponible' },
          { color: colors.seat.selected, label: 'Seleccionado' },
          { color: colors.seat.occupied, label: 'Ocupado' },
        ].map(item => (
          <View key={item.label} style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: item.color }]} />
            <Text style={[styles.legendLabel, { fontSize: fontSizes.xs * scaleFactor }]}>{item.label}</Text>
          </View>
        ))}
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <ScrollView showsVerticalScrollIndicator={false}>
          <View style={styles.map}>
            {sortedRows.map(rowKey => (
              <View key={rowKey} style={styles.row}>
                <Text style={[styles.rowLabel, { fontSize: fontSizes.xs * scaleFactor }]}>{rowKey}</Text>
                {rows[rowKey].sort((a, b) => a.number - b.number).map(seat => {
                  const selected = selectedSeats.includes(seat.id);
                  const occupied = seat.status === 'occupied';
                  const seatColor = getSeatColor(seat);

                  return (
                    <TouchableOpacity
                      key={seat.id}
                      onPress={() => canSelect(seat) && onSeatPress(seat)}
                      disabled={occupied || (!selected && selectedSeats.length >= maxSelectable)}
                      style={[
                        styles.seat,
                        { backgroundColor: seatColor },
                        selected && styles.seatSelected,
                      ]}
                      accessibilityRole="button"
                      accessibilityLabel={`Asiento ${seat.row}-${seat.number}, ${seat.status === 'occupied' ? 'ocupado' : selected ? 'seleccionado' : 'disponible'}`}
                      accessibilityState={{ selected, disabled: occupied }}
                      activeOpacity={occupied ? 1 : 0.7}
                    >
                      <Text style={[styles.seatText, { fontSize: fontSizes.xs * scaleFactor }]}>
                        {getSeatIcon(seat)}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            ))}
          </View>
        </ScrollView>
      </ScrollView>

      <Text style={[styles.counter, { fontSize: fontSizes.sm * scaleFactor }]}
        accessibilityLiveRegion="polite"
      >
        {selectedSeats.length} / {maxSelectable} asientos seleccionados
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { marginTop: spacing.md },
  stage: {
    backgroundColor: colors.secondary,
    marginHorizontal: spacing.xl,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.sm,
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  stageText: { color: colors.text.secondary, fontSize: fontSizes.sm, fontWeight: fontWeights.semibold },
  legend: {
    flexDirection: 'row', justifyContent: 'center', gap: spacing.lg,
    marginBottom: spacing.md,
  },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  legendDot: { width: 12, height: 12, borderRadius: 6 },
  legendLabel: { color: colors.text.secondary },
  map: { paddingHorizontal: spacing.base },
  row: { flexDirection: 'row', alignItems: 'center', marginBottom: 6 },
  rowLabel: {
    color: colors.text.secondary, width: 28,
    textAlign: 'right', marginRight: 6, fontWeight: fontWeights.medium,
  },
  seat: {
    width: 28, height: 28, borderRadius: borderRadius.xs,
    marginHorizontal: 2, alignItems: 'center', justifyContent: 'center',
  },
  seatSelected: { borderWidth: 2, borderColor: colors.white },
  seatText: { color: colors.white, fontWeight: fontWeights.bold },
  counter: {
    textAlign: 'center', marginTop: spacing.md,
    color: colors.text.secondary, fontWeight: fontWeights.medium,
  },
});
