import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { ArrowLeft, Camera, Check, Send, Wrench } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  createCategoryProfile,
  fetchServiceDetail,
  SERVICE_CATEGORIES,
  updateCategoryProfile,
} from '../api/categoryProfileApi';
import { useAuth } from '../context/AuthContext';
import { COLORS, RADIUS, SHADOWS, SPACING } from '../theme/theme';

interface ServiceCreateEditScreenProps {
  profileId?: string;
  onBack: () => void;
  onSaved: (profileId: string) => void;
}

export const ServiceCreateEditScreen: React.FC<ServiceCreateEditScreenProps> = ({
  profileId,
  onBack,
  onSaved,
}) => {
  const insets = useSafeAreaInsets();
  const { customerToken } = useAuth();

  const [loading, setLoading] = useState(Boolean(profileId));
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [businessName, setBusinessName] = useState('');
  const [serviceCategory, setServiceCategory] = useState<string>(
    SERVICE_CATEGORIES[0]
  );
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [servicesOffered, setServicesOffered] = useState('');
  const [pricing, setPricing] = useState('');
  const [workingHours, setWorkingHours] = useState('9:00 AM - 8:00 PM');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [whatsappNumber, setWhatsappNumber] = useState('');
  const [instagramUrl, setInstagramUrl] = useState('');
  const [websiteUrl, setWebsiteUrl] = useState('');
  const [district, setDistrict] = useState('Coimbatore');
  const [city, setCity] = useState('');
  const [area, setArea] = useState('');
  const [fullAddress, setFullAddress] = useState('');
  const [mapUrl, setMapUrl] = useState('');

  useEffect(() => {
    if (!profileId) return;
    let active = true;
    fetchServiceDetail(profileId, customerToken)
      .then(({ service }) => {
        if (!active) return;
        setBusinessName(service.businessName || '');
        setServiceCategory(service.serviceCategory || SERVICE_CATEGORIES[0]);
        setDescription(service.description || '');
        setImageUrl(service.imageUrl || '');
        setServicesOffered(service.servicesOffered || '');
        setPricing(service.pricing || '');
        setWorkingHours(service.workingHours || '');
        setPhoneNumber(service.phoneNumber || '');
        setWhatsappNumber(service.whatsappNumber || '');
        setDistrict(service.district || 'Coimbatore');
        setCity(service.city || '');
        setArea(service.area || '');
        setFullAddress(service.fullAddress || '');
        setMapUrl(service.mapUrl || '');
        const ig = service.socialLinks?.find((s) => s.platform === 'instagram');
        const web = service.socialLinks?.find((s) => s.platform === 'website');
        if (ig) setInstagramUrl(ig.url);
        if (web) setWebsiteUrl(web.url);
      })
      .catch((err) => {
        if (active) {
          setErrorMsg(
            err instanceof Error ? err.message : 'Unable to load service profile'
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [profileId, customerToken]);

  const handlePickImage = async () => {
    try {
      const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!perm.granted && Platform.OS !== 'web') {
        Alert.alert('Permission Needed', 'Allow photo access to upload image.');
        return;
      }
      const res = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.55,
        base64: true,
      });
      if (!res.canceled && res.assets[0]) {
        const asset = res.assets[0];
        if (asset.base64) {
          setImageUrl(
            `data:${asset.mimeType || 'image/jpeg'};base64,${asset.base64}`
          );
        } else if (asset.uri) {
          setImageUrl(asset.uri);
        }
      }
    } catch {
      Alert.alert('Error', 'Unable to pick image.');
    }
  };

  const handleSubmit = async (submitForApproval: boolean) => {
    setErrorMsg(null);
    if (!customerToken) {
      setErrorMsg('Please sign in to continue.');
      return;
    }
    if (!businessName.trim() || !description.trim() || !servicesOffered.trim()) {
      setErrorMsg(
        'Business / Service Name, Description, and Services Offered are required.'
      );
      return;
    }

    const socialLinks = [
      instagramUrl.trim()
        ? { platform: 'instagram', url: instagramUrl.trim(), isVisible: true }
        : null,
      websiteUrl.trim()
        ? { platform: 'website', url: websiteUrl.trim(), isVisible: true }
        : null,
    ].filter(Boolean);

    const payload = {
      categoryKey: 'services',
      businessName: businessName.trim(),
      serviceCategory,
      description: description.trim(),
      imageUrl: imageUrl.trim() || null,
      servicesOffered: servicesOffered.trim(),
      pricing: pricing.trim() || null,
      workingHours: workingHours.trim() || null,
      phoneNumber: phoneNumber.trim() || null,
      whatsappNumber: whatsappNumber.trim() || null,
      socialLinks,
      district: district.trim() || null,
      city: city.trim() || null,
      area: area.trim() || null,
      fullAddress: fullAddress.trim() || null,
      mapUrl: mapUrl.trim() || null,
      submitForApproval,
    };

    setSaving(true);
    try {
      if (profileId) {
        await updateCategoryProfile(profileId, payload, customerToken);
        onSaved(profileId);
      } else {
        const created = await createCategoryProfile(payload, customerToken);
        onSaved(created.id);
      }
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Unable to save service profile.'
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <View style={[styles.root, { paddingTop: insets.top }]}>
        <View style={styles.header}>
          <TouchableOpacity onPress={onBack} style={styles.backBtn}>
            <ArrowLeft size={20} color={COLORS.textPrimary} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Service Profile</Text>
          <View style={styles.spacer} />
        </View>
        <View style={styles.center}>
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} style={styles.backBtn}>
          <ArrowLeft size={20} color={COLORS.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>
          {profileId ? 'Edit Service Profile' : 'Create Service Profile'}
        </Text>
        <View style={styles.spacer} />
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.body,
          { paddingBottom: insets.bottom + 36 },
        ]}
        keyboardShouldPersistTaps="handled"
      >
        {errorMsg ? (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>{errorMsg}</Text>
          </View>
        ) : null}

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>1. Service Identity</Text>
          <View style={styles.imageRow}>
            <TouchableOpacity style={styles.imageBox} onPress={handlePickImage}>
              {imageUrl ? (
                <Image source={{ uri: imageUrl }} style={styles.image} />
              ) : (
                <Wrench size={26} color={COLORS.primary} />
              )}
            </TouchableOpacity>
            <View style={{ flex: 1, gap: 8 }}>
              <TouchableOpacity
                style={styles.outlineBtn}
                onPress={handlePickImage}
              >
                <Camera size={15} color={COLORS.primary} />
                <Text style={styles.outlineBtnText}>Upload Service Image</Text>
              </TouchableOpacity>
              <TextInput
                style={styles.input}
                value={imageUrl.startsWith('data:') ? '' : imageUrl}
                onChangeText={setImageUrl}
                placeholder="Or paste image URL"
                placeholderTextColor={COLORS.textMuted}
                autoCapitalize="none"
              />
            </View>
          </View>

          <Text style={styles.label}>Business / Service Name *</Text>
          <TextInput
            style={styles.input}
            value={businessName}
            onChangeText={setBusinessName}
            placeholder="e.g. Kovai CoolTech AC & Electricals"
            placeholderTextColor={COLORS.textMuted}
          />

          <Text style={styles.label}>Service Category *</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.chipRow}
          >
            {SERVICE_CATEGORIES.map((cat) => (
              <TouchableOpacity
                key={cat}
                style={[
                  styles.chip,
                  serviceCategory === cat && styles.chipActive,
                ]}
                onPress={() => setServiceCategory(cat)}
              >
                <Text
                  style={[
                    styles.chipText,
                    serviceCategory === cat && styles.chipTextActive,
                  ]}
                >
                  {cat}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          <Text style={styles.label}>Service Description *</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            value={description}
            onChangeText={setDescription}
            placeholder="Describe your expertise, experience, and service guarantee..."
            placeholderTextColor={COLORS.textMuted}
            multiline
          />

          <Text style={styles.label}>Services Offered *</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            value={servicesOffered}
            onChangeText={setServicesOffered}
            placeholder="List services separated by commas or lines (e.g. AC Installation, Gas Refill, PCB Repair)"
            placeholderTextColor={COLORS.textMuted}
            multiline
          />

          <View style={styles.row}>
            <View style={{ flex: 1 }}>
              <Text style={styles.label}>Pricing (Optional)</Text>
              <TextInput
                style={styles.input}
                value={pricing}
                onChangeText={setPricing}
                placeholder="e.g. Starts ₹299"
                placeholderTextColor={COLORS.textMuted}
              />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.label}>Working Hours</Text>
              <TextInput
                style={styles.input}
                value={workingHours}
                onChangeText={setWorkingHours}
                placeholder="9 AM - 8 PM"
                placeholderTextColor={COLORS.textMuted}
              />
            </View>
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>2. Contact & Social Links</Text>
          <Text style={styles.label}>Phone Number</Text>
          <TextInput
            style={styles.input}
            value={phoneNumber}
            onChangeText={setPhoneNumber}
            placeholder="+91 98422 00000"
            placeholderTextColor={COLORS.textMuted}
            keyboardType="phone-pad"
          />
          <Text style={styles.label}>WhatsApp Number</Text>
          <TextInput
            style={styles.input}
            value={whatsappNumber}
            onChangeText={setWhatsappNumber}
            placeholder="+91 98422 00000"
            placeholderTextColor={COLORS.textMuted}
            keyboardType="phone-pad"
          />
          <Text style={styles.label}>Instagram URL</Text>
          <TextInput
            style={styles.input}
            value={instagramUrl}
            onChangeText={setInstagramUrl}
            placeholder="https://instagram.com/..."
            placeholderTextColor={COLORS.textMuted}
            autoCapitalize="none"
          />
          <Text style={styles.label}>Website URL</Text>
          <TextInput
            style={styles.input}
            value={websiteUrl}
            onChangeText={setWebsiteUrl}
            placeholder="https://..."
            placeholderTextColor={COLORS.textMuted}
            autoCapitalize="none"
          />
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>3. Service Location</Text>
          <View style={styles.row}>
            <View style={{ flex: 1 }}>
              <Text style={styles.label}>District</Text>
              <TextInput
                style={styles.input}
                value={district}
                onChangeText={setDistrict}
                placeholder="Coimbatore"
                placeholderTextColor={COLORS.textMuted}
              />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.label}>City / Town</Text>
              <TextInput
                style={styles.input}
                value={city}
                onChangeText={setCity}
                placeholder="Coimbatore"
                placeholderTextColor={COLORS.textMuted}
              />
            </View>
          </View>
          <Text style={styles.label}>Area</Text>
          <TextInput
            style={styles.input}
            value={area}
            onChangeText={setArea}
            placeholder="RS Puram"
            placeholderTextColor={COLORS.textMuted}
          />
          <Text style={styles.label}>Full Address</Text>
          <TextInput
            style={styles.input}
            value={fullAddress}
            onChangeText={setFullAddress}
            placeholder="Door No, Street Name"
            placeholderTextColor={COLORS.textMuted}
          />
          <Text style={styles.label}>Google Maps Location URL</Text>
          <TextInput
            style={styles.input}
            value={mapUrl}
            onChangeText={setMapUrl}
            placeholder="https://maps.google.com/?q=..."
            placeholderTextColor={COLORS.textMuted}
            autoCapitalize="none"
          />
        </View>

        <View style={styles.actionsRow}>
          <TouchableOpacity
            style={styles.draftBtn}
            onPress={() => handleSubmit(false)}
            disabled={saving}
          >
            <Check size={16} color={COLORS.textSecondary} />
            <Text style={styles.draftBtnText}>Save Draft</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.submitBtn}
            onPress={() => handleSubmit(true)}
            disabled={saving}
          >
            {saving ? (
              <ActivityIndicator size="small" color="#FFFFFF" />
            ) : (
              <>
                <Send size={16} color="#FFFFFF" />
                <Text style={styles.submitBtnText}>Submit for Approval</Text>
              </>
            )}
          </TouchableOpacity>
        </View>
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
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  body: { padding: SPACING.lg, gap: SPACING.md },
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
  imageRow: { flexDirection: 'row', gap: SPACING.md, alignItems: 'center' },
  imageBox: {
    width: 82,
    height: 82,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  image: { width: '100%', height: '100%' },
  outlineBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderWidth: 1,
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primaryLight,
    borderRadius: RADIUS.md,
    paddingVertical: 9,
  },
  outlineBtnText: { fontSize: 13, fontWeight: '700', color: COLORS.primary },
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
  textArea: { minHeight: 80, textAlignVertical: 'top' },
  chipRow: { gap: 8, paddingVertical: 4 },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  chipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  chipText: { fontSize: 12, fontWeight: '600', color: COLORS.textSecondary },
  chipTextActive: { color: '#FFFFFF' },
  row: { flexDirection: 'row', gap: SPACING.md },
  actionsRow: { flexDirection: 'row', gap: SPACING.md, marginTop: 4 },
  draftBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.md,
    paddingVertical: 13,
  },
  draftBtnText: { fontSize: 14, fontWeight: '700', color: COLORS.textSecondary },
  submitBtn: {
    flex: 1.4,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.md,
    paddingVertical: 13,
  },
  submitBtnText: { fontSize: 14, fontWeight: '700', color: '#FFFFFF' },
});
