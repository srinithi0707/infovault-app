import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import {
  Ambulance,
  ArrowLeft,
  Building2,
  Check,
  ChevronRight,
  Droplets,
  Eye,
  Flame,
  HeartPulse,
  Hospital,
  ImagePlus,
  MapPin,
  Phone,
  Pill,
  Shield,
  Siren,
  Smile,
  Stethoscope,
  X,
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  createEmergencyProviderApi,
  EmergencyProviderDTO,
  fetchEmergencyProviderDetailApi,
  updateMyEmergencyProviderApi,
  uploadImageApi,
} from '../api/backendApi';
import { useAuth } from '../context/AuthContext';
import { notifyModal } from '../context/NotificationModalContext';
import { ALL_DISTRICTS_OPTION, LAUNCH_LOCATIONS, TAMIL_NADU_DISTRICTS } from '../data/districts';
import {
  EMERGENCY_CATEGORY_CONFIGS,
  EmergencyCategoryConfig,
  EmergencyDynamicField,
  getEmergencyDynamicFields,
  HOSPITAL_TYPES,
} from '../data/emergencyDynamicConfig';
import { COLORS, RADIUS, SHADOWS, SPACING } from '../theme/theme';

interface EmergencyProfileFormScreenProps {
  profileId?: string;
  onBack: () => void;
  onSaved: (providerId: string) => void;
}

type Step = 'category' | 'form' | 'preview';

export const EmergencyProfileFormScreen: React.FC<
  EmergencyProfileFormScreenProps
