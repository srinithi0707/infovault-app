import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  ListRenderItemInfo,
  Modal,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  Check,
  ChevronDown,
  Lock,
  MapPin,
  Search,
  X,
} from 'lucide-react-native';
import {
  ALL_TN_DISTRICTS_LIST,
  TN_DISTRICT_LOCATIONS,
} from '../data/tnLocations';
import {
  CityDTO,
  DistrictDTO,
  fetchCities,
  fetchDistricts,
  fetchPincodes,
  UserLocationSelection,
} from '../services/locationService';
import { COLORS, RADIUS, SHADOWS } from '../theme/theme';

interface TamilNaduLocationPickerProps {
  selectedDistrictName?: string;
  selectedCityName?: string;
  selectedPincode?: string;
  customerToken?: string | null;
  onSelectLocation: (loc: UserLocationSelection) => void;
}

type DropdownKind = 'district' | 'city' | 'pincode' | null;

const LOCAL_TN_DISTRICTS: DistrictDTO[] = ALL_TN_DISTRICTS_LIST.map((name) => ({
  id: `tn:${name.toLowerCase().replace(/[^a-z0-9]+/g, '_')}`,
  stateId: 'tn',
  name,
}));

function getLocalCitiesForDistrict(district: DistrictDTO): CityDTO[] {
  const entries = TN_DISTRICT_LOCATIONS[district.name];
  if (entries && entries.length > 0) {
    return entries.map((e) => ({
      id: `${district.id}:${e.city.toLowerCase().replace(/[^a-z0-9]+/g, '_')}`,
      districtId: district.id,
      name: e.city,
      latitude: null,
      longitude: null,
    }));
  }
  return [
    {
      id: `${district.id}:hq`,
      districtId: district.id,
      name: district.name,
      latitude: null,
      longitude: null,
    },
  ];
}

interface ModalOptionItem {
  id: string;
  label: string;
  selected: boolean;
  onPress: () => void;
}

const LocationOptionRow = React.memo(function LocationOptionRow({
  item,
}: {
  item: ModalOptionItem;
}) {
  return (
    <TouchableOpacity
      style={[styles.optionRow, item.selected && styles.optionRowSelected]}
      onPress={item.onPress}
    >
      <Text
        style={[
          styles.optionText,
          item.selected && styles.optionTextSelected,
        ]}
      >
        {item.label}
      </Text>
      {item.selected ? <Check size={17} color={COLORS.primary} /> : null}
    </TouchableOpacity>
  );
});

