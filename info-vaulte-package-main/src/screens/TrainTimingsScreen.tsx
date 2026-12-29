import React, { useEffect, useMemo, useState } from 'react';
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
  Clock,
  ExternalLink,
  Info,
  Search,
  TrainFront,
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { fetchTrains, TrainScheduleDTO } from '../api/categoryProfileApi';
import { TRAIN_TIMETABLES } from '../data/governmentData';
import { COLORS, RADIUS, SHADOWS, SPACING } from '../theme/theme';

interface TrainTimingsScreenProps {
  initialTitle?: string;
  onBack: () => void;
}

export const TrainTimingsScreen: React.FC<TrainTimingsScreenProps> = ({
  initialTitle = 'Train Timings & Enquiries',
  onBack,
}) => {
  const insets = useSafeAreaInsets();
  const [fromInput, setFromInput] = useState('');
  const [toInput, setToInput] = useState('');
  const [travelDate, setTravelDate] = useState('');
  const [appliedFrom, setAppliedFrom] = useState('');
  const [appliedTo, setAppliedTo] = useState('');
  const [districtFilter, setDistrictFilter] = useState('');
  const [dayFilter, setDayFilter] = useState('');
  const [dbTrains, setDbTrains] = useState<TrainScheduleDTO[]>([]);

  useEffect(() => {
    let active = true;
    fetchTrains({
      district: districtFilter.trim() || undefined,
      station: appliedFrom.trim() || undefined,
      destination: appliedTo.trim() || undefined,
      day: dayFilter.trim() || undefined,
    })
      .then((res) => {
        if (active) setDbTrains(res.trains || []);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [districtFilter, appliedFrom, appliedTo, dayFilter]);

  const results = useMemo(() => {
    const f = appliedFrom.trim().toLowerCase();
    const t = appliedTo.trim().toLowerCase();

    return TRAIN_TIMETABLES.filter((tr) => {
      if (f && !tr.fromStation.toLowerCase().includes(f)) return false;
      if (t && !tr.toStation.toLowerCase().includes(t)) return false;
      return true;
    });
  }, [appliedFrom, appliedTo]);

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
            Below are scheduled Indian Railways timings. For live running
            status or PNR, use the official NTES / IRCTC links on each card.
          </Text>
        </View>

        <View style={styles.searchCard}>
          <TextInput
            value={fromInput}
            onChangeText={setFromInput}
            placeholder="From Station (e.g., Chennai, Coimbatore)"
            placeholderTextColor={COLORS.textMuted}
            style={styles.input}
          />
          <TextInput
            value={toInput}
            onChangeText={setToInput}
            placeholder="To Station (e.g., Coimbatore, Madurai)"
            placeholderTextColor={COLORS.textMuted}
            style={styles.input}
          />
          <TextInput
            value={travelDate}
            onChangeText={setTravelDate}
            placeholder="Travel Date (e.g., 2026-12-05)"
            placeholderTextColor={COLORS.textMuted}
            style={styles.input}
          />
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <TextInput
              value={districtFilter}
              onChangeText={setDistrictFilter}
              placeholder="District (e.g., Coimbatore)"
              placeholderTextColor={COLORS.textMuted}
              style={[styles.input, { flex: 1 }]}
            />
            <TextInput
              value={dayFilter}
              onChangeText={setDayFilter}
              placeholder="Day (e.g., Daily, Mon)"
              placeholderTextColor={COLORS.textMuted}
              style={[styles.input, { flex: 1 }]}
            />
          </View>

          <TouchableOpacity
            onPress={() => {
              setAppliedFrom(fromInput);
              setAppliedTo(toInput);
            }}
            style={styles.searchBtn}
          >
            <Search size={16} color={COLORS.textInverse} />
            <Text style={styles.searchBtnText}>Search Train Timings</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.list}>
          {dbTrains.map((tr) => (
            <View key={`db-${tr.id}`} style={styles.card}>
              <View style={styles.cardTop}>
                <View style={styles.numBadge}>
                  <TrainFront size={13} color={COLORS.primary} />
                  <Text style={styles.numText}>
                    {tr.trainNumber} • {tr.trainName}
                  </Text>
                </View>
                <Text
                  style={{
                    fontSize: 10,
                    fontWeight: '800',
                    paddingHorizontal: 8,
                    paddingVertical: 3,
                    borderRadius: 99,
                    backgroundColor:
                      tr.verificationStatus === 'VERIFIED'
                        ? '#DCFCE7'
                        : '#FEF3C7',
                    color:
                      tr.verificationStatus === 'VERIFIED'
                        ? '#166534'
                        : '#92400E',
                  }}
                >
                  {tr.verificationStatus}
                </Text>
              </View>
              <Text
                style={{
                  fontSize: 13.5,
                  fontWeight: '700',
                  color: COLORS.primary,
                }}
              >
                {tr.startingStation} ({tr.departureTime}) →{' '}
                {tr.destinationStation} ({tr.arrivalTime})
              </Text>
              <Text style={{ fontSize: 12, color: COLORS.textSecondary }}>
                District: {tr.district} • {tr.trainType} •{' '}
                {tr.operatingDays.join(', ')}
                {tr.platformNumber ? ` • PF ${tr.platformNumber}` : ''}
              </Text>
              {tr.stations?.length ? (
                <Text style={{ fontSize: 12, color: COLORS.textMuted }}>
                  Stops:{' '}
                  {tr.stations
                    .map(
                      (s) =>
                        `${s.stationName}${
                          s.departureTime ? ` (${s.departureTime})` : ''
                        }`
                    )
                    .join(' → ')}
                </Text>
              ) : null}
              <Text style={{ fontSize: 11, color: COLORS.textMuted }}>
                Last Updated: {tr.lastUpdatedAt.slice(0, 10)}
                {tr.contributorName ? ` • By ${tr.contributorName}` : ''}
              </Text>
            </View>
          ))}
          {results.length > 0 ? (
            results.map((train) => (
              <View key={train.id} style={styles.card}>
                <View style={styles.cardTop}>
                  <View style={styles.numBadge}>
                    <TrainFront size={13} color={COLORS.primary} />
                    <Text style={styles.numText}>{train.trainNumber}</Text>
                  </View>
                  <Text style={styles.durationText}>{train.duration}</Text>
                </View>

                <Text style={styles.trainName}>{train.trainName}</Text>
                <Text style={styles.stations}>
                  {train.fromStation} → {train.toStation}
                </Text>

                <View style={styles.timeRow}>
                  <Clock size={14} color={COLORS.primary} />
                  <Text style={styles.timeText}>
                    Dep: {train.departure} • Arr: {train.arrival} (Scheduled)
                  </Text>
                </View>

                <View style={styles.actionsRow}>
                  <TouchableOpacity
                    onPress={() =>
                      Linking.openURL(train.liveStatusUrl).catch(() => {})
                    }
                    style={styles.outlineBtn}
                  >
                    <ExternalLink size={13} color={COLORS.textPrimary} />
                    <Text style={styles.outlineText}>Live Status (NTES)</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    onPress={() =>
                      Linking.openURL(train.officialBookingUrl).catch(() => {})
                    }
                    style={styles.bookBtn}
                  >
                    <ExternalLink size={13} color={COLORS.textInverse} />
                    <Text style={styles.bookText}>IRCTC Booking</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))
          ) : (
            <View style={styles.emptyBox}>
              <Text style={styles.emptyText}>
                No scheduled trains found for those stations.
              </Text>
              <TouchableOpacity
                onPress={() => {
                  setFromInput('');
                  setToInput('');
                  setAppliedFrom('');
                  setAppliedTo('');
                }}
                style={styles.resetBtn}
              >
                <Text style={styles.resetText}>Show All Trains</Text>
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
  numBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: COLORS.primaryLight,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: RADIUS.sm,
  },
  numText: {
    fontSize: 11.5,
    fontWeight: '800',
    color: COLORS.primary,
  },
  durationText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: COLORS.textMuted,
  },
  trainName: {
    fontSize: 15.5,
    fontWeight: '800',
    color: COLORS.textPrimary,
    marginTop: 2,
  },
  stations: {
    fontSize: 13,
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
  },
  actionsRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: COLORS.borderLight,
  },
  outlineBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingVertical: 8,
    borderRadius: RADIUS.pill,
  },
  outlineText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  bookBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    backgroundColor: COLORS.primary,
    paddingVertical: 8,
    borderRadius: RADIUS.pill,
  },
  bookText: {
    color: COLORS.textInverse,
    fontSize: 11.5,
    fontWeight: '800',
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
