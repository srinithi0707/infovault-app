import React, { useState } from 'react';
import {
  ActivityIndicator,
  Image,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Edit3, ImagePlus, Plus, Trash2 } from 'lucide-react-native';
import { uploadImageApi } from '../api/backendApi';
import { COLORS, RADIUS } from '../theme/theme';
import { CompanyServiceItem } from '../utils/portfolioCategoryHelpers';

interface CompanyServicesEditorProps {
  services: CompanyServiceItem[];
  onChange: (next: CompanyServiceItem[]) => void;
  accessToken: string | null;
}

export const CompanyServicesEditor: React.FC<CompanyServicesEditorProps> = ({
  services,
  onChange,
  accessToken,
}) => {
  const [nameInput, setNameInput] = useState('');
  const [descInput, setDescInput] = useState('');
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  const pickImage = async () => {
    if (!accessToken) {
      setError('Please sign in to upload a service image.');
      return;
    }
    setError('');
    try {
      const res = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        quality: 0.85,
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
        'portfolio-profiles',
        accessToken
      );
      setImageUrl(uploaded.url);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to upload image.');
    } finally {
      setUploading(false);
    }
  };

  const handleSave = () => {
    setError('');
    if (!nameInput.trim()) {
      setError('Service name is required.');
      return;
    }
    if (editingId) {
      onChange(
        services.map((s) =>
          s.id === editingId
            ? {
                ...s,
                name: nameInput.trim(),
                description: descInput.trim() || undefined,
                imageUrl: imageUrl || null,
              }
            : s
        )
      );
      setEditingId(null);
    } else {
      onChange([
        ...services,
        {
          id: `csvc-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          name: nameInput.trim(),
          description: descInput.trim() || undefined,
          imageUrl: imageUrl || null,
        },
      ]);
    }
    setNameInput('');
    setDescInput('');
    setImageUrl(null);
  };

  return (
    <View style={styles.wrap}>
      <Text style={styles.sectionTitle}>Services Provided ({services.length})</Text>

      {services.map((svc) => (
        <View key={svc.id} style={styles.card}>
          {svc.imageUrl ? (
            <Image source={{ uri: svc.imageUrl }} style={styles.thumb} resizeMode="cover" />
          ) : null}
          <View style={{ flex: 1, gap: 2 }}>
            <Text style={styles.svcName}>{svc.name}</Text>
            {svc.description ? (
              <Text style={styles.svcDesc} numberOfLines={2}>
                {svc.description}
              </Text>
            ) : null}
          </View>
          <View style={styles.actions}>
            <TouchableOpacity
              onPress={() => {
                setEditingId(svc.id);
                setNameInput(svc.name);
                setDescInput(svc.description || '');
                setImageUrl(svc.imageUrl || null);
              }}
              style={styles.iconBtn}
            >
              <Edit3 size={14} color={COLORS.primary} />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => {
                onChange(services.filter((s) => s.id !== svc.id));
                if (editingId === svc.id) {
                  setEditingId(null);
                  setNameInput('');
                  setDescInput('');
                  setImageUrl(null);
                }
              }}
              style={styles.iconBtn}
            >
              <Trash2 size={14} color="#DC2626" />
            </TouchableOpacity>
          </View>
        </View>
      ))}

      <View style={styles.editorBox}>
        <TextInput
          style={styles.input}
          value={nameInput}
          onChangeText={setNameInput}
          placeholder="Service Name * (e.g. Cloud Migration)"
          placeholderTextColor={COLORS.textMuted}
        />
        <TextInput
          style={[styles.input, styles.textArea]}
          value={descInput}
          onChangeText={setDescInput}
          placeholder="Service Description"
          placeholderTextColor={COLORS.textMuted}
          multiline
        />
        <TouchableOpacity
          onPress={pickImage}
          style={styles.uploadBtn}
          disabled={uploading}
        >
          {uploading ? (
            <ActivityIndicator size="small" color={COLORS.primary} />
          ) : (
            <ImagePlus size={15} color={COLORS.primary} />
          )}
          <Text style={styles.uploadBtnText}>
            {imageUrl ? 'Service Image Uploaded ✓' : 'Optional Service Image'}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={handleSave} style={styles.addBtn}>
          <Plus size={15} color="#FFFFFF" />
          <Text style={styles.addBtnText}>
            {editingId ? 'Update Service' : 'Add Service'}
          </Text>
        </TouchableOpacity>
      </View>

      {error ? <Text style={styles.errorText}>{error}</Text> : null}
    </View>
  );
};

const styles = StyleSheet.create({
  wrap: {
    marginTop: 6,
    marginBottom: 10,
    padding: 12,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: '#FFFBF7',
    gap: 8,
  },
  sectionTitle: { fontSize: 13.5, fontWeight: '800', color: COLORS.textPrimary },
  card: {
    flexDirection: 'row',
    gap: 10,
    padding: 8,
    borderRadius: RADIUS.sm,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
  },
  thumb: {
    width: 48,
    height: 48,
    borderRadius: RADIUS.sm,
    backgroundColor: COLORS.borderLight,
  },
  svcName: { fontSize: 13, fontWeight: '700', color: COLORS.textPrimary },
  svcDesc: { fontSize: 11.5, color: COLORS.textSecondary },
  actions: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  iconBtn: { padding: 4 },
  editorBox: { gap: 8, marginTop: 4 },
  input: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.sm,
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontSize: 13,
    color: COLORS.textPrimary,
  },
  textArea: { minHeight: 58, textAlignVertical: 'top' },
  uploadBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 8,
    borderRadius: RADIUS.sm,
    borderWidth: 1,
    borderColor: '#FDBA74',
    backgroundColor: '#FFF7ED',
  },
  uploadBtnText: { fontSize: 12, fontWeight: '700', color: COLORS.primary },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: COLORS.primary,
    paddingVertical: 9,
    borderRadius: RADIUS.pill,
  },
  addBtnText: { color: '#FFFFFF', fontSize: 12.5, fontWeight: '800' },
  errorText: { color: '#DC2626', fontSize: 12, fontWeight: '600' },
});
