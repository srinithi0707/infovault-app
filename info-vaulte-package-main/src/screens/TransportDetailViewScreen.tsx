import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  ArrowLeft,
  Edit3,
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  fetchTransportDetail,
  TransportProfileDTO,
} from '../api/categoryProfileApi';
import { useAuth } from '../context/AuthContext';
import { UniversalProfileDetailLayout } from '../components/UniversalProfileDetailLayout';
import { COLORS, RADIUS, SHADOWS, SPACING } from '../theme/theme';

interface TransportDetailViewScreenProps {
  profileId: string;
  onBack: () => void;
  onEdit: (profileId: string) => void;
}

export const TransportDetailViewScreen: React.FC<
  TransportDetailViewScreenProps
> = ({ profileId, onBack, onEdit }) => {
  const insets = useSafeAreaInsets();
  const { user, customerToken } = useAuth();
  const [transport, setTransport] = useState<TransportProfileDTO | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    fetchTransportDetail(profileId, customerToken)
      .then(({ transport: data }) => {
        if (active) setTransport(data);
      })
      .catch(() => {
        if (active) setTransport(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [profileId, customerToken]);

  if (loading) {
    return (
      <View style={[styles.root, { paddingTop: insets.top }]}>
        <View style={styles.header}>
          <TouchableOpacity onPress={onBack} style={styles.backBtn}>
            <ArrowLeft size={20} color={COLORS.textPrimary} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Transport Details</Text>
          <View style={styles.spacer} />
        </View>
        <View style={styles.center}>
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
      </View>
    );
  }

  if (!transport) {
    return (
      <View style={[styles.root, { paddingTop: insets.top }]}>
        <View style={styles.header}>
          <TouchableOpacity onPress={onBack} style={styles.backBtn}>
            <ArrowLeft size={20} color={COLORS.textPrimary} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Transport Details</Text>
          <View style={styles.spacer} />
        </View>
        <View style={styles.center}>
          <Text style={styles.muted}>Transport listing unavailable.</Text>
        </View>
      </View>
    );
  }

  const isOwner = Boolean(user?.id && transport.ownerId === user.id);

  return (
    <UniversalProfileDetailLayout
      targetId={transport.id}
      profileType="business"
      name={transport.businessName}
      categoryLabel={
        transport.vehicleType
          ? `${transport.transportType} • ${transport.vehicleType}`
          : transport.transportType
      }
      subtitle={`${transport.startingLocation} → ${transport.destination}`}
      bannerImages={transport.vehicleImages || []}
      avatarUrl={transport.vehicleImages?.[0] || null}
      about={transport.routeDescription}
      infoRows={[
        {
          label: 'Route',
          value: `${transport.startingLocation} → ${transport.destination}`,
        },
        ...(transport.departureTime || transport.arrivalTime
          ? [
              {
                label: 'Schedule',
                value: `Departure: ${transport.departureTime || '—'} • Arrival: ${transport.arrivalTime || '—'}`,
              },
            ]
          : []),
        {
          label: 'Operating Days',
          value: (transport.operatingDays || ['Daily']).join(', '),
        },
        ...(transport.ticketPrice
          ? [{ label: 'Ticket Price', value: transport.ticketPrice }]
          : []),
      ]}
      phone={transport.bookingContact}
      whatsapp={transport.whatsappNumber}
      locationText={[transport.location, transport.district]
        .filter(Boolean)
        .join(', ')}
      headerRight={
        isOwner ? (
          <TouchableOpacity
            onPress={() => onEdit(profileId)}
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: 5,
              backgroundColor: 'rgba(255,255,255,0.92)',
              paddingHorizontal: 12,
              paddingVertical: 8,
              borderRadius: 999,
            }}
          >
            <Edit3 size={14} color={COLORS.primary} />
            <Text style={{ fontSize: 12.5, fontWeight: '800', color: COLORS.primary }}>
              Edit
            </Text>
          </TouchableOpacity>
        ) : null
      }
      onBack={onBack}
    >
      {transport.intermediateStops?.length ? (
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Intermediate Stops</Text>
          <View style={styles.stopsWrap}>
            {transport.intermediateStops.map((stop, idx) => (
              <View key={idx} style={styles.stopChip}>
                <Text style={styles.stopChipText}>{stop}</Text>
              </View>
            ))}
          </View>
        </View>
      ) : null}

      {transport.vehicleImages?.length ? (
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Vehicle Gallery</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {transport.vehicleImages.map((img, i) => (
              <Image key={i} source={{ uri: img }} style={styles.vehicleImg} />
            ))}
          </ScrollView>
        </View>
      ) : null}
    </UniversalProfileDetailLayout>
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
  headerTitle: {
    flex: 1,
    textAlign: 'center',
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginHorizontal: 8,
  },
  spacer: { width: 38 },
  editBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.primaryLight,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: RADIUS.pill,
  },
  editText: { fontSize: 12, fontWeight: '700', color: COLORS.primary },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  muted: { fontSize: 14, color: COLORS.textMuted },
  body: { padding: SPACING.lg, gap: SPACING.md },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.xl,
    padding: SPACING.lg,
    gap: 10,
    ...SHADOWS.subtle,
  },
  topRow: { flexDirection: 'row', gap: 12, alignItems: 'center' },
  iconWrap: {
    width: 60,
    height: 60,
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { fontSize: 19, fontWeight: '800', color: COLORS.textPrimary },
  sub: { fontSize: 13, fontWeight: '600', color: COLORS.textMuted },
  routeBanner: {
    backgroundColor: COLORS.primaryLight,
    padding: 12,
    borderRadius: RADIUS.md,
  },
  routeText: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.primary,
    textAlign: 'center',
  },
  desc: { fontSize: 14, lineHeight: 20, color: COLORS.textSecondary },
  sectionTitle: { fontSize: 15, fontWeight: '700', color: COLORS.textPrimary },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  metaText: { flex: 1, fontSize: 13, color: COLORS.textSecondary },
  stopsHeading: { fontSize: 13, fontWeight: '700', color: COLORS.textPrimary },
  stopsWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  stopChip: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  stopChipText: { fontSize: 12, fontWeight: '600', color: COLORS.textPrimary },
  vehicleImg: {
    width: 220,
    height: 140,
    borderRadius: RADIUS.md,
    marginRight: 10,
    backgroundColor: COLORS.background,
  },
  ctaCol: { gap: 10 },
  callBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.lg,
    paddingVertical: 14,
  },
  waBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#16A34A',
    borderRadius: RADIUS.lg,
    paddingVertical: 14,
  },
  ctaText: { fontSize: 15, fontWeight: '800', color: '#FFFFFF' },
});
