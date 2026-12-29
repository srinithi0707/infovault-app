import React, { useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Linking,
  Modal,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import {
  Edit3,
  ExternalLink,
  FolderKanban,
  Globe,
  ImagePlus,
  Plus,
  Trash2,
  X,
} from 'lucide-react-native';
import { uploadImageApi } from '../api/backendApi';
import { COLORS, SHADOWS } from '../theme/theme';

export interface ProfileProjectItem {
  name: string;
  imageUrl?: string | null;
  websiteUrl?: string | null;
  githubUrl?: string | null;
  category?: string | null;
  technologies?: string[];
  description?: string | null;
}

const MAX_PROJECTS = 5;

interface ProjectsEditorProps {
  value: ProfileProjectItem[];
  onChange: (next: ProfileProjectItem[]) => void;
  accessToken: string | null;
  uploadFolder: 'business-profiles' | 'portfolio-profiles';
  title?: string;
  unlimited?: boolean;
}

export const ProjectsEditor: React.FC<ProjectsEditorProps> = ({
  value,
  onChange,
  accessToken,
  uploadFolder,
  title = 'Achievements',
  unlimited = false,
}) => {
  const [modalOpen, setModalOpen] = useState(false);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [name, setName] = useState('');
  const [category, setCategory] = useState('');
  const [techText, setTechText] = useState('');
  const [websiteUrl, setWebsiteUrl] = useState('');
  const [githubUrl, setGithubUrl] = useState('');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [err, setErr] = useState('');

  const handlePickImage = async () => {
    if (!accessToken) {
      setErr('Please sign in to upload a project image.');
      return;
    }
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: false,
        quality: 0.85,
        exif: false,
        base64: true,
      });
      if (result.canceled || !result.assets?.[0]) return;
      const asset = result.assets[0];
      setUploading(true);
      setErr('');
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
      setImageUrl(uploaded.url);
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Unable to upload project image.');
    } finally {
      setUploading(false);
    }
  };

  const openAddModal = () => {
    setEditingIndex(null);
    setName('');
    setCategory('');
    setTechText('');
    setWebsiteUrl('');
    setGithubUrl('');
    setDescription('');
    setImageUrl(null);
    setErr('');
    setModalOpen(true);
  };

  const openEditModal = (idx: number) => {
    const p = value[idx];
    if (!p) return;
    setEditingIndex(idx);
    setName(p.name || '');
    setCategory(p.category || '');
    setTechText(Array.isArray(p.technologies) ? p.technologies.join(', ') : '');
    setWebsiteUrl(p.websiteUrl || '');
    setGithubUrl(p.githubUrl || '');
    setDescription(p.description || '');
    setImageUrl(p.imageUrl || null);
    setErr('');
    setModalOpen(true);
  };

  const handleSave = () => {
    setErr('');
    if (editingIndex === null && !unlimited && value.length >= MAX_PROJECTS) {
      setErr(`Maximum ${MAX_PROJECTS} projects allowed.`);
      return;
    }
    if (name.trim().length < 2) {
      setErr('Project title is required.');
      return;
    }
    const nextItem: ProfileProjectItem = {
      name: name.trim(),
      imageUrl: imageUrl || null,
      category: category.trim() || null,
      technologies: techText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      websiteUrl: websiteUrl.trim() || null,
      githubUrl: githubUrl.trim() || null,
      description: description.trim() || null,
    };
    if (editingIndex !== null) {
      onChange(value.map((p, i) => (i === editingIndex ? nextItem : p)));
    } else {
      const next = [...value, nextItem];
      onChange(unlimited ? next : next.slice(0, MAX_PROJECTS));
    }
    setEditingIndex(null);
    setName('');
    setCategory('');
    setTechText('');
    setWebsiteUrl('');
    setGithubUrl('');
    setDescription('');
    setImageUrl(null);
    setModalOpen(false);
  };

  const handleRemove = (index: number) => {
    onChange(value.filter((_, i) => i !== index));
  };

  const canAddMore = unlimited || value.length < MAX_PROJECTS;

  return (
    <View style={styles.wrap}>
      <View style={styles.headerRow}>
        <Text style={styles.sectionTitle}>
          {title} ({unlimited ? value.length : `${value.length}/${MAX_PROJECTS}`})
        </Text>
        {canAddMore ? (
          <TouchableOpacity
            style={styles.addBtn}
            onPress={openAddModal}
            activeOpacity={0.85}
          >
            <Plus size={14} color="#FFFFFF" />
            <Text style={styles.addBtnText}>Add Achievement</Text>
          </TouchableOpacity>
        ) : null}
      </View>
      <Text style={styles.hintText}>
        {unlimited
          ? 'Add achievements with title, image, URL & description.'
          : `Add up to ${MAX_PROJECTS} achievements with title, image, link & description.`}
      </Text>

      {value.map((proj, idx) => (
        <View key={`${proj.name}_${idx}`} style={styles.editorCard}>
          {proj.imageUrl ? (
            <Image
              source={{ uri: proj.imageUrl }}
              style={styles.editorThumb}
              resizeMode="cover"
            />
          ) : (
            <View style={styles.editorThumbFallback}>
              <FolderKanban size={20} color={COLORS.primary} />
            </View>
          )}
          <View style={{ flex: 1 }}>
            <Text style={styles.projName} numberOfLines={1}>
              {proj.name}
            </Text>
            {proj.category ? (
              <Text style={styles.projUrl} numberOfLines={1}>
                {proj.category}
              </Text>
            ) : null}
            {proj.description ? (
              <Text style={styles.projDesc} numberOfLines={2}>
                {proj.description}
              </Text>
            ) : null}
          </View>
          <TouchableOpacity
            onPress={() => openEditModal(idx)}
            style={[styles.removeBtn, { marginRight: 4 }]}
          >
            <Edit3 size={15} color={COLORS.primary} />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => handleRemove(idx)}
            style={styles.removeBtn}
          >
            <Trash2 size={16} color="#DC2626" />
          </TouchableOpacity>
        </View>
      ))}

      <Modal
        visible={modalOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setModalOpen(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {editingIndex !== null
                  ? 'Edit Project'
                  : unlimited
                    ? 'Add Project'
                    : `Add Project (${value.length + 1}/${MAX_PROJECTS})`}
              </Text>
              <TouchableOpacity onPress={() => setModalOpen(false)}>
                <X size={20} color="#111827" />
              </TouchableOpacity>
            </View>

            {err ? <Text style={styles.errText}>{err}</Text> : null}

            <TouchableOpacity
              style={styles.imgPickerBox}
              onPress={handlePickImage}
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
                  <Text style={styles.imgPlaceholderText}>Upload Project Image</Text>
                </View>
              )}
            </TouchableOpacity>

            <Text style={styles.label}>Project Title *</Text>
            <TextInput
              style={styles.input}
              value={name}
              onChangeText={setName}
              placeholder="e.g. Store Billing App / Portfolio Site"
              placeholderTextColor="#9CA3AF"
            />

            {unlimited ? (
              <>
                <Text style={styles.label}>Project Category (optional)</Text>
                <TextInput
                  style={styles.input}
                  value={category}
                  onChangeText={setCategory}
                  placeholder="e.g. Web App, Mobile App, AI/ML"
                  placeholderTextColor="#9CA3AF"
                />

                <Text style={styles.label}>Technologies Used (comma separated)</Text>
                <TextInput
                  style={styles.input}
                  value={techText}
                  onChangeText={setTechText}
                  placeholder="e.g. React Native, Node.js, PostgreSQL"
                  placeholderTextColor="#9CA3AF"
                />
              </>
            ) : null}

            <Text style={styles.label}>Website / Project URL (optional)</Text>
            <TextInput
              style={styles.input}
              value={websiteUrl}
              onChangeText={setWebsiteUrl}
              placeholder="https://example.com"
              autoCapitalize="none"
              keyboardType="url"
              placeholderTextColor="#9CA3AF"
            />

            {unlimited ? (
              <>
                <Text style={styles.label}>GitHub URL (optional)</Text>
                <TextInput
                  style={styles.input}
                  value={githubUrl}
                  onChangeText={setGithubUrl}
                  placeholder="https://github.com/username/repo"
                  autoCapitalize="none"
                  keyboardType="url"
                  placeholderTextColor="#9CA3AF"
                />
              </>
            ) : null}

            <Text style={styles.label}>Project Description</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              value={description}
              onChangeText={setDescription}
              placeholder="Describe what you built, features, or tools used..."
              placeholderTextColor="#9CA3AF"
              multiline
            />

            <TouchableOpacity
              style={styles.saveBtn}
              onPress={handleSave}
              activeOpacity={0.85}
            >
              <Text style={styles.saveBtnText}>Save Project</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
};

