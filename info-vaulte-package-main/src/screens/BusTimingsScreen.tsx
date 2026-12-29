import React, { useMemo, useState } from 'react';
import {
  Linking,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  ArrowLeft,
  Bus,
  Clock,
  ExternalLink,
  Info,
  MapPin,
  Search,
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BUS_TIMETABLES, BusTimetableRecord } from '../data/governmentData';
import { COLORS, RADIUS, SHADOWS, SPACING } from '../theme/theme';

interface BusTimingsScreenProps {
  initialTitle?: string;
  onBack: () => void;
}

const BUS_FILTERS: ('All' | BusTimetableRecord['busType'])[] = [
  'All',
  'Government Bus',
  'Express Bus',
  'Ordinary Bus',
  'AC Bus',
];

export const BusTimingsScreen: React.FC<BusTimingsScreenProps> = ({
  initialTitle = 'TNSTC & SETC Bus Timings',
  onBack,
}) => {
  const insets = useSafeAreaInsets();
  const [fromInput, setFromInput] = useState('');
  const [toInput, setToInput] = useState('');
  const [travelDate, setTravelDate] = useState('');
  const [appliedFrom, setAppliedFrom] = useState('');
  const [appliedTo, setAppliedTo] = useState('');
  const [busFilter, setBusFilter] = useState<
    'All' | BusTimetableRecord['busType']
  >('All');

  const results = useMemo(() => {
    const f = appliedFrom.trim().toLowerCase();
    const t = appliedTo.trim().toLowerCase();

    return BUS_TIMETABLES.filter((bus) => {
      if (busFilter !== 'All' && bus.busType !== busFilter) return false;
      if (
        f &&
        !bus.from.toLowerCase().includes(f) &&
        !bus.route.toLowerCase().includes(f)
      ) {
        return false;
      }
      if (
        t &&
        !bus.to.toLowerCase().includes(t) &&
        !bus.route.toLowerCase().includes(t)
      ) {
        return false;
      }
      return true;
    });
  }, [appliedFrom, appliedTo, busFilter]);

  return (
    <View style={styles.screen}>
      <View style={[styles.header, { paddingTop: Math.max(insets.top, 12) }]}>
        <TouchableOpacity onPress={onBack} style={styles.backBtn}>
          <ArrowLeft size={20} color={COLORS.textInverse} />
        </TouchableOpacity>
        <Text style={styles.headerTitle} numberOfLines={1}>
          {initialTitle}
        </Text>
        <View style={{ width: 36 }} />
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.noticeBanner}>
          <Info size={16} color={COLORS.primary} />
          <Text style={styles.noticeText}>
            Timings below are based on the latest published TNSTC/SETC timetable
            (not live GPS tracking).
          </Text>
        </View>

        <View style={styles.searchCard}>
          <TextInput
            value={fromInput}
            onChangeText={setFromInput}
            placeholder="From Location (e.g., Coimbatore, Chennai)"
            placeholderTextColor={COLORS.textMuted}
            style={styles.input}
          />
          <TextInput
            value={toInput}
            onChangeText={setToInput}
            placeholder="To Location (e.g., Madurai, Chennai)"
            placeholderTextColor={COLORS.textMuted}
            style={styles.input}
          />
          <TextInput
            value={travelDate}
            onChangeText={setTravelDate}
            placeholder="Travel Date (Optional, e.g., 2026-12-05)"
            placeholderTextColor={COLORS.textMuted}
            style={styles.input}
          />

          <TouchableOpacity
            onPress={() => {
              setAppliedFrom(fromInput);
              setAppliedTo(toInput);
            }}
            style={styles.searchBtn}
          >
            <Search size={16} color={COLORS.textInverse} />
            <Text style={styles.searchBtnText}>Search Bus Timings</Text>
          </TouchableOpacity>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterRow}
        >
          {BUS_FILTERS.map((f) => {
            const active = busFilter === f;
            return (
              <TouchableOpacity
                key={f}
                onPress={() => setBusFilter(f)}
                style={[styles.chip, active && styles.chipActive]}
              >
                <Text style={[styles.chipText, active && styles.chipTextActive]}>
                  {f}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        <View style={styles.list}>
          {results.length > 0 ? (
            results.map((bus) => (
              <View key={bus.id} style={styles.card}>
                <View style={styles.cardTop}>
                  <View style={styles.typeBadge}>
                    <Bus size={13} color={COLORS.primary} />
                    <Text style={styles.typeText}>{bus.busType}</Text>
                  </View>
                  <Text style={styles.updatedText}>
                    Updated {bus.lastUpdated}
                  </Text>
                </View>

                <Text style={styles.serviceName}>{bus.serviceName}</Text>
                <Text style={styles.routeTitle}>
                  {bus.from} → {bus.to}
                </Text>

                <View style={styles.timeRow}>
                  <Clock size={14} color={COLORS.primary} />
                  <Text style={styles.timeText}>
                    Dep: {bus.departureTime}
                    {bus.arrivalTime ? ` • Arr: ${bus.arrivalTime}` : ''}
                  </Text>
                </View>

                <Text style={styles.routeDetail}>{bus.route}</Text>

                <View style={styles.standRow}>
                  <MapPin size={13} color={COLORS.primary} />
                  <Text style={styles.standText}>{bus.busStand}</Text>
                </View>

                {bus.fare && (
                  <Text style={styles.fareText}>Fare: {bus.fare}</Text>
                )}

                <View style={styles.cardFooter}>
                  <Text style={styles.sourceText}>{bus.officialSource}</Text>
                  <TouchableOpacity
                    onPress={() =>
                      Linking.openURL('https://www.tnstc.in').catch(() => {})
                    }
                    style={styles.bookBtn}
                  >
                    <ExternalLink size={12} color={COLORS.textInverse} />
                    <Text style={styles.bookBtnText}>tnstc.in</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))
          ) : (
            <View style={styles.emptyBox}>
              <Text style={styles.emptyText}>
                No published bus timetables match your search.
              </Text>
              <TouchableOpacity
                onPress={() => {
                  setFromInput('');
                  setToInput('');
                  setAppliedFrom('');
                  setAppliedTo('');
                  setBusFilter('All');
                }}
                style={styles.resetBtn}
              >
                <Text style={styles.resetText}>Show All Published Buses</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    backgroundColor: COLORS.secondary,
    paddingHorizontal: SPACING.lg,
    paddingBottom: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#1F2937',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    flex: 1,
    color: COLORS.textInverse,
    fontSize: 17,
    fontWeight: '800',
  },
  scrollContent: {
    padding: SPACING.lg,
    gap: 12,
    paddingBottom: 36,
  },
  noticeBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.primaryLight,
    borderWidth: 1,
    borderColor: '#FDBA74',
    padding: 10,
    borderRadius: RADIUS.md,
  },
  noticeText: {
    flex: 1,
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  searchCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 10,
    ...SHADOWS.subtle,
  },
  input: {
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 13.5,
    color: COLORS.textPrimary,
  },
  searchBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    backgroundColor: COLORS.primary,
    paddingVertical: 12,
    borderRadius: RADIUS.pill,
  },
  searchBtnText: {
    color: COLORS.textInverse,
    fontSize: 14,
    fontWeight: '800',
  },
  filterRow: {
    gap: 8,
  },
  chip: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: RADIUS.pill,
  },
  chipActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  chipText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  chipTextActive: {
    color: COLORS.textInverse,
  },
  list: {
    gap: 10,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 5,
    ...SHADOWS.subtle,
  },
  cardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  typeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: COLORS.primaryLight,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: RADIUS.sm,
  },
  typeText: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.primary,
  },
  updatedText: {
    fontSize: 11,
    color: COLORS.textMuted,
  },
  serviceName: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.textPrimary,
    marginTop: 2,
  },
  routeTitle: {
    fontSize: 13.5,
    fontWeight: '700',
    color: COLORS.primary,
  },
  timeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 2,
  },
  timeText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: COLORS.textPrimary,
    flex: 1,
  },
  routeDetail: {
    fontSize: 12,
    color: COLORS.textSecondary,
    lineHeight: 17,
  },
  standRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 2,
  },
  standText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textMuted,
  },
  fareText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 6,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: COLORS.borderLight,
  },
  sourceText: {
    fontSize: 11,
    color: COLORS.textMuted,
    flex: 1,
  },
  bookBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.secondary,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: RADIUS.pill,
  },
  bookBtnText: {
    color: COLORS.textInverse,
    fontSize: 11.5,
    fontWeight: '700',
  },
  emptyBox: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    gap: 10,
  },
  emptyText: {
    fontSize: 13.5,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
  resetBtn: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: RADIUS.pill,
  },
  resetText: {
    color: COLORS.textInverse,
    fontSize: 12,
    fontWeight: '700',
  },
});
