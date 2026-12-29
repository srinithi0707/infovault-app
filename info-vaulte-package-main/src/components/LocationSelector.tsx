import React, { useState } from 'react';
import {
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Check, ChevronDown, MapPin, X } from 'lucide-react-native';
import { ALL_DISTRICTS_OPTION, LAUNCH_DISTRICTS } from '../data/districts';
import { COLORS, RADIUS, SHADOWS, SPACING } from '../theme/theme';

interface LocationSelectorProps {
  selectedDistrict: string;
  onSelectDistrict: (district: string) => void;
  locations?: string[];
  modalTitle?: string;
}

export const LocationSelector: React.FC<LocationSelectorProps> = ({
  selectedDistrict,
  onSelectDistrict,
  locations = LAUNCH_DISTRICTS,
  modalTitle,
}) => {
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const selectedLabel =
    selectedDistrict === ALL_DISTRICTS_OPTION ? 'ALL' : selectedDistrict;

  return (
    <View style={styles.outerWrap}>
      <View style={styles.container}>
        <View style={styles.labelWrap}>
          <MapPin size={15} color={COLORS.primary} strokeWidth={2.3} />
          <Text style={styles.labelText}>Select Location:</Text>
        </View>

        <TouchableOpacity
          onPress={() => onSelectDistrict(ALL_DISTRICTS_OPTION)}
          activeOpacity={0.85}
          style={[
            styles.allBadge,
            selectedDistrict === ALL_DISTRICTS_OPTION && styles.allBadgeActive,
          ]}
        >
          <MapPin size={12} color="#FFFFFF" strokeWidth={2.4} />
          <Text style={styles.allBadgeText}>ALL</Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => setDropdownOpen(true)}
          activeOpacity={0.85}
          style={styles.dropdownPill}
        >
          <MapPin size={13} color="#6B7280" strokeWidth={2.2} />
          <Text style={styles.dropdownText} numberOfLines={1}>
            {selectedLabel}
          </Text>
          <ChevronDown size={15} color="#6B7280" strokeWidth={2.2} />
        </TouchableOpacity>
      </View>

      {/* Swipeable District Dropdown Sheet */}
      <Modal
        visible={dropdownOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setDropdownOpen(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalSheet}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {modalTitle ||
                  `Select Location (${locations.filter((l) => l !== ALL_DISTRICTS_OPTION).length} Locations)`}
              </Text>
              <TouchableOpacity
                onPress={() => setDropdownOpen(false)}
                style={styles.closeBtn}
              >
                <X size={18} color="#111827" />
              </TouchableOpacity>
            </View>

            <ScrollView
              style={styles.scrollList}
              showsVerticalScrollIndicator
            >
              {locations.map((district) => {
                const isSelected = selectedDistrict === district;
                const label =
                  district === ALL_DISTRICTS_OPTION
                    ? locations.length > 10
                      ? 'All Tamil Nadu'
                      : 'All Launch Locations'
                    : district;
                return (
                  <TouchableOpacity
                    key={district}
                    onPress={() => {
                      onSelectDistrict(district);
                      setDropdownOpen(false);
                    }}
                    activeOpacity={0.8}
                    style={[
                      styles.districtRow,
                      isSelected && styles.districtRowSelected,
                    ]}
                  >
                    <View style={styles.rowLeft}>
                      <MapPin
                        size={15}
                        color={isSelected ? COLORS.primary : '#6B7280'}
                      />
                      <Text
                        style={[
                          styles.districtText,
                          isSelected && styles.districtTextSelected,
                        ]}
                      >
                        {label}
                      </Text>
                    </View>
                    {isSelected ? (
                      <Check size={17} color={COLORS.primary} strokeWidth={2.6} />
                    ) : null}
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  outerWrap: {
    marginTop: SPACING.md,
    paddingHorizontal: SPACING.lg,
  },
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 8,
    ...SHADOWS.subtle,
  },
  labelWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  labelText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  allBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#9CA3AF',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: RADIUS.pill,
  },
  allBadgeActive: {
    backgroundColor: COLORS.primary,
  },
  allBadgeText: {
    fontSize: 11.5,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  dropdownPill: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: RADIUS.pill,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  dropdownText: {
    flex: 1,
    fontSize: 12.5,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(17,24,39,0.45)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 18,
    maxHeight: '75%',
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  modalTitle: {
    fontSize: 16.5,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollList: {
    maxHeight: 420,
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
  rowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  districtText: {
    fontSize: 14.5,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  districtTextSelected: {
    color: COLORS.primary,
    fontWeight: '800',
  },
});
