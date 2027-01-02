import React, { useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Linking,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Check, ImagePlus, Plus, Trash2, Video, X } from 'lucide-react-native';
import {
  DynamicFormFieldDTO,
  uploadImageApi,
} from '../api/backendApi';
import { LAUNCH_LOCATIONS, TAMIL_NADU_DISTRICTS } from '../data/districts';
import { COLORS } from '../theme/theme';
import { ProfileProjectItem, ProjectsEditor } from './ProjectsSection';
import { DraftProductItem, ProductsEditor } from './ProductsEditorSection';
import { SocialLinksPicker } from './SocialLinksSection';

interface DynamicFormRendererProps {
  fields: DynamicFormFieldDTO[];
  values: Record<string, unknown>;
  onChange: (fieldKey: string, val: unknown) => void;
  accessToken: string | null;
  uploadFolder: 'business-profiles' | 'portfolio-profiles';
  hideProducts?: boolean;
  onError?: (msg: string) => void;
}

export const DynamicFormRenderer: React.FC<DynamicFormRendererProps> = ({
  fields,
  values,
  onChange,
  accessToken,
  uploadFolder,
  hideProducts = false,
  onError,
}) => {
  const [uploadingKey, setUploadingKey] = useState<string | null>(null);
  const [videoDraftByKey, setVideoDraftByKey] = useState<Record<string, string>>({});

  const handlePickImages = async (fieldKey: string) => {
    if (!accessToken) {
      onError?.('Please sign in to upload images.');
      return;
    }
    const existing = Array.isArray(values[fieldKey])
      ? (values[fieldKey] as string[])
      : [];
    if (existing.length >= 5) {
      onError?.('You can upload up to 5 images.');
      return;
    }
    try {
      const remaining = 5 - existing.length;
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsMultipleSelection: true,
        selectionLimit: remaining,
        quality: 0.75,
        base64: true,
      });
      if (result.canceled || !result.assets?.length) return;
      setUploadingKey(fieldKey);
      const uploadedUrls: string[] = [];
      for (const asset of result.assets.slice(0, remaining)) {
        const uploaded = await uploadImageApi(
          {
            uri: asset.uri,
            base64: asset.base64,
            fileName: asset.fileName,
            mimeType: asset.mimeType,
          },
          uploadFolder,
          accessToken
        );
        uploadedUrls.push(uploaded.url);
      }
      onChange(fieldKey, [...existing, ...uploadedUrls].slice(0, 5));
    } catch (err) {
      onError?.(err instanceof Error ? err.message : 'Unable to upload image.');
    } finally {
      setUploadingKey(null);
    }
  };

  return (
    <View style={styles.container}>
      {fields.map((field) => {
        const val = values[field.fieldKey];
        const labelText = `${field.label}${field.isRequired ? ' *' : ''}`;

        if (field.fieldType === 'textarea') {
          return (
            <View key={field.id} style={styles.fieldBlock}>
              <Text style={styles.label}>{labelText}</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                value={typeof val === 'string' ? val : ''}
                onChangeText={(text) => onChange(field.fieldKey, text)}
                placeholder={field.placeholder || `Enter ${field.label.toLowerCase()}...`}
                placeholderTextColor="#9CA3AF"
                multiline
              />
            </View>
          );
        }

        if (field.fieldType === 'number' || field.fieldType === 'price') {
          return (
            <View key={field.id} style={styles.fieldBlock}>
              <Text style={styles.label}>{labelText}</Text>
              <TextInput
                style={styles.input}
                value={typeof val === 'string' ? val : val != null ? String(val) : ''}
                onChangeText={(text) => onChange(field.fieldKey, text)}
                placeholder={field.placeholder || (field.fieldType === 'price' ? 'e.g. ₹500' : '0')}
                keyboardType={field.fieldType === 'number' ? 'numeric' : 'default'}
                placeholderTextColor="#9CA3AF"
              />
            </View>
          );
        }

        if (field.fieldType === 'dropdown') {
          const options = Array.isArray(field.optionsJson) ? field.optionsJson : [];
          const current = typeof val === 'string' ? val : '';
          return (
            <View key={field.id} style={styles.fieldBlock}>
              <Text style={styles.label}>{labelText}</Text>
              <View style={styles.chipRow}>
                {options.map((opt) => {
                  const active = current === opt;
                  return (
                    <TouchableOpacity
                      key={opt}
                      style={[styles.chip, active && styles.chipActive]}
                      onPress={() => onChange(field.fieldKey, opt)}
                    >
                      <Text style={[styles.chipText, active && styles.chipTextActive]}>
                        {opt}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          );
        }

        if (field.fieldType === 'multiselect') {
          const options = Array.isArray(field.optionsJson) ? field.optionsJson : [];
          const selected = Array.isArray(val) ? (val as string[]) : [];
          const toggle = (opt: string) => {
            if (selected.includes(opt)) {
              onChange(
                field.fieldKey,
                selected.filter((s) => s !== opt)
              );
            } else {
              onChange(field.fieldKey, [...selected, opt]);
            }
          };
          return (
            <View key={field.id} style={styles.fieldBlock}>
              <Text style={styles.label}>{labelText}</Text>
              <View style={styles.chipRow}>
                {options.map((opt) => {
                  const active = selected.includes(opt);
                  return (
                    <TouchableOpacity
                      key={opt}
                      style={[styles.chip, active && styles.chipActive]}
                      onPress={() => toggle(opt)}
                    >
                      {active ? <Check size={12} color="#FFFFFF" /> : null}
                      <Text style={[styles.chipText, active && styles.chipTextActive]}>
                        {opt}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          );
        }

        if (field.fieldType === 'checkbox') {
          const checked = Boolean(val);
          return (
            <TouchableOpacity
              key={field.id}
              style={styles.checkboxRow}
              onPress={() => onChange(field.fieldKey, !checked)}
              activeOpacity={0.8}
            >
              <View style={[styles.checkboxBox, checked && styles.checkboxBoxActive]}>
                {checked ? <Check size={14} color="#FFFFFF" /> : null}
              </View>
              <Text style={styles.checkboxLabel}>{labelText}</Text>
            </TouchableOpacity>
          );
        }

        if (field.fieldType === 'location') {
          const locationChoices =
            uploadFolder === 'business-profiles'
              ? LAUNCH_LOCATIONS
              : TAMIL_NADU_DISTRICTS.filter((d) => d !== 'ALL');
          const defaultLoc = uploadFolder === 'business-profiles' ? 'Palani' : 'Coimbatore';
          const districtVal =
            typeof values.district === 'string' &&
            values.district &&
            (uploadFolder !== 'business-profiles' ||
              LAUNCH_LOCATIONS.some(
                (l) => l.toLowerCase() === String(values.district).toLowerCase()
              ))
              ? values.district
              : defaultLoc;
          const localityVal = typeof values.locality === 'string' ? values.locality : '';
          const addressVal = typeof values.address === 'string' ? values.address : '';
          return (
            <View key={field.id} style={styles.fieldBlock}>
              <Text style={styles.label}>
                {uploadFolder === 'business-profiles' ? 'Launch Location *' : 'District *'}
              </Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.chipRow}
              >
                {locationChoices.map((d) => {
                  const active = districtVal.toLowerCase() === d.toLowerCase();
                  return (
                    <TouchableOpacity
                      key={d}
                      style={[styles.chip, active && styles.chipActive]}
                      onPress={() => onChange('district', d)}
                    >
                      <Text style={[styles.chipText, active && styles.chipTextActive]}>
                        {d}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
              <Text style={[styles.label, { marginTop: 10 }]}>Locality / Area</Text>
              <TextInput
                style={styles.input}
                value={localityVal}
                onChangeText={(text) => onChange('locality', text)}
                placeholder="e.g. RS Puram, Gandhipuram"
                placeholderTextColor="#9CA3AF"
              />
              <Text style={[styles.label, { marginTop: 10 }]}>Address / Landmark</Text>
              <TextInput
                style={styles.input}
                value={addressVal}
                onChangeText={(text) => onChange('address', text)}
                placeholder="Door no, Street & Landmark"
                placeholderTextColor="#9CA3AF"
              />
            </View>
          );
        }

        if (field.fieldType === 'social') {
          const links =
            val && typeof val === 'object' && !Array.isArray(val)
              ? (val as Record<string, string>)
              : {};
          return (
            <View key={field.id} style={styles.fieldBlock}>
              <Text style={styles.label}>{labelText}</Text>
              <SocialLinksPicker
                value={links}
                onChange={(next) => onChange(field.fieldKey, next)}
              />
            </View>
          );
        }

        if (field.fieldType === 'project' || field.fieldKey === 'projects') {
          if (uploadFolder === 'business-profiles') {
            if (hideProducts) return null;
            const prods = Array.isArray(values.products)
              ? (values.products as DraftProductItem[])
              : [];
            return (
              <View key={field.id} style={styles.fieldBlock}>
                <ProductsEditor
                  value={prods}
                  onChange={(next) => onChange('products', next)}
                  accessToken={accessToken}
                />
              </View>
            );
          }
          const projs = Array.isArray(val) ? (val as ProfileProjectItem[]) : [];
          return (
            <View key={field.id} style={styles.fieldBlock}>
              <ProjectsEditor
                value={projs}
                onChange={(next) => onChange(field.fieldKey, next)}
                accessToken={accessToken}
                uploadFolder={uploadFolder}
                title={field.label}
              />
            </View>
          );
        }

        if (field.fieldType === 'image') {
          const imgs = Array.isArray(val) ? (val as string[]) : [];
          return (
            <View key={field.id} style={styles.fieldBlock}>
              <Text style={styles.label}>
                {labelText} ({imgs.length}/5)
              </Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.galleryScroll}
              >
                {imgs.map((uri, idx) => (
                  <View key={`${uri}_${idx}`} style={styles.thumbWrap}>
                    <Image source={{ uri }} style={styles.thumbImg} resizeMode="cover" />
                    <TouchableOpacity
                      style={styles.thumbRemove}
                      onPress={() =>
                        onChange(
                          field.fieldKey,
                          imgs.filter((_, i) => i !== idx)
                        )
                      }
                    >
                      <X size={13} color="#FFFFFF" />
                    </TouchableOpacity>
                  </View>
                ))}
                {imgs.length < 5 ? (
                  <TouchableOpacity
                    style={styles.addImgBtn}
                    onPress={() => handlePickImages(field.fieldKey)}
                    disabled={uploadingKey === field.fieldKey}
                  >
                    {uploadingKey === field.fieldKey ? (
                      <ActivityIndicator size="small" color={COLORS.primary} />
                    ) : (
                      <>
                        <ImagePlus size={20} color={COLORS.primary} />
                        <Text style={styles.addImgText}>Add Photo</Text>
                      </>
                    )}
                  </TouchableOpacity>
                ) : null}
              </ScrollView>
            </View>
          );
        }

        if (field.fieldType === 'video') {
          const vids = Array.isArray(val) ? (val as string[]) : [];
          const draft = videoDraftByKey[field.fieldKey] || '';
          const addVideo = () => {
            const trimmed = draft.trim();
            if (!trimmed) return;
            onChange(field.fieldKey, [...vids, trimmed]);
            setVideoDraftByKey((prev) => ({ ...prev, [field.fieldKey]: '' }));
          };
          return (
            <View key={field.id} style={styles.fieldBlock}>
              <Text style={styles.label}>{labelText}</Text>
              <View style={styles.videoInputRow}>
                <TextInput
                  style={[styles.input, { flex: 1 }]}
                  value={draft}
                  onChangeText={(text) =>
                    setVideoDraftByKey((prev) => ({ ...prev, [field.fieldKey]: text }))
                  }
                  placeholder={field.placeholder || 'Paste YouTube / Reel video URL'}
                  autoCapitalize="none"
                  placeholderTextColor="#9CA3AF"
                />
                <TouchableOpacity style={styles.addVideoBtn} onPress={addVideo}>
                  <Plus size={16} color="#FFFFFF" />
                </TouchableOpacity>
              </View>
              {vids.map((v, idx) => (
                <View key={`${v}_${idx}`} style={styles.videoItemRow}>
                  <Video size={14} color={COLORS.primary} />
                  <Text style={styles.videoItemText} numberOfLines={1}>
                    {v}
                  </Text>
                  <TouchableOpacity
                    onPress={() =>
                      onChange(
                        field.fieldKey,
                        vids.filter((_, i) => i !== idx)
                      )
                    }
                  >
                    <Trash2 size={15} color="#DC2626" />
                  </TouchableOpacity>
                </View>
              ))}
            </View>
          );
        }

        // Default: text / date
        const isProfessionField = field.fieldKey === 'profession';
        const professionSuggestions = [
          'Software Developer',
          'Full Stack Developer',
          'UI/UX Designer',
          'Graphic Designer',
          'Photographer',
          'Video Editor',
          'Digital Marketer',
          'Electrician',
          'Plumber',
          'Driver',
          'Student',
        ];
        const currentText = typeof val === 'string' ? val : '';
        return (
          <View key={field.id} style={styles.fieldBlock}>
            <Text style={styles.label}>{labelText}</Text>
            {isProfessionField ? (
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.chipRow}
              >
                {professionSuggestions.map((prof) => {
                  const active = currentText.trim().toLowerCase() === prof.toLowerCase();
                  return (
                    <TouchableOpacity
                      key={prof}
                      style={[styles.chip, active && styles.chipActive]}
                      onPress={() => onChange(field.fieldKey, prof)}
                    >
                      <Text style={[styles.chipText, active && styles.chipTextActive]}>
                        {prof}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            ) : null}
            <TextInput
              style={styles.input}
              value={currentText}
              onChangeText={(text) => onChange(field.fieldKey, text)}
              placeholder={
                field.placeholder ||
                (field.fieldType === 'date'
                  ? 'YYYY-MM-DD'
                  : `Enter ${field.label.toLowerCase()}`)
              }
              placeholderTextColor="#9CA3AF"
            />
          </View>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { gap: 14 },
  fieldBlock: { gap: 6 },
  label: { fontSize: 13, fontWeight: '700', color: '#1F2937' },
  input: {
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: '#111827',
    backgroundColor: '#FFFFFF',
  },
  textArea: { minHeight: 86, textAlignVertical: 'top' },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    backgroundColor: '#F9FAFB',
  },
  chipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  chipText: { fontSize: 12.5, fontWeight: '600', color: '#374151' },
  chipTextActive: { color: '#FFFFFF', fontWeight: '700' },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 6,
  },
  checkboxBox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: '#D1D5DB',
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxBoxActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  checkboxLabel: { fontSize: 13.5, fontWeight: '700', color: '#1F2937' },
  galleryScroll: { gap: 10, paddingVertical: 4 },
  thumbWrap: {
    width: 96,
    height: 96,
    borderRadius: 12,
    overflow: 'hidden',
    position: 'relative',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  thumbImg: { width: '100%', height: '100%' },
  thumbRemove: {
    position: 'absolute',
    top: 4,
    right: 4,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: 'rgba(17, 24, 39, 0.78)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  addImgBtn: {
    width: 96,
    height: 96,
    borderRadius: 12,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: '#FDBA74',
    backgroundColor: '#FFF7ED',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
  },
  addImgText: { fontSize: 11.5, fontWeight: '700', color: COLORS.primary },
  videoInputRow: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  addVideoBtn: {
    width: 42,
    height: 42,
    borderRadius: 10,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  videoItemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  videoItemText: { flex: 1, fontSize: 12.5, color: '#374151' },
  displayCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    gap: 8,
  },
  displayHeading: { fontSize: 15, fontWeight: '800', color: '#111827', marginBottom: 4 },
  displayRow: {
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  displayLabel: { fontSize: 11.5, fontWeight: '700', color: '#6B7280' },
  displayVal: { fontSize: 13.5, fontWeight: '600', color: '#111827', marginTop: 2 },
  videoLinkBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 10,
    backgroundColor: '#FFF7ED',
    borderWidth: 1,
    borderColor: '#FED7AA',
  },
  videoLinkText: { flex: 1, fontSize: 12.5, fontWeight: '700', color: '#9A3412' },
});

interface DynamicFieldStored {
  fieldKey: string;
  label: string;
  fieldType: string;
  value: unknown;
}

export const DynamicFieldsDisplay: React.FC<{
  dynamicFields?: Record<string, unknown> | null;
  portfolioVideos?: string[];
}> = ({ dynamicFields, portfolioVideos }) => {
  const storedList = Array.isArray(dynamicFields?.fields)
    ? (dynamicFields!.fields as DynamicFieldStored[])
    : [];

  const filtered = storedList.filter((item) => {
    if (
      ['location', 'social', 'image', 'video', 'project'].includes(item.fieldType) ||
      ['businessName', 'fullName', 'description', 'contactNumber', 'whatsappNumber', 'projects'].includes(
        item.fieldKey
      )
    ) {
      return false;
    }
    if (Array.isArray(item.value)) return item.value.length > 0;
    if (typeof item.value === 'boolean') return true;
    return String(item.value || '').trim().length > 0;
  });

  const videos =
    portfolioVideos && portfolioVideos.length > 0
      ? portfolioVideos
      : Array.isArray(
            (dynamicFields?.values as Record<string, unknown> | undefined)?.portfolioVideos
          )
        ? ((dynamicFields!.values as Record<string, unknown>).portfolioVideos as string[])
        : [];

  if (filtered.length === 0 && videos.length === 0) return null;

  return (
    <View style={styles.displayCard}>
      {filtered.length > 0 ? (
        <>
          <Text style={styles.displayHeading}>Services & Specifications</Text>
          {filtered.map((item) => {
            const valStr = Array.isArray(item.value)
              ? item.value.join(', ')
              : typeof item.value === 'boolean'
                ? item.value
                  ? 'Yes'
                  : 'No'
                : String(item.value);
            return (
              <View key={item.fieldKey} style={styles.displayRow}>
                <Text style={styles.displayLabel}>{item.label}</Text>
                <Text style={styles.displayVal}>{valStr}</Text>
              </View>
            );
          })}
        </>
      ) : null}

      {videos.length > 0 ? (
        <>
          <Text style={[styles.displayHeading, { marginTop: filtered.length > 0 ? 8 : 0 }]}>
            Portfolio Videos
          </Text>
          {videos.map((v, idx) => (
            <TouchableOpacity
              key={`${v}_${idx}`}
              style={styles.videoLinkBtn}
              onPress={() => Linking.openURL(v).catch(() => {})}
            >
              <Video size={15} color={COLORS.primary} />
              <Text style={styles.videoLinkText} numberOfLines={1}>
                {v}
              </Text>
            </TouchableOpacity>
          ))}
        </>
      ) : null}
    </View>
  );
};