export const TamilNaduLocationPicker: React.FC<TamilNaduLocationPickerProps> = ({
  selectedDistrictName = 'Tiruppur',
  selectedCityName = 'Udumalpet',
  selectedPincode = '',
  onSelectLocation,
}) => {
  const [districts, setDistricts] = useState<DistrictDTO[]>(LOCAL_TN_DISTRICTS);
  const [cities, setCities] = useState<CityDTO[]>([]);
  const [pincodes, setPincodes] = useState<string[]>([]);

  const [activeDistrict, setActiveDistrict] = useState<DistrictDTO | null>(
    () =>
      LOCAL_TN_DISTRICTS.find(
        (d) => d.name.toLowerCase() === selectedDistrictName.toLowerCase()
      ) || LOCAL_TN_DISTRICTS[0]
  );
  const [activeCity, setActiveCity] = useState<CityDTO | null>(null);
  const [pincode, setPincode] = useState(selectedPincode);
  const [manualPinMode, setManualPinMode] = useState(false);

  const [loadingDistricts, setLoadingDistricts] = useState(true);
  const [loadingCities, setLoadingCities] = useState(false);
  const [loadingPincodes, setLoadingPincodes] = useState(false);

  const [openDropdown, setOpenDropdown] = useState<DropdownKind>(null);
  const [searchText, setSearchText] = useState('');

  // Load Tamil Nadu districts from backend (with guaranteed local 38-district fallback)
  useEffect(() => {
    let active = true;
    fetchDistricts('tn')
      .then((res) => {
        if (!active) return;
        const list = res.districts && res.districts.length > 0
          ? res.districts
          : LOCAL_TN_DISTRICTS;
        setDistricts(list);
        setActiveDistrict((prev) => {
          const targetName = prev?.name || selectedDistrictName;
          return (
            list.find(
              (d) => d.name.toLowerCase() === targetName.toLowerCase()
            ) || list[0]
          );
        });
      })
      .catch(() => {
        if (!active) return;
        setDistricts(LOCAL_TN_DISTRICTS);
      })
      .finally(() => {
        if (active) setLoadingDistricts(false);
      });
    return () => {
      active = false;
    };
  }, [selectedDistrictName]);

  // Load Cities / Towns when District changes
  useEffect(() => {
    if (!activeDistrict) return;
    let active = true;
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-/i.test(activeDistrict.id);

    Promise.resolve().then(() => {
      if (active) setLoadingCities(true);
    });

    const loadCitiesPromise = isUuid
      ? fetchCities({ districtId: activeDistrict.id })
      : Promise.resolve({ cities: getLocalCitiesForDistrict(activeDistrict) });

    loadCitiesPromise
      .then((res) => {
        if (!active) return;
        const list =
          res.cities && res.cities.length > 0
            ? res.cities
            : getLocalCitiesForDistrict(activeDistrict);
        setCities(list);
        const matched =
          list.find(
            (c) => c.name.toLowerCase() === selectedCityName.toLowerCase()
          ) || list[0] || null;
        setActiveCity(matched);
      })
      .catch(() => {
        if (!active) return;
        const fallback = getLocalCitiesForDistrict(activeDistrict);
        setCities(fallback);
        setActiveCity(fallback[0] || null);
      })
      .finally(() => {
        if (active) setLoadingCities(false);
      });

    return () => {
      active = false;
    };
  }, [activeDistrict, selectedCityName]);

  // Load PIN codes when City or District changes
  useEffect(() => {
    if (!activeDistrict) return;
    const cityName = activeCity?.name || '';
    const distName = activeDistrict.name;
    let active = true;

    Promise.resolve().then(() => {
      if (active) setLoadingPincodes(true);
    });

    fetchPincodes({
      city: cityName,
      district: distName,
      state: 'Tamil Nadu',
    })
      .then((res) => {
        if (!active) return;
        const list = res.pincodes || [];
        setPincodes(list);
        if (list.length === 1) {
          setManualPinMode(false);
          setPincode(list[0]);
          onSelectLocation({
            stateId: 'tn',
            stateName: 'Tamil Nadu',
            districtId: activeDistrict.id,
            districtName: activeDistrict.name,
            cityId: activeCity?.id || '',
            cityName: activeCity?.name || '',
            pincode: list[0],
          });
        } else if (list.length > 1) {
          setManualPinMode(false);
          const nextPin = list.includes(selectedPincode) ? selectedPincode : list[0];
          setPincode(nextPin);
          onSelectLocation({
            stateId: 'tn',
            stateName: 'Tamil Nadu',
            districtId: activeDistrict.id,
            districtName: activeDistrict.name,
            cityId: activeCity?.id || '',
            cityName: activeCity?.name || '',
            pincode: nextPin,
          });
        } else {
          setManualPinMode(true);
          setPincode('');
          onSelectLocation({
            stateId: 'tn',
            stateName: 'Tamil Nadu',
            districtId: activeDistrict.id,
            districtName: activeDistrict.name,
            cityId: activeCity?.id || '',
            cityName: activeCity?.name || '',
            pincode: '',
          });
        }
      })
      .catch(() => {
        if (!active) return;
        setPincodes([]);
        setManualPinMode(true);
      })
      .finally(() => {
        if (active) setLoadingPincodes(false);
      });

    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeDistrict?.id, activeCity?.id]);

  const locationKeyExtractor = useCallback((item: ModalOptionItem) => item.id, []);

  const renderLocationItem = useCallback(
    ({ item }: ListRenderItemInfo<ModalOptionItem>) => (
      <LocationOptionRow item={item} />
    ),
    []
  );

  const openModal = (kind: DropdownKind) => {
    setSearchText('');
    setOpenDropdown(kind);
  };

  const modalItems = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    if (openDropdown === 'district') {
      return districts
        .filter((d) => !q || d.name.toLowerCase().includes(q))
        .map((d) => ({
          id: d.id,
          label: d.name,
          selected: activeDistrict?.id === d.id,
          onPress: () => {
            setActiveDistrict(d);
            setActiveCity(null);
            setCities([]);
            setPincodes([]);
            setPincode('');
            setOpenDropdown(null);
          },
        }));
    }
    if (openDropdown === 'city') {
      return cities
        .filter((c) => !q || c.name.toLowerCase().includes(q))
        .map((c) => ({
          id: c.id,
          label: c.name,
          selected: activeCity?.id === c.id,
          onPress: () => {
            setActiveCity(c);
            setOpenDropdown(null);
          },
        }));
    }
    if (openDropdown === 'pincode') {
      return pincodes
        .filter((p) => !q || p.includes(q))
        .map((p) => ({
          id: p,
          label: p,
          selected: pincode === p,
          onPress: () => {
            setPincode(p);
            if (activeDistrict) {
              onSelectLocation({
                stateId: 'tn',
                stateName: 'Tamil Nadu',
                districtId: activeDistrict.id,
                districtName: activeDistrict.name,
                cityId: activeCity?.id || '',
                cityName: activeCity?.name || '',
                pincode: p,
              });
            }
            setOpenDropdown(null);
          },
        }));
    }
    return [];
  }, [
    openDropdown,
    searchText,
    districts,
    cities,
    pincodes,
    activeDistrict,
    activeCity,
    pincode,
    onSelectLocation,
  ]);

  const modalTitle =
    openDropdown === 'district'
      ? 'Select District'
      : openDropdown === 'city'
        ? 'Select City / Town'
        : 'Select PIN Code';

  const pinError =
    pincode.length > 0 && !/^\d{6}$/.test(pincode)
      ? 'PIN Code must be exactly 6 digits.'
      : '';

  return (
    <View style={styles.container}>
      {/* 1. State (Fixed / Read-only Tamil Nadu) */}
      <View style={styles.fieldBlock}>
        <Text style={styles.subLabel}>State</Text>
        <View style={[styles.dropdownInput, styles.fixedStateBox]}>
          <MapPin size={16} color={COLORS.primary} />
          <Text style={styles.dropdownValue} numberOfLines={1}>
            Tamil Nadu, India
          </Text>
          <View style={styles.fixedBadge}>
            <Lock size={11} color={COLORS.primary} />
            <Text style={styles.fixedBadgeText}>Default</Text>
          </View>
        </View>
      </View>

      {/* 2. District */}
      <View style={styles.fieldBlock}>
        <Text style={styles.subLabel}>District</Text>
        <TouchableOpacity
          style={styles.dropdownInput}
          onPress={() => openModal('district')}
          activeOpacity={0.8}
        >
          <Text
            style={[
              styles.dropdownValue,
              !activeDistrict && styles.placeholderText,
            ]}
            numberOfLines={1}
          >
            {activeDistrict ? activeDistrict.name : 'Select District'}
          </Text>
          {loadingDistricts ? (
            <ActivityIndicator size="small" color={COLORS.primary} />
          ) : (
            <ChevronDown size={18} color={COLORS.textMuted} />
          )}
        </TouchableOpacity>
      </View>

      {/* 3. City / Town */}
      <View style={styles.fieldBlock}>
        <Text style={styles.subLabel}>City / Town</Text>
        <TouchableOpacity
          style={[
            styles.dropdownInput,
            !activeDistrict && styles.dropdownDisabled,
          ]}
          disabled={!activeDistrict}
          onPress={() => openModal('city')}
          activeOpacity={0.8}
        >
          <Text
            style={[
              styles.dropdownValue,
              !activeCity && styles.placeholderText,
            ]}
            numberOfLines={1}
          >
            {activeCity ? activeCity.name : 'Select City / Town'}
          </Text>
          {loadingCities ? (
            <ActivityIndicator size="small" color={COLORS.primary} />
          ) : (
            <ChevronDown size={18} color={COLORS.textMuted} />
          )}
        </TouchableOpacity>
      </View>

      {/* 4. PIN Code */}
      <View style={styles.fieldBlock}>
        <Text style={styles.subLabel}>PIN Code</Text>
        {manualPinMode || pincodes.length === 0 ? (
          <View style={styles.dropdownInput}>
            <TextInput
              value={pincode}
              onChangeText={(txt) => {
                const digits = txt.replace(/\D/g, '').slice(0, 6);
                setPincode(digits);
                if (activeDistrict) {
                  onSelectLocation({
                    stateId: 'tn',
                    stateName: 'Tamil Nadu',
                    districtId: activeDistrict.id,
                    districtName: activeDistrict.name,
                    cityId: activeCity?.id || '',
                    cityName: activeCity?.name || '',
                    pincode: digits,
                  });
                }
              }}
              placeholder={
                loadingPincodes
                  ? 'Fetching PIN Code...'
                  : 'Enter 6-digit PIN Code'
              }
              placeholderTextColor={COLORS.textMuted}
              keyboardType="number-pad"
              maxLength={6}
              style={styles.pinInput}
            />
            {loadingPincodes ? (
              <ActivityIndicator size="small" color={COLORS.primary} />
            ) : null}
          </View>
        ) : pincodes.length === 1 ? (
          <View style={styles.dropdownInput}>
            <Text style={styles.dropdownValue}>{pincode || pincodes[0]}</Text>
            <View style={styles.autoTag}>
              <Text style={styles.autoTagText}>Auto</Text>
            </View>
          </View>
        ) : (
          <TouchableOpacity
            style={styles.dropdownInput}
            onPress={() => openModal('pincode')}
            activeOpacity={0.8}
          >
            <Text
              style={[
                styles.dropdownValue,
                !pincode && styles.placeholderText,
              ]}
            >
              {pincode || 'Select PIN Code'}
            </Text>
            {loadingPincodes ? (
              <ActivityIndicator size="small" color={COLORS.primary} />
            ) : (
              <ChevronDown size={18} color={COLORS.textMuted} />
            )}
          </TouchableOpacity>
        )}
        {pinError ? <Text style={styles.pinError}>{pinError}</Text> : null}
      </View>

      {/* Searchable Dropdown Modal */}
      <Modal
        visible={openDropdown !== null}
        transparent
        animationType="slide"
        onRequestClose={() => setOpenDropdown(null)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalSheet}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{modalTitle}</Text>
              <TouchableOpacity onPress={() => setOpenDropdown(null)}>
                <X size={20} color={COLORS.textPrimary} />
              </TouchableOpacity>
            </View>

            <View style={styles.searchBox}>
              <Search size={16} color={COLORS.textMuted} />
              <TextInput
                value={searchText}
                onChangeText={setSearchText}
                placeholder={`Search ${modalTitle.replace('Select ', '').toLowerCase()}...`}
                placeholderTextColor={COLORS.textMuted}
                style={styles.searchInput}
                autoCapitalize="none"
              />
            </View>

            {modalItems.length === 0 ? (
              <View style={styles.emptyBox}>
                <Text style={styles.emptyText}>
                  No matching locations available.
                </Text>
              </View>
            ) : (
              <FlatList
                data={modalItems}
                keyExtractor={locationKeyExtractor}
                keyboardShouldPersistTaps="handled"
                style={{ maxHeight: 340 }}
                renderItem={renderLocationItem}
                initialNumToRender={12}
                maxToRenderPerBatch={12}
                windowSize={5}
                removeClippedSubviews
              />
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    gap: 10,
  },
  fieldBlock: {
    gap: 5,
  },
  subLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },
  dropdownInput: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.lg,
    paddingHorizontal: 14,
    minHeight: 46,
    paddingVertical: 10,
  },
  fixedStateBox: {
    backgroundColor: '#FFF7ED',
    borderColor: '#FED7AA',
  },
  fixedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#FED7AA',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: RADIUS.pill,
  },
  fixedBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.primary,
  },
  dropdownDisabled: {
    opacity: 0.55,
  },
  dropdownValue: {
    flex: 1,
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  placeholderText: {
    color: COLORS.textMuted,
    fontWeight: '500',
  },
  pinInput: {
    flex: 1,
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textPrimary,
    paddingVertical: 0,
  },
  autoTag: {
    backgroundColor: '#FFF7ED',
    borderWidth: 1,
    borderColor: '#FED7AA',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: RADIUS.pill,
  },
  autoTagText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.primary,
  },
  pinError: {
    fontSize: 11.5,
    color: COLORS.badgeRed,
    fontWeight: '600',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.5)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: COLORS.surface,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 18,
    gap: 12,
    ...SHADOWS.card,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  modalTitle: {
    fontSize: 16.5,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    paddingHorizontal: 12,
    height: 42,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: COLORS.textPrimary,
  },
  emptyBox: {
    paddingVertical: 24,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 13,
    color: COLORS.textMuted,
    fontWeight: '600',
  },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    paddingHorizontal: 10,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  optionRowSelected: {
    backgroundColor: '#FFF7ED',
    borderRadius: RADIUS.sm,
  },
  optionText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  optionTextSelected: {
    color: COLORS.primary,
    fontWeight: '800',
  },
});
