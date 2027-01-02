import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Linking,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  ArrowLeft,
  Bus,
  MapPin,
  Phone,
  Plus,
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { fetchTransports, TransportProfileDTO } from '../api/categoryProfileApi';
import { WhatsAppWhiteIcon } from '../components/BrandSocialIcons';
import { LikeButton } from '../components/LikeButton';
import { useAuth } from '../context/AuthContext';
import { COLORS, RADIUS, SHADOWS, SPACING } from '../theme/theme';

const TRAVEL_SUBCATEGORIES = [
  'All',
  'Tourist Bus',
  'Tourist Van',
  'Tourist Car',
  'Travel Agencies',
  'Group Tour Operators',
  'Local Tourism Transport',
  'Rental Transport Services',
] as const;

const TRAVEL_LOCATIONS = [
  'All',
  'Udumalpet',
  'Palani',
  'Pollachi',
  'Madathukulam',
] as const;

interface TouristTravelsScreenProps {
  initialDistrict?: string;
  onBack: () => void;
  onCreateProfile: () => void;
  onSelectProfile: (profileId: string) => void;
}

export const TouristTravelsScreen: React.FC<TouristTravelsScreenProps> = ({
  initialDistrict,
  onBack,
  onCreateProfile,
  onSelectProfile,
}) => {
  const insets = useSafeAreaInsets();
  const { customerToken } = useAuth();
  const [selectedSub, setSelectedSub] = useState<string>('All');
  const [selectedLocation, setSelectedLocation] = useState<string>(
    initialDistrict && initialDistrict !== 'ALL' ? initialDistrict : 'All'
  );
  const [items, setItems] = useState<TransportProfileDTO[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    Promise.resolve()
      .then(() => {
        if (active) setLoading(true);
        return fetchTransports({
          district: selectedLocation !== 'All' ? selectedLocation : undefined,
          transportType: selectedSub !== 'All' ? selectedSub : undefined,
        });
      })
      .then((res) => {
        if (active) setItems(res.transports || []);
      })
      .catch(() => {
        if (active) setItems([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [selectedLocation, selectedSub, customerToken]);

  return (
    <View style={styles.screen}>
      <View style={[styles.header, { paddingTop: Math.max(insets.top, 12) }]}>
        <TouchableOpacity onPress={onBack} style={styles.backBtn}>
          <ArrowLeft size={20} color={COLORS.textInverse} />
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text style={styles.headerTitle} numberOfLines={1}>
            Tourist Travels
          </Text>
          <Text style={styles.headerSub} numberOfLines={1}>
            Tourist Bus, Van, Car, Agencies &amp; Rentals
          </Text>
        </View>
        <TouchableOpacity
          onPress={onCreateProfile}
          activeOpacity={0.85}
          style={styles.createBtn}
        >
          <Plus size={15} color="#FFFFFF" strokeWidth={2.5} />
          <Text style={styles.createBtnText}>Create Profile</Text>
        </TouchableOpacity>
      </View>

      {/* Subcategory Chips */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.filterBar}
        contentContainerStyle={styles.filterBarContent}
      >
        {TRAVEL_SUBCATEGORIES.map((sub) => {
          const active = selectedSub === sub;
          return (
            <TouchableOpacity
              key={sub}
              onPress={() => setSelectedSub(sub)}
              style={[styles.chip, active && styles.chipActive]}
            >
              <Text style={[styles.chipText, active && styles.chipTextActive]}>
                {sub}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* 4-Location Filter */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.locBar}
        contentContainerStyle={styles.locBarContent}
      >
        {TRAVEL_LOCATIONS.map((loc) => {
          const active = selectedLocation.toLowerCase() === loc.toLowerCase();
          return (
            <TouchableOpacity
              key={loc}
              onPress={() => setSelectedLocation(loc)}
              style={[styles.locPill, active && styles.locPillActive]}
            >
              <MapPin size={12} color={active ? '#FFFFFF' : COLORS.primary} />
              <Text style={[styles.locPillText, active && styles.locPillTextActive]}>
                {loc === 'Udumalpet' ? 'Udumalai' : loc}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      <ScrollView
        contentContainerStyle={[
          styles.body,
          { paddingBottom: Math.max(insets.bottom, 24) + 20 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {loading ? (
          <View style={styles.centerBox}>
            <ActivityIndicator size="large" color={COLORS.primary} />
          </View>
        ) : items.length === 0 ? (
          <View style={styles.emptyCard}>
            <Bus size={34} color={COLORS.primary} />
            <Text style={styles.emptyTitle}>No Tourist Travels Listed Yet</Text>
            <Text style={styles.emptySub}>
              Register your Tourist Bus, Van, Car, or Travel Agency to reach customers in Udumalai, Palani, Pollachi &amp; Madathukulam.
            </Text>
            <TouchableOpacity onPress={onCreateProfile} style={styles.emptyCta}>
              <Plus size={15} color="#FFFFFF" />
              <Text style={styles.emptyCtaText}>Create Tourist Travels Profile</Text>
            </TouchableOpacity>
          </View>
        ) : (
          items.map((item) => {
            const thumb = item.vehicleImages?.[0];
            const wa = (item.whatsappNumber || '').replace(/[^\d]/g, '');
            const waNum = wa.length === 10 ? `91${wa}` : wa;
            return (
              <TouchableOpacity
                key={item.id}
                activeOpacity={0.88}
                onPress={() => onSelectProfile(item.id)}
                style={styles.card}
              >
                <View style={styles.cardTop}>
                  {thumb ? (
                    <Image source={{ uri: thumb }} style={styles.thumb} />
                  ) : (
                    <View style={styles.thumbPlaceholder}>
                      <Bus size={24} color={COLORS.primary} />
                    </View>
                  )}
                  <View style={{ flex: 1, minWidth: 0, gap: 3 }}>
                    <View style={styles.cardTitleRow}>
                      <Text style={styles.cardTitle} numberOfLines={1}>
                        {item.businessName}
                      </Text>
                      <LikeButton cardId={item.id} cardType="transport" variant="corner" />
                    </View>
                    <Text style={styles.cardSub} numberOfLines={1}>
                      {item.transportType}
                      {item.vehicleType ? ` • ${item.vehicleType}` : ''}
                    </Text>
                    <Text style={styles.routeText} numberOfLines={1}>
                      {item.startingLocation} → {item.destination}
                    </Text>
                    {item.ticketPrice ? (
                      <Text style={styles.priceText}>{item.ticketPrice}</Text>
                    ) : null}
                  </View>
                </View>

                <View style={styles.cardFooter}>
                  <View style={styles.locTag}>
                    <MapPin size={12} color={COLORS.primary} />
                    <Text style={styles.locTagText} numberOfLines={1}>
                      {item.district || item.location || 'Tamil Nadu'}
                    </Text>
                  </View>
                  <View style={styles.actionsRow}>
                    {item.bookingContact ? (
                      <TouchableOpacity
                        onPress={() =>
                          Linking.openURL(`tel:${item.bookingContact}`).catch(() => {})
                        }
                        style={styles.callBtn}
                      >
                        <Phone size={13} color={COLORS.primary} />
                        <Text style={styles.callBtnText}>Call</Text>
                      </TouchableOpacity>
                    ) : null}
                    {waNum ? (
                      <TouchableOpacity
                        onPress={() =>
                          Linking.openURL(`https://wa.me/${waNum}`).catch(() => {})
                        }
                        style={styles.waBtn}
                      >
                        <WhatsAppWhiteIcon size={14} />
                        <Text style={styles.waBtnText}>WhatsApp</Text>
                      </TouchableOpacity>
                    ) : null}
                  </View>
                </View>
              </TouchableOpacity>
            );
          })
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#F8F9FA' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#111827',
    paddingHorizontal: SPACING.md,
    paddingBottom: 14,
    gap: 10,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: { color: '#FFFFFF', fontSize: 17, fontWeight: '800' },
  headerSub: { color: '#D1D5DB', fontSize: 11.5, marginTop: 1 },
  createBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.primary,
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: RADIUS.pill,
  },
  createBtnText: { color: '#FFFFFF', fontSize: 12, fontWeight: '800' },
  filterBar: {
    flexGrow: 0,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  filterBarContent: {
    paddingHorizontal: SPACING.md,
    paddingVertical: 10,
    gap: 8,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: RADIUS.pill,
    backgroundColor: '#F3F4F6',
  },
  chipActive: { backgroundColor: COLORS.primary },
  chipText: { fontSize: 12, fontWeight: '700', color: COLORS.textPrimary },
  chipTextActive: { color: '#FFFFFF' },
  locBar: { flexGrow: 0, backgroundColor: '#FFF7ED' },
  locBarContent: { paddingHorizontal: SPACING.md, paddingVertical: 8, gap: 8 },
  locPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADIUS.pill,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#FED7AA',
  },
  locPillActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  locPillText: { fontSize: 11.5, fontWeight: '700', color: COLORS.textPrimary },
  locPillTextActive: { color: '#FFFFFF' },
  body: { padding: SPACING.md, gap: 12 },
  centerBox: { paddingVertical: 40, alignItems: 'center' },
  emptyCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: RADIUS.lg,
    padding: 24,
    alignItems: 'center',
    gap: 10,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  emptyTitle: { fontSize: 15.5, fontWeight: '800', color: COLORS.textPrimary },
  emptySub: {
    fontSize: 12.5,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 18,
  },
  emptyCta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.primary,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: RADIUS.pill,
    marginTop: 4,
  },
  emptyCtaText: { color: '#FFFFFF', fontSize: 13, fontWeight: '800' },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: RADIUS.lg,
    padding: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    gap: 10,
    ...SHADOWS.subtle,
  },
  cardTop: { flexDirection: 'row', gap: 12, alignItems: 'center' },
  thumb: {
    width: 68,
    height: 68,
    borderRadius: 14,
    backgroundColor: COLORS.borderLight,
  },
  thumbPlaceholder: {
    width: 68,
    height: 68,
    borderRadius: 14,
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardTitleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 8,
  },
  cardTitle: {
    flex: 1,
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  cardSub: { fontSize: 12, fontWeight: '700', color: COLORS.primary },
  routeText: { fontSize: 12, fontWeight: '600', color: COLORS.textSecondary },
  priceText: { fontSize: 12, fontWeight: '800', color: '#059669' },
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
  },
  locTag: { flexDirection: 'row', alignItems: 'center', gap: 4, flex: 1 },
  locTagText: { fontSize: 12, fontWeight: '600', color: COLORS.textSecondary },
  actionsRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  callBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.primaryLight,
  },
  callBtnText: { fontSize: 12, fontWeight: '700', color: COLORS.primary },
  waBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADIUS.pill,
    backgroundColor: '#25D366',
  },
  waBtnText: { fontSize: 12, fontWeight: '700', color: '#FFFFFF' },
});