> = ({ profileId, onBack, onSaved }) => {
  const insets = useSafeAreaInsets();
  const { accessToken, user } = useAuth();
  const isEdit = Boolean(profileId);

  const [step, setStep] = useState<Step>(isEdit ? 'form' : 'category');
  const [loadingExisting, setLoadingExisting] = useState(
    Boolean(profileId && accessToken)
  );

  const [selectedCatKey, setSelectedCatKey] = useState<string>('ambulance-services');
  const [hospitalType, setHospitalType] = useState<string>('General Hospital');

  // Common fields
  const [name, setName] = useState('');
  const [contactPerson, setContactPerson] = useState(user?.fullName || '');
  const [phone, setPhone] = useState(user?.phoneNumber || '');
  const [altPhone, setAltPhone] = useState('');
  const [whatsapp, setWhatsapp] = useState(user?.phoneNumber || '');
  const tnDistrictOptions = useMemo(
    () => TAMIL_NADU_DISTRICTS.filter((d) => d !== ALL_DISTRICTS_OPTION),
    []
  );
  const [district, setDistrict] = useState<string>('Dindigul');
  const [districtSearch, setDistrictSearch] = useState('');
  const [area, setArea] = useState('');
  const [address, setAddress] = useState('');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [galleryImages, setGalleryImages] = useState<string[]>([]);

  // Dynamic values: string or string[]
  const [dynamicValues, setDynamicValues] = useState<
    Record<string, string | string[]>
  >({});

  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  const categoryConfig: EmergencyCategoryConfig = useMemo(
    () =>
      EMERGENCY_CATEGORY_CONFIGS.find((c) => c.key === selectedCatKey) ||
      EMERGENCY_CATEGORY_CONFIGS[0],
    [selectedCatKey]
  );

  const dynamicFields: EmergencyDynamicField[] = useMemo(
    () => getEmergencyDynamicFields(selectedCatKey, hospitalType),
    [selectedCatKey, hospitalType]
  );

  useEffect(() => {
    if (!profileId || !accessToken) {
      return;
    }
    let active = true;
    fetchEmergencyProviderDetailApi(profileId, accessToken)
      .then((res) => {
        if (!active) return;
        const p: EmergencyProviderDTO = res.provider;
        setSelectedCatKey(p.subCategoryKey || 'ambulance-services');
        setName(p.name || '');
        setContactPerson(p.contactPerson || '');
        setPhone(p.phone || '');
        setAltPhone(p.altPhone || '');
        setWhatsapp(p.whatsapp || '');
        setAddress(p.address || '');
        setDescription(p.description || '');
        setImageUrl(p.imageUrl || null);
        setGalleryImages(Array.isArray(p.galleryImages) ? p.galleryImages : []);
        const details = (p.detailsJson || {}) as Record<string, unknown>;
        if (typeof details.hospitalType === 'string') {
          setHospitalType(details.hospitalType);
        }
        if (typeof details.districtName === 'string') {
          setDistrict(details.districtName);
        }
        if (typeof details.areaName === 'string') {
          setArea(details.areaName);
        }
        const parsedDyn: Record<string, string | string[]> = {};
        for (const [k, v] of Object.entries(details)) {
          if (Array.isArray(v)) parsedDyn[k] = v.map(String);
          else if (typeof v === 'string') parsedDyn[k] = v;
        }
        setDynamicValues(parsedDyn);
      })
      .catch(() => {
        notifyModal({
          kind: 'error',
          title: 'Load Failed',
          message: 'Unable to load this emergency profile for editing.',
        });
      })
      .finally(() => {
        if (active) setLoadingExisting(false);
      });
    return () => {
      active = false;
    };
  }, [profileId, accessToken]);

  const renderCategoryIcon = (icon: string, active: boolean) => {
    const color = active ? '#FFFFFF' : COLORS.primary;
    switch (icon) {
      case 'ambulance':
        return <Ambulance size={20} color={color} />;
      case 'hospital':
        return <Hospital size={20} color={color} />;
      case 'eye':
        return <Eye size={20} color={color} />;
      case 'smile':
        return <Smile size={20} color={color} />;
      case 'stethoscope':
        return <Stethoscope size={20} color={color} />;
      case 'building-2':
        return <Building2 size={20} color={color} />;
      case 'droplets':
        return <Droplets size={20} color={color} />;
      case 'heart-pulse':
        return <HeartPulse size={20} color={color} />;
      case 'pill':
        return <Pill size={20} color={color} />;
      case 'shield':
        return <Shield size={20} color={color} />;
      case 'flame':
        return <Flame size={20} color={color} />;
      default:
        return <Siren size={20} color={color} />;
    }
  };

  const handlePickImage = async (isPrimary: boolean) => {
    if (!accessToken) {
      notifyModal({
        kind: 'info',
        title: 'Login Required',
        message: 'Please sign in to upload images.',
      });
      return;
    }
    try {
      const res = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        quality: 0.78,
        base64: true,
      });
      if (res.canceled || !res.assets?.[0]) return;
      const asset = res.assets[0];
      setUploading(true);
      const uploaded = await uploadImageApi(
        {
          uri: asset.uri,
          base64: asset.base64,
          fileName: asset.fileName,
          mimeType: asset.mimeType,
        },
        'business-profiles',
        accessToken
      );
      if (isPrimary) setImageUrl(uploaded.url);
      else setGalleryImages((prev) => [...prev.slice(0, 4), uploaded.url]);
    } catch (e) {
      notifyModal({
        kind: 'error',
        title: 'Upload Failed',
        message: e instanceof Error ? e.message : 'Unable to upload image.',
      });
    } finally {
      setUploading(false);
    }
  };

  const toggleMultiOption = (fieldKey: string, opt: string) => {
    setDynamicValues((prev) => {
      const cur = Array.isArray(prev[fieldKey]) ? (prev[fieldKey] as string[]) : [];
      const next = cur.includes(opt) ? cur.filter((x) => x !== opt) : [...cur, opt];
      return { ...prev, [fieldKey]: next };
    });
  };

  const validateBeforePreview = (): boolean => {
    if (name.trim().length < 2) {
      notifyModal({
        kind: 'warning',
        title: 'Required Field',
        message: `${categoryConfig.nameLabel} is required.`,
      });
      return false;
    }
    if (categoryConfig.requireContactPerson && contactPerson.trim().length < 2) {
      notifyModal({
        kind: 'warning',
        title: 'Required Field',
        message: 'Contact Person Name is required.',
      });
      return false;
    }
    if (phone.trim().replace(/[^0-9]/g, '').length < 8) {
      notifyModal({
        kind: 'warning',
        title: 'Invalid Phone Number',
        message: 'Please enter a valid primary phone number (at least 8 digits).',
      });
      return false;
    }
    if (address.trim().length < 5) {
      notifyModal({
        kind: 'warning',
        title: 'Required Field',
        message: 'Full Address is required.',
      });
      return false;
    }
    if (categoryConfig.requireImage && !imageUrl) {
      notifyModal({
        kind: 'warning',
        title: 'Image Required',
        message: `Please upload an image for ${categoryConfig.name}.`,
      });
      return false;
    }
    for (const f of dynamicFields) {
      if (!f.required) continue;
      const val = dynamicValues[f.key];
      const empty = Array.isArray(val) ? val.length === 0 : !String(val || '').trim();
      if (empty) {
        notifyModal({
          kind: 'warning',
          title: 'Required Field',
          message: `${f.label} is required.`,
        });
        return false;
      }
    }
    return true;
  };

  const handleSubmit = async () => {
    if (!accessToken || saving) return;
    setSaving(true);
    try {
      const operatingHours =
        typeof dynamicValues.operatingHours === 'string' &&
        dynamicValues.operatingHours.trim()
          ? dynamicValues.operatingHours.trim()
          : '24/7';

      const payload: Record<string, unknown> = {
        subCategoryKey: selectedCatKey,
        name: name.trim(),
        description: description.trim() || null,
        imageUrl: imageUrl || null,
        galleryImages,
        phone: phone.trim(),
        altPhone: altPhone.trim() || null,
        whatsapp: whatsapp.trim() || phone.trim(),
        contactPerson: contactPerson.trim() || null,
        address: address.trim(),
        districtName: district,
        townName: area.trim() || district,
        operatingHours,
        detailsJson: {
          ...dynamicValues,
          categoryName: categoryConfig.name,
          ...(selectedCatKey === 'hospitals' ? { hospitalType } : {}),
          districtName: district,
          areaName: area.trim() || district,
        },
      };

      const res =
        isEdit && profileId
          ? await updateMyEmergencyProviderApi(profileId, payload, accessToken)
          : await createEmergencyProviderApi(payload, accessToken);

      notifyModal({
        kind: 'success',
        title: isEdit ? 'Emergency Profile Updated' : 'Emergency Profile Published',
        message: `"${res.provider.name}" is now saved and listed under ${categoryConfig.name}.`,
        onConfirm: () => onSaved(res.provider.id),
      });
    } catch (e) {
      notifyModal({
        kind: 'error',
        title: 'Save Failed',
        message:
          e instanceof Error ? e.message : 'Unable to save emergency profile.',
      });
    } finally {
      setSaving(false);
    }
  };

  if (loadingExisting) {
    return (
      <View style={[styles.screen, styles.center]}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <View style={[styles.header, { paddingTop: Math.max(insets.top, 14) }]}>
        <TouchableOpacity
          onPress={() => {
            if (step === 'preview') setStep('form');
            else if (step === 'form' && !isEdit) setStep('category');
            else onBack();
          }}
          style={styles.backBtn}
        >
          <ArrowLeft size={20} color={COLORS.textPrimary} />
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text style={styles.headerTitle} numberOfLines={1}>
            {isEdit
              ? 'Edit Emergency Profile'
              : step === 'category'
                ? 'Select Emergency Category'
                : step === 'form'
                  ? categoryConfig.name
                  : 'Preview Emergency Profile'}
          </Text>
          <Text style={styles.headerSub}>
            {step === 'category'
              ? 'Step 1 of 3 • Choose emergency service type'
              : step === 'form'
                ? 'Step 2 of 3 • Essential contact & service details'
                : 'Step 3 of 3 • Confirm & publish'}
          </Text>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.scroll,
          { paddingBottom: Math.max(insets.bottom, 24) + 28 },
        ]}
        keyboardShouldPersistTaps="handled"
      >
        {step === 'category' ? (
          <View style={styles.grid}>
            {EMERGENCY_CATEGORY_CONFIGS.map((cat) => {
              const active = selectedCatKey === cat.key;
              return (
                <TouchableOpacity
                  key={cat.key}
                  style={[styles.catCard, active && styles.catCardActive]}
                  activeOpacity={0.85}
                  onPress={() => {
                    setSelectedCatKey(cat.key);
                    setStep('form');
                  }}
                >
                  <View style={[styles.catIconBox, active && styles.catIconBoxActive]}>
                    {renderCategoryIcon(cat.icon, active)}
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.catTitle, active && { color: '#FFFFFF' }]}>
                      {cat.name}
                    </Text>
                    <Text
                      style={[
                        styles.catSub,
                        active && { color: 'rgba(255,255,255,0.88)' },
                      ]}
                      numberOfLines={2}
                    >
                      {cat.subtitle}
                    </Text>
                  </View>
                  <ChevronRight
                    size={18}
                    color={active ? '#FFFFFF' : COLORS.primary}
                  />
                </TouchableOpacity>
              );
            })}
          </View>
        ) : step === 'form' ? (
          <View style={styles.formCard}>
            {selectedCatKey === 'hospitals' ? (
              <View style={{ marginBottom: 12 }}>
                <Text style={styles.label}>Select Hospital Type *</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                  <View style={styles.chipRow}>
                    {HOSPITAL_TYPES.map((ht) => {
                      const active = hospitalType === ht;
                      return (
                        <TouchableOpacity
                          key={ht}
                          onPress={() => setHospitalType(ht)}
                          style={[styles.chip, active && styles.chipActive]}
                        >
                          <Text
                            style={[
                              styles.chipText,
                              active && styles.chipTextActive,
                            ]}
                          >
                            {ht}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                </ScrollView>
              </View>
            ) : null}

            <Text style={styles.label}>{categoryConfig.nameLabel} *</Text>
            <TextInput
              style={styles.input}
              value={name}
              onChangeText={setName}
              placeholder={categoryConfig.namePlaceholder}
              placeholderTextColor={COLORS.textMuted}
            />

            <Text style={styles.label}>
              Contact Person / Reception Name
              {categoryConfig.requireContactPerson ? ' *' : ' (optional)'}
            </Text>
            <TextInput
              style={styles.input}
              value={contactPerson}
              onChangeText={setContactPerson}
              placeholder="Enter contact person name"
              placeholderTextColor={COLORS.textMuted}
            />

            <Text style={styles.label}>Primary Phone Number *</Text>
            <TextInput
              style={styles.input}
              value={phone}
              onChangeText={setPhone}
              keyboardType="phone-pad"
              placeholder="+91 98765 43210"
              placeholderTextColor={COLORS.textMuted}
            />

            <Text style={styles.label}>Alternative Phone Number (optional)</Text>
            <TextInput
              style={styles.input}
              value={altPhone}
              onChangeText={setAltPhone}
              keyboardType="phone-pad"
              placeholder="Alternative contact number"
              placeholderTextColor={COLORS.textMuted}
            />

            <Text style={styles.label}>WhatsApp Number (optional)</Text>
            <TextInput
              style={styles.input}
              value={whatsapp}
              onChangeText={setWhatsapp}
              keyboardType="phone-pad"
              placeholder="WhatsApp number"
              placeholderTextColor={COLORS.textMuted}
            />

            <Text style={styles.label}>Tamil Nadu District *</Text>
            <TextInput
              style={[styles.input, { marginBottom: 8 }]}
              value={districtSearch}
              onChangeText={setDistrictSearch}
              placeholder="Search any of 38 Tamil Nadu districts..."
              placeholderTextColor="#9CA3AF"
            />
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.chipRow}
            >
              {tnDistrictOptions
                .filter((d) =>
                  !districtSearch.trim() ||
                  d.toLowerCase().includes(districtSearch.trim().toLowerCase())
                )
                .map((distName) => {
                  const active = district.toLowerCase() === distName.toLowerCase();
                  return (
                    <TouchableOpacity
                      key={distName}
                      onPress={() => setDistrict(distName)}
                      style={[styles.chip, active && styles.chipActive]}
                    >
                      <Text style={[styles.chipText, active && styles.chipTextActive]}>
                        {distName}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
            </ScrollView>

            <Text style={[styles.label, { marginTop: 10 }]}>Quick Area / Town</Text>
            <View style={styles.chipRow}>
              {LAUNCH_LOCATIONS.map((loc) => {
                const active = area.trim().toLowerCase() === loc.toLowerCase();
                return (
                  <TouchableOpacity
                    key={loc}
                    onPress={() => {
                      setArea(loc);
                      if (loc === 'Palani') setDistrict('Dindigul');
                      else if (loc === 'Udumalpet' || loc === 'Madathukulam') setDistrict('Tiruppur');
                      else if (loc === 'Pollachi') setDistrict('Coimbatore');
                    }}
                    style={[styles.chip, active && styles.chipActive]}
                  >
                    <Text style={[styles.chipText, active && styles.chipTextActive]}>
                      {loc}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <Text style={styles.label}>Area / Locality (optional)</Text>
            <TextInput
              style={styles.input}
              value={area}
              onChangeText={setArea}
              placeholder="e.g. Bus Stand, Town Centre"
              placeholderTextColor={COLORS.textMuted}
            />

            <Text style={styles.label}>Full Address *</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              value={address}
              onChangeText={setAddress}
              multiline
              placeholder="Door No, Street, Landmark, Pincode"
              placeholderTextColor={COLORS.textMuted}
            />

            {/* Dynamic Category-Specific Fields */}
            {dynamicFields.map((field) => {
              const val = dynamicValues[field.key];
              if (field.type === 'select' && field.options) {
                return (
                  <View key={field.key}>
                    <Text style={styles.label}>
                      {field.label}
                      {field.required ? ' *' : ''}
                    </Text>
                    <View style={styles.chipRow}>
                      {field.options.map((opt) => {
                        const active = val === opt;
                        return (
                          <TouchableOpacity
                            key={opt}
                            onPress={() =>
                              setDynamicValues((prev) => ({ ...prev, [field.key]: opt }))
                            }
                            style={[styles.chip, active && styles.chipActive]}
                          >
                            <Text
                              style={[
                                styles.chipText,
                                active && styles.chipTextActive,
                              ]}
                            >
                              {opt}
                            </Text>
                          </TouchableOpacity>
                        );
                      })}
                    </View>
                  </View>
                );
              }

              if (field.type === 'multiselect' && field.options) {
                const selectedArr = Array.isArray(val) ? val : [];
                return (
                  <View key={field.key}>
                    <Text style={styles.label}>
                      {field.label}
                      {field.required ? ' *' : ''}
                    </Text>
                    <View style={styles.chipRow}>
                      {field.options.map((opt) => {
                        const active = selectedArr.includes(opt);
                        return (
                          <TouchableOpacity
                            key={opt}
                            onPress={() => toggleMultiOption(field.key, opt)}
                            style={[styles.chip, active && styles.chipActive]}
                          >
                            {active ? <Check size={12} color="#FFFFFF" /> : null}
                            <Text
                              style={[
                                styles.chipText,
                                active && styles.chipTextActive,
                              ]}
                            >
                              {opt}
                            </Text>
                          </TouchableOpacity>
                        );
                      })}
                    </View>
                  </View>
                );
              }

              return (
                <View key={field.key}>
                  <Text style={styles.label}>
                    {field.label}
                    {field.required ? ' *' : ''}
                  </Text>
                  <TextInput
                    style={[
                      styles.input,
                      field.type === 'multiline' && styles.textArea,
                    ]}
                    value={typeof val === 'string' ? val : ''}
                    onChangeText={(txt) =>
                      setDynamicValues((prev) => ({ ...prev, [field.key]: txt }))
                    }
                    placeholder={field.placeholder || ''}
                    placeholderTextColor={COLORS.textMuted}
                    multiline={field.type === 'multiline'}
                  />
                </View>
              );
            })}

            <Text style={styles.label}>Short Description (optional)</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              value={description}
              onChangeText={setDescription}
              multiline
              placeholder="Brief emergency notes or highlights"
              placeholderTextColor={COLORS.textMuted}
            />

            <Text style={styles.label}>
              Primary Image / Logo{categoryConfig.requireImage ? ' *' : ' (optional)'}
            </Text>
            <TouchableOpacity
              style={styles.imgPicker}
              onPress={() => void handlePickImage(true)}
              disabled={uploading}
            >
              {uploading ? (
                <ActivityIndicator size="small" color={COLORS.primary} />
              ) : imageUrl ? (
                <Image
                  source={{ uri: imageUrl }}
                  style={styles.pickedImg}
                  resizeMode="cover"
                />
              ) : (
                <View style={styles.imgPlaceholder}>
                  <ImagePlus size={22} color={COLORS.primary} />
                  <Text style={styles.imgPlaceholderText}>
                    Upload {categoryConfig.name} Image
                  </Text>
                </View>
              )}
            </TouchableOpacity>

            <Text style={styles.label}>
              Additional Images ({galleryImages.length}/5)
            </Text>
            <View style={styles.chipRow}>
              {galleryImages.map((url, idx) => (
                <View key={`${url}_${idx}`} style={{ position: 'relative' }}>
                  <Image
                    source={{ uri: url }}
                    style={{ width: 64, height: 64, borderRadius: 10 }}
                  />
                  <TouchableOpacity
                    onPress={() =>
                      setGalleryImages((prev) => prev.filter((_, i) => i !== idx))
                    }
                    style={styles.removeThumb}
                  >
                    <X size={12} color="#FFFFFF" />
                  </TouchableOpacity>
                </View>
              ))}
              {galleryImages.length < 5 ? (
                <TouchableOpacity
                  onPress={() => void handlePickImage(false)}
                  style={styles.chip}
                  disabled={uploading}
                >
                  <Text style={styles.chipText}>+ Add Photo</Text>
                </TouchableOpacity>
              ) : null}
            </View>

            <TouchableOpacity
              style={styles.primaryBtn}
              onPress={() => {
                if (validateBeforePreview()) setStep('preview');
              }}
            >
              <Text style={styles.primaryBtnText}>Preview Emergency Profile</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.formCard}>
            {imageUrl ? (
              <Image source={{ uri: imageUrl }} style={styles.previewImg} />
            ) : null}
            <Text style={styles.previewCat}>{categoryConfig.name}</Text>
            <Text style={styles.previewName}>{name}</Text>
            <View style={styles.previewRow}>
              <Phone size={15} color={COLORS.primary} />
              <Text style={styles.previewText}>{phone}</Text>
            </View>
            <View style={styles.previewRow}>
              <MapPin size={15} color={COLORS.primary} />
              <Text style={styles.previewText}>
                {area ? `${area}, ${district}` : district} — {address}
              </Text>
            </View>
            {description ? (
              <Text style={styles.previewDesc}>{description}</Text>
            ) : null}

            <View style={{ flexDirection: 'row', gap: 10, marginTop: 12 }}>
              <TouchableOpacity
                style={styles.secondaryBtn}
                onPress={() => setStep('form')}
              >
                <Text style={styles.secondaryBtnText}>Edit Details</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.primaryBtn, { flex: 1, marginTop: 0 }]}
                onPress={() => void handleSubmit()}
                disabled={saving}
              >
                <Text style={styles.primaryBtnText}>
                  {saving ? 'Saving...' : isEdit ? 'Save Changes' : 'Publish Emergency'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  center: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: SPACING.md,
    paddingBottom: 14,
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: COLORS.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  headerSub: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  scroll: {
    padding: SPACING.md,
  },
  grid: {
    gap: 10,
  },
  catCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.subtle,
  },
  catCardActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  catIconBox: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: '#FFF7ED',
    alignItems: 'center',
    justifyContent: 'center',
  },
  catIconBoxActive: {
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
  catTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  catSub: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  formCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 6,
    ...SHADOWS.card,
  },
  label: {
    fontSize: 12.5,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginTop: 8,
    marginBottom: 4,
  },
  input: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    paddingHorizontal: 13,
    paddingVertical: 11,
    fontSize: 14,
    color: COLORS.textPrimary,
    backgroundColor: COLORS.background,
  },
  textArea: {
    minHeight: 78,
    textAlignVertical: 'top',
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 4,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  chipActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  chipText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  chipTextActive: {
    color: '#FFFFFF',
  },
  imgPicker: {
    height: 150,
    borderRadius: 14,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: '#FDBA74',
    backgroundColor: '#FFF7ED',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  pickedImg: {
    width: '100%',
    height: '100%',
  },
  imgPlaceholder: {
    alignItems: 'center',
    gap: 8,
  },
  imgPlaceholderText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.primary,
  },
  removeThumb: {
    position: 'absolute',
    top: -6,
    right: -6,
    backgroundColor: '#DC2626',
    width: 20,
    height: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryBtn: {
    marginTop: 14,
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.pill,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryBtnText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800',
  },
  secondaryBtn: {
    flex: 1,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    borderRadius: RADIUS.pill,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryBtnText: {
    color: COLORS.textPrimary,
    fontSize: 14,
    fontWeight: '700',
  },
  previewImg: {
    width: '100%',
    height: 170,
    borderRadius: 14,
    marginBottom: 8,
  },
  previewCat: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.primary,
    textTransform: 'uppercase',
  },
  previewName: {
    fontSize: 20,
    fontWeight: '800',
    color: COLORS.textPrimary,
    marginBottom: 6,
  },
  previewRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    marginTop: 4,
  },
  previewText: {
    flex: 1,
    fontSize: 14,
    color: COLORS.textSecondary,
  },
  previewDesc: {
    fontSize: 14,
    color: COLORS.textSecondary,
    lineHeight: 20,
    marginTop: 8,
  },
});
