import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import {
  Calendar,
  Edit3,
  ImagePlus,
  Plus,
  Trash2,
  X,
} from 'lucide-react-native';
import {
  addPortfolioPostApi,
  deletePortfolioPostApi,
  updatePortfolioPostApi,
  uploadImageApi,
} from '../api/backendApi';
import {
  ALLOWED_POSTER_MIME_TYPES,
  MAX_CAREER_PROFILE_POSTS,
} from '../data/careerHubCategories';
import { CareerProfilePost } from '../data/careerProfiles';
import { COLORS, RADIUS, SHADOWS, SPACING } from '../theme/theme';

interface CareerProfilePostsSectionProps {
  profileId: string;
  profileName: string;
  profileAvatar?: string;
  posts: CareerProfilePost[];
  isOwner: boolean;
  accessToken: string | null;
  onPostsUpdated: (nextPosts: CareerProfilePost[]) => void;
}

export const CareerProfilePostsSection: React.FC<
  CareerProfilePostsSectionProps
> = ({
  profileId,
  profileName,
  profileAvatar,
  posts,
  isOwner,
  accessToken,
  onPostsUpdated,
}) => {
  const [modalOpen, setModalOpen] = useState(false);
  const [editingPost, setEditingPost] = useState<CareerProfilePost | null>(null);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [imgDims, setImgDims] = useState<{ width?: number; height?: number }>({});
  const [caption, setCaption] = useState('');
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const atLimit = posts.length >= MAX_CAREER_PROFILE_POSTS;

  const openCreateModal = () => {
    if (atLimit) {
      Alert.alert(
        'Post Limit Reached',
        `You already have ${MAX_CAREER_PROFILE_POSTS} active posts. Please delete an existing post before adding another.`
      );
      return;
    }
    setEditingPost(null);
    setImageUrl(null);
    setImgDims({});
    setCaption('');
    setErrorMsg('');
    setModalOpen(true);
  };

  const openEditModal = (post: CareerProfilePost) => {
    setEditingPost(post);
    setImageUrl(post.imageUrl);
    setImgDims({ width: post.width, height: post.height });
    setCaption(post.caption || '');
    setErrorMsg('');
    setModalOpen(true);
  };

  const handlePickImage = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [4, 5],
        quality: 0.9,
        base64: true,
      });
      if (result.canceled || !result.assets?.[0]) return;
      const asset = result.assets[0];

      if (
        asset.mimeType &&
        !ALLOWED_POSTER_MIME_TYPES.includes(asset.mimeType.toLowerCase())
      ) {
        setErrorMsg('Please select a JPG, JPEG, PNG, or WebP image.');
        return;
      }

      setErrorMsg('');
      setImgDims({ width: asset.width, height: asset.height });

      if (accessToken) {
        setUploading(true);
        try {
          const uploaded = await uploadImageApi(
            {
              uri: asset.uri,
              base64: asset.base64,
              fileName: asset.fileName,
              mimeType: asset.mimeType,
            },
            'documents',
            accessToken
          );
          setImageUrl(uploaded.url);
          return;
        } finally {
          setUploading(false);
        }
      }

      setImageUrl(
        asset.base64
          ? `data:${asset.mimeType || 'image/jpeg'};base64,${asset.base64}`
          : asset.uri
      );
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to upload image.');
    }
  };

  const handleSave = async () => {
    if (!accessToken) {
      setErrorMsg('Please sign in to manage posts.');
      return;
    }
    if (!imageUrl) {
      setErrorMsg('Please select a 4:5 portrait poster image.');
      return;
    }
    setSaving(true);
    setErrorMsg('');
    try {
      if (editingPost) {
        const res = await updatePortfolioPostApi(
          profileId,
          editingPost.id,
          {
            imageUrl,
            caption: caption.trim(),
            width: imgDims.width,
            height: imgDims.height,
          },
          accessToken
        );
        onPostsUpdated((res.portfolioProfile.portfolioDetails?.posts as CareerProfilePost[]) || []);
      } else {
        const res = await addPortfolioPostApi(
          profileId,
          {
            imageUrl,
            caption: caption.trim(),
            width: imgDims.width,
            height: imgDims.height,
          },
          accessToken
        );
        onPostsUpdated((res.portfolioProfile.portfolioDetails?.posts as CareerProfilePost[]) || []);
      }
      setModalOpen(false);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to save post.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = (postId: string) => {
    if (!accessToken) return;
    Alert.alert(
      'Delete Post',
      'Are you sure you want to delete this post? Deleting frees up a slot.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              const res = await deletePortfolioPostApi(profileId, postId, accessToken);
              onPostsUpdated(
                (res.portfolioProfile.portfolioDetails?.posts as CareerProfilePost[]) || []
              );
            } catch (err) {
              Alert.alert(
                'Error',
                err instanceof Error ? err.message : 'Unable to delete post.'
              );
            }
          },
        },
      ]
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <View>
          <Text style={styles.sectionTitle}>
            Posts ({posts.length}/{MAX_CAREER_PROFILE_POSTS})
          </Text>
          <Text style={styles.sectionSub}>
            Portrait 4:5 poster feed
          </Text>
        </View>
        {isOwner && (
          <TouchableOpacity
            onPress={openCreateModal}
            style={[styles.addBtn, atLimit && styles.addBtnDisabled]}
            activeOpacity={0.85}
          >
            <Plus size={15} color="#FFFFFF" />
            <Text style={styles.addBtnText}>
              {atLimit ? 'Limit 5/5' : 'Add Post'}
            </Text>
          </TouchableOpacity>
        )}
      </View>

      {isOwner && atLimit && (
        <View style={styles.limitNotice}>
          <Text style={styles.limitNoticeText}>
            Maximum 5 active posts reached. Delete an existing post to add a new one.
          </Text>
        </View>
      )}

      {posts.length === 0 ? (
        <View style={styles.emptyBox}>
          <ImagePlus size={28} color={COLORS.textMuted} />
          <Text style={styles.emptyText}>No posts published yet.</Text>
        </View>
      ) : (
        <View style={styles.feedList}>
          {posts.map((post) => (
            <View key={post.id} style={styles.postCard}>
              <View style={styles.postAuthorRow}>
                {profileAvatar ? (
                  <Image source={{ uri: profileAvatar }} style={styles.miniAvatar} />
                ) : (
                  <View style={styles.miniAvatarFallback}>
                    <Text style={styles.miniAvatarLetter}>
                      {(profileName || 'U').charAt(0).toUpperCase()}
                    </Text>
                  </View>
                )}
                <View style={{ flex: 1 }}>
                  <Text style={styles.authorName} numberOfLines={1}>
                    {profileName}
                  </Text>
                  <View style={styles.dateRow}>
                    <Calendar size={11} color={COLORS.textMuted} />
                    <Text style={styles.dateText}>
                      {new Date(post.createdAt).toLocaleDateString()}
                    </Text>
                  </View>
                </View>
                {isOwner && (
                  <View style={styles.ownerActions}>
                    <TouchableOpacity
                      onPress={() => openEditModal(post)}
                      style={styles.iconActionBtn}
                    >
                      <Edit3 size={15} color={COLORS.primary} />
                    </TouchableOpacity>
                    <TouchableOpacity
                      onPress={() => handleDelete(post.id)}
                      style={[styles.iconActionBtn, styles.deleteActionBtn]}
                    >
                      <Trash2 size={15} color="#DC2626" />
                    </TouchableOpacity>
                  </View>
                )}
              </View>

              <Image
                source={{ uri: post.imageUrl }}
                style={styles.posterImage}
                resizeMode="cover"
              />

              {post.caption ? (
                <Text style={styles.captionText}>{post.caption}</Text>
              ) : null}
            </View>
          ))}
        </View>
      )}

      {/* Create / Edit Post Modal */}
      <Modal
        visible={modalOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setModalOpen(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalSheet}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {editingPost ? 'Edit Post' : 'Create Portrait Post (4:5)'}
              </Text>
              <TouchableOpacity
                onPress={() => setModalOpen(false)}
                style={styles.closeBtn}
              >
                <X size={18} color={COLORS.textPrimary} />
              </TouchableOpacity>
            </View>

            <ScrollView
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
            >
              <Text style={styles.helperHint}>
                Recommended: 4:5 Portrait Poster (e.g. 1080 × 1350 px). Supports JPG, JPEG, PNG, WebP.
              </Text>

              <TouchableOpacity
                onPress={handlePickImage}
                style={styles.imagePickerBox}
                activeOpacity={0.85}
              >
                {uploading ? (
                  <ActivityIndicator size="small" color={COLORS.primary} />
                ) : imageUrl ? (
                  <Image
                    source={{ uri: imageUrl }}
                    style={styles.previewImage}
                    resizeMode="cover"
                  />
                ) : (
                  <View style={styles.pickerPlaceholder}>
                    <ImagePlus size={28} color={COLORS.primary} />
                    <Text style={styles.pickerTitle}>
                      Tap to Select & Crop (4:5 Portrait)
                    </Text>
                  </View>
                )}
              </TouchableOpacity>

              {imageUrl ? (
                <TouchableOpacity
                  onPress={handlePickImage}
                  style={styles.replaceBtn}
                >
                  <Text style={styles.replaceBtnText}>Replace / Re-crop Image</Text>
                </TouchableOpacity>
              ) : null}

              <Text style={styles.inputLabel}>Caption</Text>
              <TextInput
                value={caption}
                onChangeText={setCaption}
                placeholder="Write a caption for your post..."
                placeholderTextColor={COLORS.textMuted}
                multiline
                style={styles.captionInput}
              />

              {errorMsg ? <Text style={styles.errorText}>{errorMsg}</Text> : null}

              <TouchableOpacity
                onPress={handleSave}
                disabled={saving || uploading}
                style={styles.publishBtn}
              >
                {saving ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <Text style={styles.publishBtnText}>
                    {editingPost ? 'Save Changes' : 'Publish Post'}
                  </Text>
                )}
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    marginBottom: SPACING.md,
    ...SHADOWS.card,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  sectionSub: {
    fontSize: 12,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: COLORS.primary,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: RADIUS.md,
  },
  addBtnDisabled: {
    backgroundColor: '#9CA3AF',
  },
  addBtnText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 12.5,
  },
  limitNotice: {
    backgroundColor: '#FEF3C7',
    borderRadius: RADIUS.md,
    padding: 10,
    marginBottom: 10,
  },
  limitNoticeText: {
    color: '#92400E',
    fontSize: 12,
    fontWeight: '600',
  },
  emptyBox: {
    alignItems: 'center',
    paddingVertical: 20,
    gap: 6,
  },
  emptyText: {
    fontSize: 13,
    color: COLORS.textMuted,
  },
  feedList: {
    gap: 14,
  },
  postCard: {
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: 'hidden',
    backgroundColor: '#FFFFFF',
  },
  postAuthorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 10,
  },
  miniAvatar: {
    width: 34,
    height: 34,
    borderRadius: 17,
  },
  miniAvatarFallback: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  miniAvatarLetter: {
    color: COLORS.primary,
    fontWeight: '800',
    fontSize: 14,
  },
  authorName: {
    fontSize: 13.5,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 2,
  },
  dateText: {
    fontSize: 11,
    color: COLORS.textMuted,
  },
  ownerActions: {
    flexDirection: 'row',
    gap: 6,
  },
  iconActionBtn: {
    padding: 7,
    borderRadius: RADIUS.sm,
    backgroundColor: COLORS.primaryLight,
  },
  deleteActionBtn: {
    backgroundColor: '#FEF2F2',
  },
  posterImage: {
    width: '100%',
    aspectRatio: 4 / 5,
    backgroundColor: '#F3F4F6',
  },
  captionText: {
    padding: 12,
    fontSize: 13.5,
    lineHeight: 19,
    color: COLORS.textPrimary,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 18,
    maxHeight: '90%',
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  closeBtn: {
    padding: 4,
  },
  helperHint: {
    fontSize: 12,
    color: COLORS.textSecondary,
    backgroundColor: '#FFF7ED',
    padding: 10,
    borderRadius: RADIUS.md,
    marginBottom: 12,
  },
  imagePickerBox: {
    width: '100%',
    aspectRatio: 4 / 5,
    borderRadius: RADIUS.lg,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: COLORS.primary,
    backgroundColor: '#FFF7ED',
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  previewImage: {
    width: '100%',
    height: '100%',
  },
  pickerPlaceholder: {
    alignItems: 'center',
    gap: 8,
    padding: 20,
  },
  pickerTitle: {
    fontSize: 13.5,
    fontWeight: '700',
    color: COLORS.primary,
    textAlign: 'center',
  },
  replaceBtn: {
    alignSelf: 'center',
    marginTop: 8,
    paddingVertical: 6,
    paddingHorizontal: 12,
  },
  replaceBtnText: {
    color: COLORS.primary,
    fontWeight: '700',
    fontSize: 12.5,
  },
  inputLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginTop: 12,
    marginBottom: 6,
  },
  captionInput: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    padding: 12,
    minHeight: 84,
    textAlignVertical: 'top',
    fontSize: 14,
    color: COLORS.textPrimary,
    backgroundColor: '#F9FAFB',
  },
  errorText: {
    color: '#DC2626',
    fontSize: 12.5,
    fontWeight: '600',
    marginTop: 8,
  },
  publishBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.md,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 16,
    marginBottom: 16,
  },
  publishBtnText: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 15,
  },
});
