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
import { PortfolioMemoryItem } from '../utils/portfolioCategoryHelpers';

const MAX_MEMORIES = 5;

interface PortfolioMemoriesEditorProps {
  memories: PortfolioMemoryItem[];
  onChange: (next: PortfolioMemoryItem[]) => void;
  accessToken: string | null;
}

export const PortfolioMemoriesEditor: React.FC<PortfolioMemoriesEditorProps> = ({
  memories,
  onChange,
  accessToken,
}) => {
  const [titleInput, setTitleInput] = useState('');
  const [yearInput, setYearInput] = useState('');
  const [descInput, setDescInput] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  const pickAndUpload = async (replaceId?: string) => {
    if (!accessToken) {
      setError('Please sign in to upload memory images.');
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
      if (replaceId) {
        onChange(
          memories.map((m) => (m.id === replaceId ? { ...m, imageUrl: uploaded.url } : m))
        );
      } else {
        setImageUrl(uploaded.url);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to upload image.');
    } finally {
      setUploading(false);
    }
  };

  const handleSaveMemory = () => {
    setError('');
    if (!titleInput.trim() && !descInput.trim() && !imageUrl) {
      setError('Please enter a memory title, description, or upload a photo.');
      return;
    }
    if (editingId) {
      onChange(
        memories.map((m) =>
          m.id === editingId
            ? {
                ...m,
                imageUrl: imageUrl || undefined,
                title: titleInput.trim() || undefined,
                year: yearInput.trim() || undefined,
                description: descInput.trim() || undefined,
              }
            : m
        )
      );
      setEditingId(null);
    } else {
      if (memories.length >= MAX_MEMORIES) {
        setError(`Maximum ${MAX_MEMORIES} memories allowed.`);
        return;
      }
      onChange([
        ...memories,
        {
          id: `mem-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          imageUrl: imageUrl || undefined,
          title: titleInput.trim() || undefined,
          year: yearInput.trim() || undefined,
          description: descInput.trim() || undefined,
        },
      ]);
    }
    setImageUrl('');
    setTitleInput('');
    setYearInput('');
    setDescInput('');
  };

  const atLimit = memories.length >= MAX_MEMORIES && !editingId;

  return (
    <View style={styles.wrap}>
      <Text style={styles.sectionTitle}>
        Our Memories ({memories.length}/{MAX_MEMORIES})
      </Text>

      {memories.map((mem, idx) => (
        <View key={mem.id} style={styles.memCard}>
          {mem.imageUrl ? (
            <Image source={{ uri: mem.imageUrl }} style={styles.thumb} resizeMode="cover" />
          ) : null}
          <View style={{ flex: 1, gap: 2 }}>
            <Text style={styles.memTitle} numberOfLines={1}>
              {mem.title || `Memory ${idx + 1}`}{mem.year ? ` (${mem.year})` : ''}
            </Text>
            {mem.description ? (
              <Text style={styles.memDesc} numberOfLines={2}>
                {mem.description}
              </Text>
            ) : null}
            <View style={styles.memActions}>
              <TouchableOpacity
                onPress={() => pickAndUpload(mem.id)}
                style={styles.smallBtn}
              >
                <Text style={styles.smallBtnText}>
                  {mem.imageUrl ? 'Replace Photo' : 'Add Photo'}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => {
                  setEditingId(mem.id);
                  setImageUrl(mem.imageUrl || '');
                  setTitleInput(mem.title || '');
                  setYearInput(mem.year || '');
                  setDescInput(mem.description || '');
                }}
                style={styles.iconBtn}
              >
                <Edit3 size={14} color={COLORS.primary} />
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => {
                  onChange(memories.filter((m) => m.id !== mem.id));
                  if (editingId === mem.id) {
                    setEditingId(null);
                    setImageUrl('');
                    setTitleInput('');
                    setYearInput('');
                    setDescInput('');
                  }
                }}
                style={styles.iconBtn}
              >
                <Trash2 size={14} color="#DC2626" />
              </TouchableOpacity>
            </View>
          </View>
        </View>
      ))}

      {!atLimit && (
        <View style={styles.editorBox}>
          <TouchableOpacity
            onPress={() => pickAndUpload()}
            style={styles.uploadBtn}
            disabled={uploading}
          >
            {uploading ? (
              <ActivityIndicator size="small" color={COLORS.primary} />
            ) : (
              <ImagePlus size={16} color={COLORS.primary} />
            )}
            <Text style={styles.uploadBtnText}>
              {imageUrl ? 'Change Selected Photo ✓' : 'Select Memory Photo (optional)'}
            </Text>
          </TouchableOpacity>

          <TextInput
            style={styles.input}
            value={titleInput}
            onChangeText={setTitleInput}
            placeholder="Memory Title (e.g. First Meeting)"
            placeholderTextColor={COLORS.textMuted}
          />
          <TextInput
            style={styles.input}
            value={yearInput}
            onChangeText={setYearInput}
            placeholder="Year or Date (e.g. 2021)"
            placeholderTextColor={COLORS.textMuted}
          />
          <TextInput
            style={[styles.input, styles.textArea]}
            value={descInput}
            onChangeText={setDescInput}
            placeholder="Memory Description (optional)"
            placeholderTextColor={COLORS.textMuted}
            multiline
          />
          <TouchableOpacity onPress={handleSaveMemory} style={styles.addBtn}>
            <Plus size={15} color="#FFFFFF" />
            <Text style={styles.addBtnText}>
              {editingId ? 'Update Memory' : 'Add Memory'}
            </Text>
          </TouchableOpacity>
        </View>
      )}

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
  sectionTitle: {
    fontSize: 13.5,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  memCard: {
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
    width: 60,
    height: 60,
    borderRadius: RADIUS.sm,
    backgroundColor: COLORS.borderLight,
  },
  memTitle: { fontSize: 13, fontWeight: '700', color: COLORS.textPrimary },
  memDesc: { fontSize: 11.5, color: COLORS.textSecondary },
  memActions: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 4 },
  smallBtn: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.primaryLight,
  },
  smallBtnText: { fontSize: 11, fontWeight: '700', color: COLORS.primary },
  iconBtn: { padding: 4 },
  editorBox: { gap: 8, marginTop: 4 },
  uploadBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 9,
    borderRadius: RADIUS.sm,
    borderWidth: 1,
    borderColor: '#FDBA74',
    backgroundColor: '#FFF7ED',
  },
  uploadBtnText: { fontSize: 12.5, fontWeight: '700', color: COLORS.primary },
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
