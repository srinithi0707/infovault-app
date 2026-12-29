import React, { useMemo, useState } from 'react';
import {
  Image,
  Linking,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  ArrowLeft,
  BadgeCheck,
  Clock,
  MapPin,
  Navigation,
  Phone,
  Search,
  X,
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LocationSelector } from '../components/LocationSelector';
import { ALL_DISTRICTS_OPTION } from '../data/districts';
import { GOV_OFFICES, GovOfficeItem } from '../data/governmentData';
import { COLORS, RADIUS, SEARCH_INPUT_BASE, SHADOWS, SPACING } from '../theme/theme';

interface GovOfficeCategoryScreenProps {
  categoryName: string;
  selectedDistrict: string;
  onSelectDistrict: (district: string) => void;
  onBack: () => void;
  onSelectOffice: (office: GovOfficeItem) => void;
}

export const GovOfficeCategoryScreen: React.FC<
  GovOfficeCategoryScreenProps
> = ({
  categoryName,
  selectedDistrict,
  onSelectDistrict,
  onBack,
  onSelectOffice,
}) => {
  const insets = useSafeAreaInsets();
  const [searchQuery, setSearchQuery] = useState('');

  const offices = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return GOV_OFFICES.filter((office) => {
      if (!office.verified) return false;
      if (
        categoryName !== 'Other Government Offices' &&
        office.categoryName !== categoryName
      ) {
        return false;
      }
      if (
        selectedDistrict !== ALL_DISTRICTS_OPTION &&
        office.district !== selectedDistrict
      ) {
        return false;
      }
      if (q) {
        return (
          office.name.toLowerCase().includes(q) ||
          office.department.toLowerCase().includes(q) ||
          office.address.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [categoryName, selectedDistrict, searchQuery]);

  const openDirections = (office: GovOfficeItem) => {
    const url = Platform.select({
      ios: `https://maps.apple.com/?daddr=${office.latitude},${office.longitude}`,
      default: `https://www.google.com/maps/dir/?api=1&destination=${office.latitude},${office.longitude}`,
    });
    if (url) {
      Linking.openURL(url).catch(() => {});
    }
  };

  return (
    <View style={styles.screen}>
      <View style={[styles.header, { paddingTop: Math.max(insets.top, 12) }]}>
        <TouchableOpacity onPress={onBack} style={styles.backBtn}>
          <ArrowLeft size={20} color={COLORS.textInverse} />
        </TouchableOpacity>
        <Text style={styles.headerTitle} numberOfLines={1}>
          {categoryName}
        </Text>
        <View style={{ width: 36 }} />
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.searchWrap}>
          <View style={styles.searchPill}>
            <Search size={18} color={COLORS.primary} />
            <TextInput
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholder={`Search ${categoryName}...`}
              placeholderTextColor={COLORS.textMuted}
              style={styles.searchInput}
            />
            {searchQuery.length > 0 && (
              <TouchableOpacity onPress={() => setSearchQuery('')}>
                <X size={16} color={COLORS.textMuted} />
              </TouchableOpacity>
            )}
          </View>
        </View>

        <LocationSelector
          selectedDistrict={selectedDistrict}
          onSelectDistrict={onSelectDistrict}
        />

        <View style={styles.list}>
          {offices.length > 0 ? (
            offices.map((office) => (
              <View key={office.id} style={styles.card}>
                <View style={styles.cardTop}>
                  <Image
                    source={{ uri: office.imageUrl }}
                    style={styles.image}
                    resizeMode="cover"
                  />
                  <View style={styles.info}>
                    <View style={styles.nameRow}>
                      <Text style={styles.name} numberOfLines={2}>
                        {office.name}
                      </Text>
                      <BadgeCheck size={15} color={COLORS.success} />
                    </View>
                    <Text style={styles.dept} numberOfLines={2}>
                      {office.department}
                    </Text>
                    <View style={styles.metaRow}>
                      <MapPin size={12} color={COLORS.primary} />
                      <Text style={styles.metaText} numberOfLines={2}>
                        {office.address}
                      </Text>
                    </View>
                    <View style={styles.metaRow}>
                      <Clock size={12} color={COLORS.primary} />
                      <Text style={styles.metaText}>{office.workingHours}</Text>
                    </View>
                    {office.phone && (
                      <View style={styles.metaRow}>
                        <Phone size={12} color={COLORS.primary} />
                        <Text style={styles.phoneText}>{office.phone}</Text>
                      </View>
                    )}
                  </View>
                </View>

                <View style={styles.actions}>
                  <TouchableOpacity
                    onPress={() => openDirections(office)}
                    style={styles.dirBtn}
                  >
                    <Navigation size={14} color={COLORS.textPrimary} />
                    <Text style={styles.dirText}>Directions</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    onPress={() => onSelectOffice(office)}
                    style={styles.viewBtn}
                  >
                    <Text style={styles.viewText}>View Details</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))
          ) : (
            <View style={styles.emptyBox}>
              <Text style={styles.emptyText}>
                No verified {categoryName} records found
                {selectedDistrict !== ALL_DISTRICTS_OPTION
                  ? ` in ${selectedDistrict}`
                  : ''}
                .
              </Text>
              <TouchableOpacity
                onPress={() => {
                  setSearchQuery('');
                  onSelectDistrict(ALL_DISTRICTS_OPTION);
                }}
                style={styles.resetBtn}
              >
                <Text style={styles.resetText}>Show ALL Districts</Text>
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
    paddingBottom: 36,
  },
  searchWrap: {
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.md,
  },
  searchPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: 24,
    paddingHorizontal: 14,
    height: 46,
    borderWidth: 1.5,
    borderColor: COLORS.primary,
    ...SHADOWS.subtle,
  },
  searchInput: {
    ...SEARCH_INPUT_BASE,
    marginLeft: 8,
    fontSize: 13.5,
    color: COLORS.textPrimary,
  },
  list: {
    paddingHorizontal: SPACING.lg,
    marginTop: SPACING.md,
    gap: 10,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 10,
    ...SHADOWS.subtle,
  },
  cardTop: {
    flexDirection: 'row',
    gap: 12,
  },
  image: {
    width: 76,
    height: 88,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.borderLight,
  },
  info: {
    flex: 1,
    gap: 3,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  name: {
    flex: 1,
    fontSize: 14.5,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  dept: {
    fontSize: 11.5,
    fontWeight: '700',
    color: COLORS.primary,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 5,
    marginTop: 2,
  },
  metaText: {
    flex: 1,
    fontSize: 11.5,
    color: COLORS.textSecondary,
    lineHeight: 15,
  },
  phoneText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  actions: {
    flexDirection: 'row',
    gap: 10,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: COLORS.borderLight,
  },
  dirBtn: {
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
  dirText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  viewBtn: {
    flex: 1,
    minHeight: 36,
    minWidth: 96,
    paddingHorizontal: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.primary,
    paddingVertical: 8,
    borderRadius: RADIUS.pill,
  },
  viewText: {
    color: COLORS.textInverse,
    fontSize: 12,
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
