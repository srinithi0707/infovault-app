import React, { useMemo, useState } from 'react';
import {
  Image,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from 'react-native';
import { Check, ChevronDown, MapPin, Search, X } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ALL_DISTRICTS_OPTION, LAUNCH_DISTRICTS } from '../data/districts';
import { useEliteMode } from '../context/EliteModeContext';
import { useLocationBranding } from '../context/LocationBrandingContext';
import { useLanguage } from '../context/LanguageContext';
import { COLORS, getHeaderTopPadding, RADIUS, SHADOWS, SPACING } from '../theme/theme';

interface TopHeaderProps {
  unreadCount?: number;
  selectedDistrict?: string;
  onSelectDistrict?: (district: string) => void;
  avatarUri?: string;
  onPressNotifications?: () => void;
  onPressGoPro?: () => void;
  onPressSettings?: () => void;
  onPressProfile?: () => void;
}

export const TopHeader: React.FC<TopHeaderProps> = React.memo(function TopHeader({
  selectedDistrict = ALL_DISTRICTS_OPTION,
  onSelectDistrict,
  onPressGoPro,
  onPressSettings,
}) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const isSmall = width < 360;
  const { isEliteMode } = useEliteMode();
  const { primaryWord, secondaryWord } = useLocationBranding();
  const { t } = useLanguage();

  const [modalOpen, setModalOpen] = useState(false);
  const [draftDistrict, setDraftDistrict] = useState(selectedDistrict);
  const [searchText, setSearchText] = useState('');

  const displayLabel =
    selectedDistrict === ALL_DISTRICTS_OPTION ? 'All' : selectedDistrict;

  const filteredDistricts = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    if (!q) return LAUNCH_DISTRICTS;
    return LAUNCH_DISTRICTS.filter((d) => {
      const label = d === ALL_DISTRICTS_OPTION ? 'all' : d.toLowerCase();
      return label.includes(q);
    });
  }, [searchText]);

  const openPicker = () => {
    setDraftDistrict(selectedDistrict);
    setSearchText('');
    setModalOpen(true);
  };

  const handleApply = () => {
    onSelectDistrict?.(draftDistrict);
    setModalOpen(false);
  };

  return (
    <View
      style={[
        styles.container,
        isEliteMode && styles.containerElite,
        {
          paddingTop: getHeaderTopPadding(insets.top),
          paddingHorizontal: isSmall ? SPACING.md : SPACING.lg,
        },
      ]}
    >
      <View style={styles.leftAccent} />
      <View style={styles.rightAccent} />

      <View style={styles.row}>
        {/* Left: InfoVault brand with emblem badge */}
        <View style={styles.brandRow}>
          <View style={styles.logoBadge}>
            <Image
              source={require('../../assets/upm-logo.png')}
              style={styles.logoBadgeImg}
              resizeMode="contain"
            />
          </View>
          <View style={styles.brandWrap}>
            <Text
              style={[styles.brandText, isSmall && { fontSize: 18 }]}
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.78}
            >
              <Text style={styles.brandStore}>{primaryWord} </Text>
              <Text style={styles.brandMate}>{secondaryWord}</Text>
            </Text>
            <View style={styles.brandAccentLine} />
            <Text
              style={[
                styles.tagline,
                isEliteMode && styles.taglineElite,
                isSmall && { fontSize: 9.5 },
              ]}
              numberOfLines={1}
            >
              {t.tagline}
            </Text>
          </View>
        </View>

        {/* Right: Location Selector + Notification Bell (Profile icon removed) */}
        <View style={styles.rightActions}>
          <TouchableOpacity
            onPress={openPicker}
            activeOpacity={0.82}
            style={[styles.locationPill, isSmall && styles.locationPillSmall]}
            accessibilityLabel="Select Location"
          >
            <MapPin size={14} color={COLORS.primary} strokeWidth={2.4} />
            <Text
              style={[styles.locationPillText, isSmall && { fontSize: 11.5 }]}
              numberOfLines={1}
            >
              {displayLabel}
            </Text>
            <ChevronDown size={13} color="#D1D5DB" strokeWidth={2.2} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Location Selector Bottom-Sheet / Modal */}
      <Modal
        visible={modalOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setModalOpen(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalSheet}>
            <View style={styles.modalHeader}>
              <View style={styles.modalTitleRow}>
                <MapPin size={18} color={COLORS.primary} strokeWidth={2.4} />
                <Text style={styles.modalTitle}>
                  Select Location ({LAUNCH_DISTRICTS.length - 1} Locations)
                </Text>
              </View>
              <TouchableOpacity
                onPress={() => setModalOpen(false)}
                style={styles.modalCloseBtn}
              >
                <X size={18} color={COLORS.textPrimary} />
              </TouchableOpacity>
            </View>

            <View style={styles.searchBox}>
              <Search size={16} color={COLORS.textMuted} />
              <TextInput
                style={styles.searchInput}
                value={searchText}
                onChangeText={setSearchText}
                placeholder="Search Tamil Nadu district..."
                placeholderTextColor={COLORS.textMuted}
              />
            </View>

            <ScrollView
              style={styles.districtList}
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
            >
              {filteredDistricts.map((dist) => {
                const isSelected = draftDistrict === dist;
                const label = dist === ALL_DISTRICTS_OPTION ? 'All Launch Locations' : dist;
                return (
                  <TouchableOpacity
                    key={dist}
                    onPress={() => {
                      setDraftDistrict(dist);
                      onSelectDistrict?.(dist);
                      setModalOpen(false);
                    }}
                    activeOpacity={0.8}
                    style={[
                      styles.districtRow,
                      isSelected && styles.districtRowSelected,
                    ]}
                  >
                    <View style={styles.districtLeft}>
                      <MapPin
                        size={15}
                        color={isSelected ? COLORS.primary : COLORS.textSecondary}
                      />
                      <Text
                        style={[
                          styles.districtName,
                          isSelected && styles.districtNameSelected,
                        ]}
                      >
                        {label}
                      </Text>
                    </View>
                    {isSelected ? (
                      <View style={styles.checkCircle}>
                        <Check size={14} color="#FFFFFF" strokeWidth={2.8} />
                      </View>
                    ) : null}
                  </TouchableOpacity>
                );
              })}
            </ScrollView>

            <View style={styles.modalFooter}>
              <TouchableOpacity
                style={styles.cancelBtn}
                onPress={() => setModalOpen(false)}
              >
                <Text style={styles.cancelBtnText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.applyBtn} onPress={handleApply}>
                <Text style={styles.applyBtnText}>Apply</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.secondary,
    paddingHorizontal: SPACING.lg,
    paddingBottom: 14,
    overflow: 'hidden',
    position: 'relative',
    zIndex: 30,
  },
  containerElite: {
    backgroundColor: '#000000',
    borderBottomWidth: 1.5,
    borderBottomColor: COLORS.primary,
  },
  leftAccent: {
    position: 'absolute',
    left: -28,
    bottom: -30,
    width: 78,
    height: 78,
    borderRadius: 39,
    backgroundColor: COLORS.primary,
    opacity: 0.9,
  },
  rightAccent: {
    position: 'absolute',
    right: -28,
    bottom: -30,
    width: 78,
    height: 78,
    borderRadius: 39,
    backgroundColor: COLORS.primary,
    opacity: 0.9,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    zIndex: 2,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    minWidth: 0,
    gap: 10,
    paddingRight: 6,
  },
  logoBadge: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: '#FFFFFF',
    padding: 3,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoBadgeImg: {
    width: 34,
    height: 34,
  },
  brandWrap: {
    flexDirection: 'column',
    flex: 1,
    minWidth: 0,
  },
  brandText: {
    fontSize: 22,
    fontWeight: '900',
    letterSpacing: 0.8,
  },
  brandAccentLine: {
    width: 28,
    height: 2.5,
    borderRadius: 2,
    backgroundColor: COLORS.primary,
    marginTop: 1,
    marginBottom: 2,
  },
  brandStore: { color: COLORS.primary },
  brandMate: { color: COLORS.textInverse },
  tagline: {
    color: '#D1D5DB',
    fontSize: 11,
    fontWeight: '500',
    marginTop: -2,
    letterSpacing: 0.2,
  },
  taglineElite: {
    color: COLORS.primary,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  rightActions: {
    flexDirection: 'row',
    alignItems: 'center',
    flexShrink: 0,
    gap: 8,
  },
  locationPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#18181B',
    borderWidth: 1,
    borderColor: '#374151',
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 999,
    maxWidth: 150,
  },
  locationPillSmall: {
    paddingHorizontal: 8,
    paddingVertical: 6,
    maxWidth: 112,
  },
  locationPillText: {
    color: '#FFFFFF',
    fontSize: 12.5,
    fontWeight: '700',
    flexShrink: 1,
  },
  bellButton: {
    position: 'relative',
    padding: 6,
  },
  goProPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: '#111111',
    borderWidth: 1.2,
    borderColor: COLORS.primary,
  },
  goProText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.4,
  },
  badge: {
    position: 'absolute',
    top: 1,
    right: 1,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: COLORS.badgeRed,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
    borderWidth: 1.5,
    borderColor: COLORS.secondary,
  },
  badgeText: {
    color: COLORS.textInverse,
    fontSize: 10,
    fontWeight: '800',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(17, 24, 39, 0.6)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 18,
    maxHeight: '80%',
    width: '100%',
    maxWidth: 560,
    alignSelf: 'center',
    ...SHADOWS.floating,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  modalTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  modalTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  modalCloseBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 42,
    marginBottom: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 13.5,
    color: COLORS.textPrimary,
  },
  districtList: {
    maxHeight: 340,
  },
  districtRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: 12,
    marginBottom: 4,
  },
  districtRowSelected: {
    backgroundColor: '#FFF7ED',
  },
  districtLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  districtName: {
    fontSize: 14.5,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  districtNameSelected: {
    fontWeight: '800',
    color: COLORS.primary,
  },
  checkCircle: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalFooter: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 14,
  },
  cancelBtn: {
    flex: 1,
    height: 44,
    borderRadius: RADIUS.pill,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },
  applyBtn: {
    flex: 1.5,
    height: 44,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  applyBtnText: {
    fontSize: 14.5,
    fontWeight: '800',
    color: '#FFFFFF',
  },
});
