import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Linking,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Edit3,
  Film,
  Plus,
  Trash2,
  X,
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  BusinessProjectDTO,
  fetchProjectDetail,
  updateBusinessProject,
} from '../api/businessDetailApi';
import { useAuth } from '../context/AuthContext';
import { COLORS, RADIUS, SHADOWS, SPACING } from '../theme/theme';

interface ProjectDetailScreenProps {
  projectId: string;
  onBack: () => void;
}

export const ProjectDetailScreen: React.FC<ProjectDetailScreenProps> = ({
  projectId,
  onBack,
}) => {
  const insets = useSafeAreaInsets();
  const { user, customerToken } = useAuth();

  const [project, setProject] = useState<BusinessProjectDTO | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lightboxImage, setLightboxImage] = useState<string | null>(null);

  const [editVisible, setEditVisible] = useState(false);
  const [descDraft, setDescDraft] = useState('');
  const [newImgUrl, setNewImgUrl] = useState('');
  const [saving, setSaving] = useState(false);

  const reload = useCallback(async () => {
    try {
      const res = await fetchProjectDetail(projectId);
      setProject(res.project);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load project.');
    } finally {
      setLoading(false);
    }
  }, [projectId]);

  useEffect(() => {
    let active = true;
    fetchProjectDetail(projectId)
      .then((res) => {
        if (!active) return;
        setProject(res.project);
        setError(null);
      })
      .catch((err) => {
        if (active) {
          setError(
            err instanceof Error ? err.message : 'Unable to load project.'
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [projectId]);

  const isOwner = Boolean(
    project &&
      user?.id &&
      (project.ownerId === user.id || project.business?.ownerId === user.id)
  );

  const handleSaveProjectUpdates = async () => {
    if (!project || !customerToken) return;
    setSaving(true);
    try {
      const nextImages = [...(project.images || [])];
      if (newImgUrl.trim()) {
        nextImages.push({
          id: `temp-${Date.now()}`,
          projectId: project.id,
          imageUrl: newImgUrl.trim(),
          caption: null,
          sortOrder: nextImages.length,
        });
      }
      await updateBusinessProject(
        project.businessId,
        project.id,
        {
          fullDescription: descDraft.trim(),
          images: nextImages.map((im) => ({
            imageUrl: im.imageUrl,
            caption: im.caption,
          })),
        },
        customerToken
      );
      setNewImgUrl('');
      setEditVisible(false);
      await reload();
    } catch (err) {
      Alert.alert(
        'Update Failed',
        err instanceof Error ? err.message : 'Unable to update project.'
      );
    } finally {
      setSaving(false);
    }
  };

  const handleRemoveGalleryImage = async (imgId: string) => {
    if (!project || !customerToken) return;
    const filtered = (project.images || []).filter((i) => i.id !== imgId);
    try {
      await updateBusinessProject(
        project.businessId,
        project.id,
        {
          images: filtered.map((im) => ({
            imageUrl: im.imageUrl,
            caption: im.caption,
          })),
        },
        customerToken
      );
      await reload();
    } catch (err) {
      Alert.alert(
        'Error',
        err instanceof Error ? err.message : 'Unable to remove image.'
      );
    }
  };

  if (loading) {
    return (
      <View style={[styles.root, { paddingTop: insets.top }]}>
        <View style={styles.header}>
          <TouchableOpacity onPress={onBack} style={styles.backBtn}>
            <ArrowLeft size={20} color={COLORS.textPrimary} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Project Details</Text>
          <View style={styles.spacer} />
        </View>
        <View style={styles.center}>
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
      </View>
    );
  }

  if (error || !project) {
    return (
      <View style={[styles.root, { paddingTop: insets.top }]}>
        <View style={styles.header}>
          <TouchableOpacity onPress={onBack} style={styles.backBtn}>
            <ArrowLeft size={20} color={COLORS.textPrimary} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Project Details</Text>
          <View style={styles.spacer} />
        </View>
        <View style={styles.center}>
          <Text style={styles.errorText}>{error || 'Project not found.'}</Text>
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
        <Text style={styles.headerTitle} numberOfLines={1}>
          {project.title}
        </Text>
        {isOwner ? (
          <TouchableOpacity
            style={styles.editChip}
            onPress={() => {
              setDescDraft(project.fullDescription || project.shortDescription);
              setEditVisible(true);
            }}
          >
            <Edit3 size={14} color={COLORS.primary} />
            <Text style={styles.editChipText}>Manage</Text>
          </TouchableOpacity>
        ) : (
          <View style={styles.spacer} />
        )}
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.body,
          { paddingBottom: insets.bottom + 36 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <TouchableOpacity
          activeOpacity={0.9}
          onPress={() => setLightboxImage(project.coverImageUrl)}
        >
          <Image
            source={{ uri: project.coverImageUrl }}
            style={styles.mainImage}
            resizeMode="cover"
          />
        </TouchableOpacity>

        <View style={styles.card}>
          <View style={styles.badgeRow}>
            <View style={styles.catBadge}>
              <Text style={styles.catBadgeText}>{project.category}</Text>
            </View>
            {project.status ? (
              <View style={styles.statusBadge}>
                <CheckCircle2 size={12} color="#166534" />
                <Text style={styles.statusText}>{project.status}</Text>
              </View>
            ) : null}
          </View>

          <Text style={styles.title}>{project.title}</Text>

          {project.completionDate ? (
            <View style={styles.dateRow}>
              <Calendar size={14} color={COLORS.textMuted} />
              <Text style={styles.dateText}>
                Completed: {project.completionDate}
              </Text>
            </View>
          ) : null}

          <Text style={styles.description}>
            {project.fullDescription || project.shortDescription}
          </Text>
        </View>

        {project.servicesUsed?.length ? (
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Services Used</Text>
            <View style={styles.chipWrap}>
              {project.servicesUsed.map((srv, i) => (
                <View key={i} style={styles.serviceChip}>
                  <Text style={styles.serviceChipText}>{srv}</Text>
                </View>
              ))}
            </View>
          </View>
        ) : null}

        {project.videoUrl ? (
          <TouchableOpacity
            style={styles.videoCard}
            onPress={() => Linking.openURL(project.videoUrl!).catch(() => {})}
          >
            <Film size={22} color="#FFFFFF" />
            <Text style={styles.videoCardText}>Watch Project Video</Text>
          </TouchableOpacity>
        ) : null}

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>
            Project Gallery ({project.images?.length || 0})
          </Text>
          {project.images?.length ? (
            <View style={styles.galleryGrid}>
              {project.images.map((img) => (
                <View key={img.id} style={styles.galleryTile}>
                  <TouchableOpacity
                    style={{ flex: 1 }}
                    onPress={() => setLightboxImage(img.imageUrl)}
                  >
                    <Image
                      source={{ uri: img.imageUrl }}
                      style={styles.galleryImg}
                      resizeMode="cover"
                    />
                  </TouchableOpacity>
                  {isOwner ? (
                    <TouchableOpacity
                      style={styles.removeImgBtn}
                      onPress={() => handleRemoveGalleryImage(img.id)}
                    >
                      <Trash2 size={13} color="#FFFFFF" />
                    </TouchableOpacity>
                  ) : null}
                </View>
              ))}
            </View>
          ) : (
            <Text style={styles.muted}>No additional project images yet.</Text>
          )}
        </View>
      </ScrollView>

      {/* Fullscreen Image Lightbox */}
      <Modal
        visible={Boolean(lightboxImage)}
        transparent
        animationType="fade"
        onRequestClose={() => setLightboxImage(null)}
      >
        <View style={styles.lightboxBackdrop}>
          <TouchableOpacity
            style={styles.lightboxClose}
            onPress={() => setLightboxImage(null)}
          >
            <X size={24} color="#FFFFFF" />
          </TouchableOpacity>
          {lightboxImage ? (
            <Image
              source={{ uri: lightboxImage }}
              style={styles.lightboxImg}
              resizeMode="contain"
            />
          ) : null}
        </View>
      </Modal>

      {/* Owner Edit Project Modal */}
      <Modal
        visible={editVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setEditVisible(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.sectionTitle}>Manage Project</Text>
              <TouchableOpacity onPress={() => setEditVisible(false)}>
                <X size={20} color={COLORS.textPrimary} />
              </TouchableOpacity>
            </View>

            <Text style={styles.label}>Project Description</Text>
            <TextInput
              style={[styles.input, { minHeight: 90, textAlignVertical: 'top' }]}
              value={descDraft}
              onChangeText={setDescDraft}
              multiline
            />

            <Text style={styles.label}>Add Gallery Image URL</Text>
            <TextInput
              style={styles.input}
              value={newImgUrl}
              onChangeText={setNewImgUrl}
              placeholder="https://..."
              autoCapitalize="none"
            />

            <TouchableOpacity
              style={styles.saveBtn}
              onPress={handleSaveProjectUpdates}
              disabled={saving}
            >
              {saving ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <>
                  <Plus size={16} color="#FFFFFF" />
                  <Text style={styles.saveBtnText}>Save Changes</Text>
                </>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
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
  headerTitle: {
    flex: 1,
    textAlign: 'center',
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginHorizontal: 8,
  },
  spacer: { width: 38 },
  editChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.primaryLight,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: RADIUS.pill,
  },
  editChipText: { fontSize: 12, fontWeight: '700', color: COLORS.primary },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  errorText: { fontSize: 14, color: '#B91C1C' },
  body: { padding: SPACING.lg, gap: SPACING.md },
  mainImage: {
    width: '100%',
    height: 230,
    borderRadius: RADIUS.xl,
    backgroundColor: COLORS.borderLight,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.xl,
    padding: SPACING.lg,
    gap: 10,
    ...SHADOWS.subtle,
  },
  badgeRow: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  catBadge: {
    backgroundColor: COLORS.primaryLight,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADIUS.pill,
  },
  catBadgeText: { fontSize: 11.5, fontWeight: '700', color: COLORS.primary },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADIUS.pill,
  },
  statusText: { fontSize: 11.5, fontWeight: '700', color: '#166534' },
  title: { fontSize: 20, fontWeight: '800', color: COLORS.textPrimary },
  dateRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  dateText: { fontSize: 12.5, color: COLORS.textMuted, fontWeight: '600' },
  description: { fontSize: 14, lineHeight: 21, color: COLORS.textSecondary },
  sectionTitle: { fontSize: 15, fontWeight: '700', color: COLORS.textPrimary },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  serviceChip: {
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: RADIUS.pill,
  },
  serviceChipText: { fontSize: 12, fontWeight: '600', color: COLORS.textPrimary },
  videoCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#111827',
    borderRadius: RADIUS.lg,
    paddingVertical: 14,
  },
  videoCardText: { color: '#FFFFFF', fontSize: 14, fontWeight: '700' },
  galleryGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  galleryTile: {
    width: '48%',
    aspectRatio: 1.15,
    borderRadius: RADIUS.md,
    overflow: 'hidden',
    position: 'relative',
    backgroundColor: COLORS.background,
  },
  galleryImg: { width: '100%', height: '100%' },
  removeImgBtn: {
    position: 'absolute',
    top: 6,
    right: 6,
    backgroundColor: 'rgba(220,38,38,0.88)',
    padding: 6,
    borderRadius: RADIUS.pill,
  },
  muted: { fontSize: 13, color: COLORS.textMuted },
  lightboxBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.92)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  lightboxClose: {
    position: 'absolute',
    top: 46,
    right: 20,
    zIndex: 10,
    padding: 8,
  },
  lightboxImg: { width: '94%', height: '75%' },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.65)',
    justifyContent: 'center',
    padding: SPACING.lg,
  },
  modalCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.xl,
    padding: SPACING.lg,
    gap: 10,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  label: { fontSize: 12, fontWeight: '600', color: COLORS.textSecondary },
  input: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: COLORS.background,
    color: COLORS.textPrimary,
  },
  saveBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.md,
    paddingVertical: 12,
    marginTop: 6,
  },
  saveBtnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 14 },
});