export const ProjectsDisplay: React.FC<{
  projects?: ProfileProjectItem[] | null;
  title?: string;
}> = ({ projects, title = 'Projects' }) => {
  const list = Array.isArray(projects) ? projects.filter((p) => p?.name) : [];
  if (list.length === 0) return null;

  const openUrl = (raw: string) => {
    const trimmed = raw.trim();
    const target = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
    Linking.openURL(target).catch(() => {});
  };

  return (
    <View style={styles.displayWrap}>
      <View style={styles.displayHeader}>
        <FolderKanban size={17} color={COLORS.primary} />
        <Text style={styles.displayTitle}>
          {title} ({list.length})
        </Text>
      </View>

      {list.map((proj, idx) => (
        <View key={`${proj.name}_${idx}`} style={styles.projectCard}>
          {proj.imageUrl ? (
            <Image
              source={{ uri: proj.imageUrl }}
              style={styles.projectCardImg}
              resizeMode="cover"
            />
          ) : null}
          <View style={styles.projectCardBody}>
            <Text style={styles.projectCardName}>{proj.name}</Text>
            {proj.category ? (
              <Text style={styles.projUrl}>{proj.category}</Text>
            ) : null}
            {proj.description ? (
              <Text style={styles.projectCardDesc}>{proj.description}</Text>
            ) : null}
            {Array.isArray(proj.technologies) && proj.technologies.length > 0 ? (
              <Text style={styles.projUrl}>
                Tech: {proj.technologies.join(' • ')}
              </Text>
            ) : null}
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              {proj.websiteUrl ? (
                <TouchableOpacity
                  style={styles.visitBtn}
                  onPress={() => openUrl(proj.websiteUrl!)}
                  activeOpacity={0.8}
                >
                  <Globe size={14} color={COLORS.primary} />
                  <Text style={styles.visitBtnText}>Visit Website</Text>
                  <ExternalLink size={13} color={COLORS.primary} />
                </TouchableOpacity>
              ) : null}
              {proj.githubUrl ? (
                <TouchableOpacity
                  style={styles.visitBtn}
                  onPress={() => openUrl(proj.githubUrl!)}
                  activeOpacity={0.8}
                >
                  <ExternalLink size={13} color={COLORS.primary} />
                  <Text style={styles.visitBtnText}>GitHub</Text>
                </TouchableOpacity>
              ) : null}
            </View>
          </View>
        </View>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  wrap: { gap: 8 },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 8,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#111827',
    flex: 1,
    minWidth: 140,
    flexShrink: 1,
  },
  hintText: { fontSize: 12, color: '#6B7280' },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: COLORS.primary,
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: 10,
    flexShrink: 0,
  },
  addBtnText: { fontSize: 12, fontWeight: '800', color: '#FFFFFF' },
  editorCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    padding: 10,
  },
  editorThumb: { width: 56, height: 56, borderRadius: 10 },
  editorThumbFallback: {
    width: 56,
    height: 56,
    borderRadius: 10,
    backgroundColor: '#FFF7ED',
    alignItems: 'center',
    justifyContent: 'center',
  },
  projName: { fontSize: 14, fontWeight: '800', color: '#111827' },
  projDesc: { fontSize: 12, color: '#4B5563', marginTop: 2 },
  projUrl: { fontSize: 11.5, color: COLORS.primary, marginTop: 2 },
  removeBtn: { padding: 6 },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(17, 24, 39, 0.5)',
    justifyContent: 'flex-end',
  },
  modalCard: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    gap: 10,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  modalTitle: { fontSize: 17, fontWeight: '800', color: '#111827' },
  errText: { fontSize: 12.5, fontWeight: '600', color: '#DC2626' },
  imgPickerBox: {
    height: 130,
    borderRadius: 12,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: '#FDBA74',
    backgroundColor: '#FFF7ED',
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pickedImg: { width: '100%', height: '100%' },
  imgPlaceholder: { alignItems: 'center', gap: 6 },
  imgPlaceholderText: { fontSize: 13, fontWeight: '700', color: COLORS.primary },
  label: { fontSize: 12.5, fontWeight: '700', color: '#374151' },
  input: {
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 9,
    fontSize: 14,
    color: '#111827',
    backgroundColor: '#FFFFFF',
  },
  textArea: { minHeight: 74, textAlignVertical: 'top' },
  saveBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: 12,
    paddingVertical: 13,
    alignItems: 'center',
    marginTop: 4,
  },
  saveBtnText: { fontSize: 14.5, fontWeight: '800', color: '#FFFFFF' },
  displayWrap: { gap: 10 },
  displayHeader: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  displayTitle: { fontSize: 15.5, fontWeight: '800', color: '#111827' },
  projectCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    overflow: 'hidden',
    ...SHADOWS.card,
  },
  projectCardImg: { width: '100%', height: 200, backgroundColor: '#F9FAFB' },
  projectCardBody: { padding: 14, gap: 6 },
  projectCardName: { fontSize: 15.5, fontWeight: '800', color: '#111827' },
  projectCardDesc: { fontSize: 13, color: '#4B5563', lineHeight: 19 },
  visitBtn: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 4,
    backgroundColor: '#FFF7ED',
    borderWidth: 1,
    borderColor: '#FED7AA',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
  },
  visitBtnText: { fontSize: 12.5, fontWeight: '800', color: COLORS.primary },
});
