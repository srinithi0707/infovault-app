import React, { useState } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { ArrowLeft, Plus, Send, TrainFront, Trash2 } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { createTrainSchedule, WEEK_DAYS } from '../api/categoryProfileApi';
import { useAuth } from '../context/AuthContext';
import { COLORS, RADIUS, SHADOWS, SPACING } from '../theme/theme';

interface TrainScheduleCreateScreenProps {
  onBack: () => void;
  onSaved: () => void;
}

export const TrainScheduleCreateScreen: React.FC<
  TrainScheduleCreateScreenProps
> = ({ onBack, onSaved }) => {
  const insets = useSafeAreaInsets();
  const { customerToken } = useAuth();
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [trainName, setTrainName] = useState('');
  const [trainNumber, setTrainNumber] = useState('');
  const [trainType, setTrainType] = useState('Local / Passenger');
  const [district, setDistrict] = useState('Coimbatore');
  const [startingStation, setStartingStation] = useState('');
  const [destinationStation, setDestinationStation] = useState('');
  const [departureTime, setDepartureTime] = useState('');
  const [arrivalTime, setArrivalTime] = useState('');
  const [operatingDays, setOperatingDays] = useState<string[]>(['Daily']);
  const [platformNumber, setPlatformNumber] = useState('');
  const [schedulePdfUrl, setSchedulePdfUrl] = useState('');
  const [officialSourceUrl, setOfficialSourceUrl] = useState('');
  const [stations, setStations] = useState<
    { stationName: string; arrivalTime: string; departureTime: string }[]
  >([{ stationName: '', arrivalTime: '', departureTime: '' }]);

  const toggleDay = (day: string) => {
    setOperatingDays((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]
    );
  };

  const handleSave = async () => {
    setErrorMsg(null);
    if (!customerToken) {
      setErrorMsg('Please sign in to contribute train schedules.');
      return;
    }
    if (
      !trainName.trim() ||
      !trainNumber.trim() ||
      !district.trim() ||
      !startingStation.trim() ||
      !destinationStation.trim()
    ) {
      setErrorMsg(
        'Train Name, Train Number, District, Starting Station, and Destination Station are required.'
      );
      return;
    }
    setSaving(true);
    try {
      await createTrainSchedule(
        {
          trainName: trainName.trim(),
          trainNumber: trainNumber.trim(),
          trainType: trainType.trim(),
          district: district.trim(),
          startingStation: startingStation.trim(),
          destinationStation: destinationStation.trim(),
          departureTime: departureTime.trim(),
          arrivalTime: arrivalTime.trim(),
          operatingDays: operatingDays.length ? operatingDays : ['Daily'],
          platformNumber: platformNumber.trim() || null,
          schedulePdfUrl: schedulePdfUrl.trim() || null,
          officialSourceUrl: officialSourceUrl.trim() || null,
          stations: stations.filter((s) => s.stationName.trim().length > 0),
        },
        customerToken
      );
      onSaved();
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Unable to save train schedule.'
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} style={styles.backBtn}>
          <ArrowLeft size={20} color={COLORS.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Add Local Train Schedule</Text>
        <View style={styles.spacer} />
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.body,
          { paddingBottom: insets.bottom + 36 },
        ]}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.noticeBox}>
          <TrainFront size={16} color={COLORS.primary} />
          <Text style={styles.noticeText}>
            District contributor permission is verified on the backend. New
            schedules enter Pending Verification until admin approval.
          </Text>
        </View>

        {errorMsg ? (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>{errorMsg}</Text>
          </View>
        ) : null}

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>1. Train Information</Text>
          <View style={styles.row}>
            <View style={{ flex: 1 }}>
              <Text style={styles.label}>Train Number *</Text>
              <TextInput
                style={styles.input}
                value={trainNumber}
                onChangeText={setTrainNumber}
                placeholder="06802"
                placeholderTextColor={COLORS.textMuted}
              />
            </View>
            <View style={{ flex: 1.5 }}>
              <Text style={styles.label}>Train Name *</Text>
              <TextInput
                style={styles.input}
                value={trainName}
                onChangeText={setTrainName}
                placeholder="Coimbatore - Mettupalayam MEMU"
                placeholderTextColor={COLORS.textMuted}
              />
            </View>
          </View>

          <View style={styles.row}>
            <View style={{ flex: 1 }}>
              <Text style={styles.label}>Train Type</Text>
              <TextInput
                style={styles.input}
                value={trainType}
                onChangeText={setTrainType}
                placeholder="MEMU / Passenger / Express"
                placeholderTextColor={COLORS.textMuted}
              />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.label}>Assigned District *</Text>
              <TextInput
                style={styles.input}
                value={district}
                onChangeText={setDistrict}
                placeholder="Coimbatore"
                placeholderTextColor={COLORS.textMuted}
              />
            </View>
          </View>

          <View style={styles.row}>
            <View style={{ flex: 1 }}>
              <Text style={styles.label}>Starting Station *</Text>
              <TextInput
                style={styles.input}
                value={startingStation}
                onChangeText={setStartingStation}
                placeholder="Coimbatore Jn"
                placeholderTextColor={COLORS.textMuted}
              />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.label}>Destination Station *</Text>
              <TextInput
                style={styles.input}
                value={destinationStation}
                onChangeText={setDestinationStation}
                placeholder="Mettupalayam"
                placeholderTextColor={COLORS.textMuted}
              />
            </View>
          </View>

          <View style={styles.row}>
            <View style={{ flex: 1 }}>
              <Text style={styles.label}>Departure Time</Text>
              <TextInput
                style={styles.input}
                value={departureTime}
                onChangeText={setDepartureTime}
                placeholder="07:20 AM"
                placeholderTextColor={COLORS.textMuted}
              />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.label}>Arrival Time</Text>
              <TextInput
                style={styles.input}
                value={arrivalTime}
                onChangeText={setArrivalTime}
                placeholder="08:05 AM"
                placeholderTextColor={COLORS.textMuted}
              />
            </View>
          </View>

          <Text style={styles.label}>Operating Days</Text>
          <View style={styles.daysWrap}>
            {WEEK_DAYS.map((day) => {
              const active = operatingDays.includes(day);
              return (
                <TouchableOpacity
                  key={day}
                  style={[styles.dayPill, active && styles.chipActive]}
                  onPress={() => toggleDay(day)}
                >
                  <Text
                    style={[styles.chipText, active && styles.chipTextActive]}
                  >
                    {day}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <Text style={styles.label}>Platform Number (Optional)</Text>
          <TextInput
            style={styles.input}
            value={platformNumber}
            onChangeText={setPlatformNumber}
            placeholder="Platform 3"
            placeholderTextColor={COLORS.textMuted}
          />
          <Text style={styles.label}>Official Source URL</Text>
          <TextInput
            style={styles.input}
            value={officialSourceUrl}
            onChangeText={setOfficialSourceUrl}
            placeholder="https://enquiry.indianrail.gov.in"
            placeholderTextColor={COLORS.textMuted}
            autoCapitalize="none"
          />
          <Text style={styles.label}>Schedule PDF URL (Optional)</Text>
          <TextInput
            style={styles.input}
            value={schedulePdfUrl}
            onChangeText={setSchedulePdfUrl}
            placeholder="https://..."
            placeholderTextColor={COLORS.textMuted}
            autoCapitalize="none"
          />
        </View>

        <View style={styles.card}>
          <View style={styles.stationHeader}>
            <Text style={styles.sectionTitle}>2. Intermediate Stations</Text>
            <TouchableOpacity
              style={styles.addStationBtn}
              onPress={() =>
                setStations((prev) => [
                  ...prev,
                  { stationName: '', arrivalTime: '', departureTime: '' },
                ])
              }
            >
              <Plus size={14} color={COLORS.primary} />
              <Text style={styles.addStationText}>Add Stop</Text>
            </TouchableOpacity>
          </View>

          {stations.map((st, idx) => (
            <View key={idx} style={styles.stationRow}>
              <TextInput
                style={[styles.input, { flex: 1.5 }]}
                value={st.stationName}
                onChangeText={(txt) =>
                  setStations((prev) =>
                    prev.map((item, i) =>
                      i === idx ? { ...item, stationName: txt } : item
                    )
                  )
                }
                placeholder={`Stop ${idx + 1} (e.g. Perianaikanpalayam)`}
                placeholderTextColor={COLORS.textMuted}
              />
              <TextInput
                style={[styles.input, { flex: 1 }]}
                value={st.departureTime}
                onChangeText={(txt) =>
                  setStations((prev) =>
                    prev.map((item, i) =>
                      i === idx ? { ...item, departureTime: txt } : item
                    )
                  )
                }
                placeholder="07:42 AM"
                placeholderTextColor={COLORS.textMuted}
              />
              {stations.length > 1 ? (
                <TouchableOpacity
                  onPress={() =>
                    setStations((prev) => prev.filter((_, i) => i !== idx))
                  }
                >
                  <Trash2 size={16} color="#DC2626" />
                </TouchableOpacity>
              ) : null}
            </View>
          ))}
        </View>

        <TouchableOpacity
          style={styles.submitBtn}
          onPress={handleSave}
          disabled={saving}
        >
          {saving ? (
            <ActivityIndicator size="small" color="#FFFFFF" />
          ) : (
            <>
              <Send size={16} color="#FFFFFF" />
              <Text style={styles.submitBtnText}>
                Submit Train Schedule for Verification
              </Text>
            </>
          )}
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: { fontSize: 16, fontWeight: '700', color: COLORS.textPrimary },
  spacer: { width: 38 },
  body: { padding: SPACING.lg, gap: SPACING.md },
  noticeBox: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
    backgroundColor: COLORS.primaryLight,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
  },
  noticeText: {
    flex: 1,
    fontSize: 12,
    color: COLORS.textPrimary,
    lineHeight: 17,
  },
  errorBox: {
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FCA5A5',
    borderRadius: RADIUS.md,
    padding: SPACING.md,
  },
  errorText: { color: '#B91C1C', fontSize: 13, fontWeight: '600' },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    gap: 8,
    ...SHADOWS.subtle,
  },
  sectionTitle: { fontSize: 15, fontWeight: '700', color: COLORS.textPrimary },
  label: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
    marginTop: 6,
  },
  input: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: COLORS.textPrimary,
    backgroundColor: COLORS.background,
  },
  row: { flexDirection: 'row', gap: SPACING.md },
  daysWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 4 },
  dayPill: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  chipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  chipText: { fontSize: 12, fontWeight: '600', color: COLORS.textSecondary },
  chipTextActive: { color: '#FFFFFF' },
  stationHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  addStationBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.primaryLight,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: RADIUS.pill,
  },
  addStationText: { fontSize: 12, fontWeight: '700', color: COLORS.primary },
  stationRow: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  submitBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.md,
    paddingVertical: 14,
  },
  submitBtnText: { fontSize: 14, fontWeight: '700', color: '#FFFFFF' },
});
